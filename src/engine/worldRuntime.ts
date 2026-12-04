import Phaser from 'phaser'
import type { ActiveScreen } from '../game/types'

export interface WorldRuntime {
  setScreen: (screen: ActiveScreen) => void
  destroy: () => void
}

const ART = [
  '.welcome-trio-stage svg[data-pet]', '.pet-card-avatar svg[data-pet]',
  '.interactive-pet-wrapper svg[data-pet]', '.result-pet-stage svg[data-pet]',
  '.source-fruit-anchor > svg', '.basket-drop-zone > svg',
  '.pattern-slot svg', '.pattern-option-btn > svg',
  '.plant-pot-target > svg', '.tool-option-card > svg', '.step-icon-thumb > svg',
  '.habitat-backdrop-wrap > svg', '.animal-token-btn > svg', '.placed-animal-badge > svg',
  '.listening-option-card > svg', '.visual-hint-icon > svg',
  '.slotted-vignette-wrap > svg', '.story-tray-item-btn > svg',
  '.silhouette-wrap > svg', '.matched-piece-wrap > svg', '.shape-piece-btn > svg'
].join(',')
const CONTROL = '.interactive-pet-wrapper,.source-fruit-anchor,.basket-drop-zone,.pattern-option-btn,.plant-pot-target,.tool-option-card,.animal-token-btn,.habitat-zone-card,.listening-option-card,.story-tray-item-btn,.story-slot-card,.shape-piece-btn,.shadow-target-card'
const MARK = 'data-phaser-painted'
type Pose = 'base' | 'blink' | 'gesture'
interface ArtObject {
  source: SVGSVGElement
  markup: string
  serial: number
  keys: Partial<Record<Pose,string>>
  sprite: Phaser.GameObjects.Image | null
  pending: boolean
  start: number
}

const viewport = () => ({ width: Math.max(1,window.innerWidth), height: Math.max(1,window.innerHeight) })

function artwork(source:SVGSVGElement,pose:Pose) {
  const svg=source.cloneNode(true) as SVGSVGElement
  svg.removeAttribute(MARK)
  svg.removeAttribute('data-rendered-stage')
  svg.setAttribute('xmlns','http://www.w3.org/2000/svg')
  const view=source.viewBox.baseVal
  if(view.width>0&&view.height>0){
    const ratio=view.width/view.height
    svg.setAttribute('width',String(Math.round(480*Math.min(1,ratio))))
    svg.setAttribute('height',String(Math.round(480*Math.min(1,1/ratio))))
  }
  for(const eye of Array.from(svg.querySelectorAll('.muyu-eye,.muyu-eye-closed'))){
    const closed=pose==='blink'||eye.classList.contains('muyu-eye-closed')
    eye.setAttribute('opacity',closed?'0':'1')
    eye.parentElement?.querySelector('.muyu-closed-eye')?.setAttribute('opacity',closed?'1':'0')
  }
  if(pose==='gesture'){
    const species=source.dataset.pet
    svg.querySelector('.muyu-tail')?.setAttribute('transform',species==='monkey'?'rotate(11 131 145)':'rotate(-5 48 145)')
    svg.querySelector('.muyu-limb')?.setAttribute('transform',species==='toucan'?'rotate(-17 78 111)':'rotate(18 73 115)')
    svg.querySelector('.muyu-limb-right')?.setAttribute('transform','rotate(-9 129 115)')
  }
  return new XMLSerializer().serializeToString(svg)
}

function parentOpacity(source:SVGSVGElement){
  let value=1
  let node:Element|null=source.parentElement
  while(node&&!node.classList.contains('screen-container')){
    const s=getComputedStyle(node)
    if(s.display==='none'||s.visibility==='hidden')return 0
    value*=Number(s.opacity)
    node=node.parentElement
  }
  return value
}

class MuyuWorld extends Phaser.Scene {
  private records=new Map<SVGSVGElement,ArtObject>()
  private host:HTMLDivElement
  private screen:ActiveScreen
  private stopped=false
  private counter=0
  private dirty=true
  private lastSync=0
  private modal=false
  private reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
  private observer?:MutationObserver
  private ambient?:Phaser.GameObjects.Graphics
  private generation=0
  private particleCount=0
  private onChange=()=>{this.dirty=true}
  private onPointer=(e:PointerEvent)=>{
    const el=e.target instanceof Element?e.target.closest(CONTROL):null
    if(!el||this.modal||this.reduced.matches||this.stopped||!this.ambient||this.particleCount>=24)return
    for(let i=0;i<4;i++){
      const angle=i*Math.PI/2+.5
      const spark=this.add.circle(e.clientX,e.clientY,3+i%2,i%2?0xffe1a0:0xffffff,.85).setDepth(300)
      this.particleCount++
      this.tweens.add({targets:spark,x:e.clientX+Math.cos(angle)*22,y:e.clientY+Math.sin(angle)*22,alpha:0,duration:280,ease:'Quad.Out',onComplete:()=>{spark.destroy();this.particleCount--}})
    }
    for(const item of this.records.values())if(el.contains(item.source))item.start=this.time.now
  }
  constructor(host:HTMLDivElement,screen:ActiveScreen){
    super('MuyuWorld')
    this.host=host
    this.screen=screen
  }
  create(){
    this.ambient=this.add.graphics().setDepth(10)
    this.observer=new MutationObserver(changes=>{
      if(changes.some(c=>!this.host.contains(c.target)&&(c.type!=='attributes'||c.attributeName!==MARK)))this.dirty=true
    })
    const root=document.getElementById('root')
    if(root)this.observer.observe(root,{subtree:true,childList:true,attributes:true,characterData:true})
    window.addEventListener('resize',this.onChange)
    window.addEventListener('scroll',this.onChange,true)
    document.addEventListener('pointerup',this.onPointer,true)
    this.reduced.addEventListener('change',this.onChange)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>this.cleanup())
    this.host.dataset.engine='phaser'
    this.host.dataset.phaserVersion=Phaser.VERSION
    this.host.dataset.scene=this.screen
  }
  setScreen(screen:ActiveScreen){
    if(this.screen===screen)return
    this.screen=screen
    this.generation++
    this.dirty=true
    this.host.dataset.scene=screen
    this.clearRecords()
    this.ambient?.clear()
  }
  private clearRecords(){
    for(const item of this.records.values())this.remove(item)
    this.records.clear()
    this.host.dataset.sprites='0'
  }
  private remove(item:ArtObject){
    item.source.removeAttribute(MARK)
    item.serial++
    item.sprite?.destroy()
    for(const key of Object.values(item.keys))if(key&&this.textures.exists(key))this.textures.remove(key)
    item.keys={}
  }
  private loadArtwork(item:ArtObject,markup:string){
    const serial=++item.serial,generation=this.generation
    item.markup=markup
    item.pending=true
    item.source.removeAttribute(MARK)
    item.sprite?.setVisible(false)
    const poses:Pose[]=item.source.dataset.pet?['base','blink','gesture']:['base']
    const keys:Partial<Record<Pose,string>>={}
    const jobs=poses.map(pose=>new Promise<void>(resolve=>{
      const img=new Image(),key='muyu-'+(++this.counter)
      img.onload=()=>{
        if(!this.stopped&&item.serial===serial&&generation===this.generation&&item.source.isConnected){
          this.textures.addImage(key,img)
          keys[pose]=key
        }
        resolve()
      }
      img.onerror=()=>resolve()
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(pose==='base'?markup:artwork(item.source,pose))
    }))
    void Promise.all(jobs).then(()=>{
      const valid=!this.stopped&&item.serial===serial&&generation===this.generation&&item.source.isConnected
      if(!valid){
        if(!this.stopped)for(const key of Object.values(keys))if(key&&this.textures.exists(key))this.textures.remove(key)
        return
      }
      item.pending=false
      if(!keys.base)return
      item.sprite?.destroy()
      for(const key of Object.values(item.keys))if(key&&this.textures.exists(key))this.textures.remove(key)
      item.keys=keys
      item.sprite=this.add.image(0,0,keys.base).setOrigin(.5).setDepth(50).setVisible(false)
      item.start=this.time.now
      this.dirty=true
    })
  }
  private synchronize(time:number){
    const {width,height}=viewport()
    if(this.scale.width!==width||this.scale.height!==height)this.scale.resize(width,height)
    const dialog=Array.from(document.querySelectorAll('[role="dialog"][aria-modal="true"]')).some(el=>el.getClientRects().length>0)
    this.modal=dialog
    const visibility=dialog?'hidden':'visible'
    if(this.host.style.visibility!==visibility)this.host.style.visibility=visibility
    const active=new Set(Array.from(document.querySelectorAll<SVGSVGElement>(ART)))
    for(const [source,item] of this.records){
      if(!active.has(source)||!source.isConnected){this.remove(item);this.records.delete(source)}
    }
    for(const source of active){
      if(source.ownerSVGElement&&active.has(source.ownerSVGElement))continue
      let item=this.records.get(source)
      if(!item){
        item={source,markup:'',serial:0,keys:{},sprite:null,pending:false,start:time}
        this.records.set(source,item)
      }
      if(this.dirty){
        const markup=artwork(source,'base')
        if(markup!==item.markup)this.loadArtwork(item,markup)
      }
      const box=source.getBoundingClientRect(),alpha=parentOpacity(source)
      const visible=!!item.sprite&&!item.pending&&!dialog&&alpha>0&&box.width>0&&box.height>0&&box.right>0&&box.bottom>0&&box.left<width&&box.top<height
      if(!visible){source.removeAttribute(MARK);item.sprite?.setVisible(false);continue}
      if(source.getAttribute(MARK)!=='true')source.setAttribute(MARK,'true')
      if(source.dataset.stage && source.dataset.renderedStage!==source.dataset.stage)source.dataset.renderedStage=source.dataset.stage
      const sprite=item.sprite!
      const img=this.textures.get(item.keys.base!).getSourceImage() as HTMLImageElement
      const ratio=Math.min(box.width/img.width,box.height/img.height)
      sprite.setVisible(true).setAlpha(alpha).setPosition(box.left+box.width/2,box.top+box.height/2).setDisplaySize(img.width*ratio,img.height*ratio)
    }
    const sprites=String(Array.from(this.records.values()).filter(x=>x.sprite?.visible).length)
    if(this.host.dataset.sprites!==sprites)this.host.dataset.sprites=sprites
    this.dirty=false
  }
  update(time:number){
    if(this.stopped)return
    if(this.dirty||time-this.lastSync>100){this.lastSync=time;this.synchronize(time)}
    if(this.modal){this.ambient?.clear();return}
    const reduce=this.reduced.matches
    for(const item of this.records.values()){
      if(!item.sprite?.visible)continue
      const sprite=item.sprite
      let pose:Pose='base'
      if(!reduce&&item.source.dataset.pet){
        const phase=(time+item.serial*170)%4300
        const reacting=/pet-react-(tap|happy|eating|feed|pet|petting)/.test(item.source.getAttribute('class')||'')
        if(phase>4110)pose='blink'
        else if(reacting||(phase>2600&&phase<3050))pose='gesture'
      }
      const key=item.keys[pose]||item.keys.base
      if(key&&sprite.texture.key!==key){
        const w=sprite.displayWidth,h=sprite.displayHeight
        sprite.setTexture(key).setDisplaySize(w,h)
      }
      const elapsed=time-item.start
      sprite.setAngle(!reduce&&elapsed<300?Math.sin(elapsed/300*Math.PI)*3:0)
    }
    this.drawAmbient(time,reduce)
  }
  private drawAmbient(time:number,reduce:boolean){
    const g=this.ambient
    if(!g)return
    g.clear()
    if(this.screen!=='forest'&&this.screen!=='home'&&this.screen!=='welcome')return
    const b=document.querySelector('.pet-habitat-stage,.welcome-trio-stage')?.getBoundingClientRect()
    if(!b||b.height<60)return
    for(let i=0;i<3;i++){
      const t=reduce?i:time/2200+i*2
      const x=b.left+(i%2===0?.10:.90)*b.width+Math.sin(t)*10
      const y=b.top+b.height*(.20+i*.22)+Math.cos(t*.7)*12
      const wing=reduce?7:4+Math.abs(Math.sin(time/140+i))*6
      g.fillStyle(i===1?0xe9b85e:0x80b8b8,.9)
      g.fillEllipse(x-wing*.5,y,wing,10)
      g.fillEllipse(x+wing*.5,y,wing,10)
      g.fillStyle(0x465747,1)
      g.fillEllipse(x,y,2,10)
    }
  }
  cleanup(){
    if(this.stopped)return
    this.stopped=true
    this.observer?.disconnect()
    window.removeEventListener('resize',this.onChange)
    window.removeEventListener('scroll',this.onChange,true)
    document.removeEventListener('pointerup',this.onPointer,true)
    this.reduced.removeEventListener('change',this.onChange)
    this.clearRecords()
    this.host.dataset.engine='fallback'
  }
}

export function createWorld(parent:HTMLDivElement,screen:ActiveScreen):WorldRuntime {
  const size=viewport(),scene=new MuyuWorld(parent,screen)
  const game=new Phaser.Game({
    type:Phaser.CANVAS,parent,width:size.width,height:size.height,transparent:true,
    audio:{noAudio:true},banner:false,fps:{target:60},
    scale:{mode:Phaser.Scale.NONE,autoCenter:Phaser.Scale.NO_CENTER,expandParent:false},
    input:{keyboard:false,mouse:false,touch:false,gamepad:false},
    scene:[scene]
  })
  return {setScreen:next=>scene.setScreen(next),destroy:()=>{scene.cleanup();game.destroy(true)}}
}
