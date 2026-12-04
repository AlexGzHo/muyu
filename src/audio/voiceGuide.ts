// Prefer the same recorded teacher on every device. Browser speech is a fallback only.
type VoiceIndex=Record<string,string>
export class VoiceGuide {
  private manifest:Promise<VoiceIndex>|null=null
  private ctx:AudioContext|null=null
  private current:AudioBufferSourceNode|null=null
  private generation=0
  private buffers=new Map<string,AudioBuffer>()
  private utterance:SpeechSynthesisUtterance|null=null
  private finish:(()=>void)|null=null
  private timeout:number|undefined
  constructor(){
    if(typeof window==='undefined')return
    const unlock=()=>{
      const ctx=this.context()
      if(ctx?.state==='suspended')void ctx.resume().catch(()=>{})
      void this.index()
    }
    window.addEventListener('pointerdown',unlock,{passive:true})
    window.addEventListener('keydown',unlock)
    window.addEventListener('click',unlock,{passive:true})
    void this.index()
  }
  private context(){
    if(typeof window==='undefined')return null
    if(!this.ctx){
      try{
        const AudioClass=window.AudioContext||(window as unknown as {webkitAudioContext:typeof AudioContext}).webkitAudioContext
        if(AudioClass)this.ctx=new AudioClass()
      }catch{return null}
    }
    return this.ctx
  }
  private index(){
    if(!this.manifest)this.manifest=fetch(import.meta.env.BASE_URL+'voice/index.json')
      .then(async r=>{if(!r.ok)throw Error('Voice pack unavailable');return await r.json() as VoiceIndex})
      .catch(()=>({}))
    return this.manifest
  }
  cancel(){
    this.generation++
    this.settle()
    if(this.current){try{this.current.stop()}catch{/* finished */}this.current=null}
    this.utterance=null
    try{window.speechSynthesis?.cancel()}catch{/* optional */}
  }
  spanishVoice():SpeechSynthesisVoice|null{
    try{
      const voices=window.speechSynthesis?.getVoices()||[]
      const score=(v:SpeechSynthesisVoice)=>{
        const lang=v.lang.toLowerCase().replace('_','-'),name=v.name.toLowerCase()
        if(!lang.startsWith('es'))return -1
        if(typeof navigator!=='undefined'&&!navigator.onLine&&!v.localService)return -1
        return 10+(lang==='es-pe'?50:lang==='es-mx'||lang==='es-us'||lang==='es-419'?35:lang!=='es-es'?20:5)+(/natural|neural|premium|enhanced|google|microsoft|paulina|monica|mónica/.test(name)?22:0)+(v.localService?5:0)-(/compact|espeak|robot/.test(name)?35:0)
      }
      return voices.filter(v=>score(v)>=0).sort((a,b)=>score(b)-score(a))[0]||null
    }catch{return null}
  }
  supported(){
    return typeof window!=='undefined'&&('speechSynthesis' in window||'AudioContext' in window||'webkitAudioContext' in window)
  }
  private settle(){
    if(this.timeout!==undefined)window.clearTimeout(this.timeout)
    this.timeout=undefined
    const finish=this.finish
    this.finish=null
    finish?.()
  }
  private fallback(text:string,id:number){
    if(id!==this.generation)return
    if(typeof SpeechSynthesisUtterance==='undefined'){this.settle();return}
    try{
      const utterance=new SpeechSynthesisUtterance(text)
      const voice=this.spanishVoice()
      if(voice)utterance.voice=voice
      utterance.lang=voice?.lang||'es-PE'
      utterance.rate=.94
      utterance.pitch=1
      utterance.volume=.95
      this.utterance=utterance
      utterance.onend=utterance.onerror=()=>{if(this.utterance===utterance){this.utterance=null;if(id===this.generation)this.settle()}}
      window.speechSynthesis.speak(utterance)
    }catch{if(id===this.generation)this.settle()}
  }
  speak(text:string,enabled=true){
    this.cancel()
    if(!enabled||!text.trim())return Promise.resolve()
    const id=this.generation
    const done=new Promise<void>(resolve=>{this.finish=resolve})
    this.timeout=window.setTimeout(()=>{if(id===this.generation)this.cancel()},22000)
    void this.play(text,id)
    return done
  }
  private async play(text:string,id:number){
    try{
      const index=await this.index()
      if(id!==this.generation)return
      const path=index[text]
      const ctx=this.context()
      if(!path||!ctx)throw Error('No recorded phrase')
      // Unlock happens in the user's original gesture, not after a network fetch.
      if(ctx.state!=='running')throw Error('Audio is locked')
      let buffer=this.buffers.get(path)
      if(!buffer){
        const r=await fetch(import.meta.env.BASE_URL+'voice/'+path)
        if(!r.ok)throw Error('Audio file unavailable')
        buffer=await ctx.decodeAudioData(await r.arrayBuffer())
        if(this.buffers.size>=16)this.buffers.delete(this.buffers.keys().next().value!)
        this.buffers.set(path,buffer)
      }
      if(id!==this.generation)return
      const source=ctx.createBufferSource()
      source.buffer=buffer
      const gain=ctx.createGain()
      gain.gain.value=.92
      source.connect(gain);gain.connect(ctx.destination)
      source.onended=()=>{source.disconnect();gain.disconnect();if(this.current===source){this.current=null;if(id===this.generation)this.settle()}}
      this.current=source
      source.start()
    }catch{this.fallback(text,id)}
  }
}
export const voiceGuide=new VoiceGuide()
