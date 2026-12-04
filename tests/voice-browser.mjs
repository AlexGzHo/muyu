import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {setTimeout as delay} from 'node:timers/promises'
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4177','--strictPort'],{stdio:'inherit'})
const url='http://127.0.0.1:4177'+(process.env.MUYU_BASE||'/')
let browser
try{
  for(let i=0;i<100;i++){try{if((await fetch(url)).ok)break}catch{}await delay(100)}
  browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']})
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'})
  const page=await context.newPage()
  await page.addInitScript(()=>{
    window.voiceStarts=0
    const start=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args){window.voiceStarts++;return start.apply(this,args)}
  })
  await page.goto(url)
  await page.getByRole('button',{name:'Empezar a jugar'}).click()
  await page.getByRole('button',{name:'Elegir Monito'}).click()
  await page.getByRole('button',{name:/Jugar: abrir catálogo/}).click()
  await page.locator('.activity-card-item').nth(2).click()
  await page.waitForFunction(()=>window.voiceStarts>0)
  await page.evaluate(()=>navigator.serviceWorker.ready)
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null)
  await context.setOffline(true)
  await page.reload()
  const result=await page.evaluate(async base=>{
    const r=await fetch(base+'voice/index.json')
    const index=await r.json()
    const file=index[Object.keys(index)[0]]
    const audio=await fetch(base+'voice/'+file)
    const ctx=new AudioContext()
    const buffer=await ctx.decodeAudioData(await audio.arrayBuffer())
    await ctx.close()
    return {count:Object.keys(index).length,duration:buffer.duration}
  },new URL(url).pathname)
  assert.ok(result.count>=60&&result.duration>.1)
  console.log('Neural narration played and recorded assets decoded offline.')
}finally{await browser?.close();server.kill()}
