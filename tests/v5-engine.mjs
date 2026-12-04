import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4176','--strictPort'],{stdio:'inherit'})
const url='http://127.0.0.1:4176'+(process.env.MUYU_BASE||'/')
let browser
try{
  for(let i=0;i<100;i++){try{if((await fetch(url)).ok)break}catch{}await delay(100)}
  browser=await chromium.launch()
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'no-preference'})
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const button=name=>page.getByRole('button',{name})
  const painted=async(scene,min=1)=>{
    await page.waitForFunction(({scene,min})=>{const h=document.querySelector('.muyu-engine-host');return h?.dataset.engine==='phaser'&&h.dataset.scene===scene&&Number(h.dataset.sprites)>=min},{scene,min})
    assert.equal(await page.locator('.muyu-engine-host canvas').count(),1)
    assert.ok(await page.locator('svg[data-phaser-painted=true]').count()>=min)
    await page.waitForFunction(()=>{const canvas=document.querySelector('.muyu-engine-host canvas');const ctx=canvas?.getContext('2d');if(!ctx||!canvas)return false;const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;for(let i=3;i<pixels.length;i+=4)if(pixels[i]>0)return true;return false})
  }
  await page.goto(url)
  await painted('welcome',3)
  await button('Silenciar sonido').click()
  await button('Empezar a jugar').click()
  await painted('select',3)
  await button('Elegir Monito').click()
  await painted('forest')
  await page.locator('.interactive-pet-wrapper').click()
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('muyu_game_save_v2')).pets.monkey.interactionsCount),1)
  await page.screenshot({path:'screenshots-v4/v5-forest.png'})
  await button('Ajustes para adultos').click()
  await page.waitForFunction(()=>document.querySelectorAll('svg[data-phaser-painted=true]').length===0)
  await page.keyboard.press('Escape')
  await painted('forest')
  await button(/Jugar: abrir catálogo/).click()
  for(const [index,id] of ['counting','patterns','plant','habitats','listening','stories','shadows'].entries()){
    await page.locator('.activity-card-item').nth(index).click()
    await painted('activity-'+id)
    await page.screenshot({path:'screenshots-v4/v5-'+id+'.png'})
    await button(/Volver al catálogo/).click()
  }
  await page.setViewportSize({width:320,height:568})
  await page.locator('.activity-card-item').nth(2).click()
  await painted('activity-plant')
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await page.evaluate(()=>navigator.serviceWorker.ready)
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null)
  await context.setOffline(true)
  await page.reload()
  await painted('activity-plant')
  assert.deepEqual(errors,[])
  console.log('Phaser 3.90 renderer: single canvas, welcome, selection, forest, 7 activities, responsive resize, modal fallback and offline OK.')
}finally{await browser?.close();server.kill()}
