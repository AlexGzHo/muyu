import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {setTimeout as delay} from 'node:timers/promises'
import {mkdir} from 'node:fs/promises'
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4178','--strictPort'],{stdio:'inherit'})
const url='http://127.0.0.1:4178'+(process.env.MUYU_BASE||'/')
let browser
try{
  for(let i=0;i<100;i++){try{if((await fetch(url)).ok)break}catch{}await delay(100)}
  await mkdir('screenshots-v4/growth',{recursive:true})
  browser=await chromium.launch()
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'})
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const key='muyu_game_save_v2'
  await page.goto(url)
  await page.getByRole('button',{name:'Silenciar sonido'}).click()
  await page.getByRole('button',{name:'Empezar a jugar'}).click()
  await page.getByRole('button',{name:'Elegir Monito'}).click()
  const baseline=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  const stages=['baby','sprout','young','adult']
  const pixels=()=>page.evaluate(async()=>{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const canvas=document.querySelector('.muyu-engine-host canvas')
    const el=document.querySelector('.interactive-pet-wrapper svg[data-pet]')
    const r=el.getBoundingClientRect(),ctx=canvas.getContext('2d')
    const x=Math.max(0,Math.floor(r.left)),y=Math.max(0,Math.floor(r.top))
    const w=Math.min(canvas.width-x,Math.floor(r.width)),h=Math.min(canvas.height-y,Math.floor(r.height))
    const bytes=ctx.getImageData(x,y,w,h).data
    let hash=2166136261,count=0
    for(let i=0;i<bytes.length;i+=4){if(bytes[i+3])count++;for(let j=0;j<4;j++){hash^=bytes[i+j];hash=Math.imul(hash,16777619)}}
    return {hash,count}
  })
  for(const id of ['monkey','turtle','toucan']){
    const shots=new Set()
    for(const [idx,threshold] of [35,80,145].entries()){
      // Test fixture near a real boundary, then feed via UI. No production save is changed.
      const state=structuredClone(baseline)
      state.selectedPetId=id;state.currentScreen='home';state.settings.soundEnabled=false
      const pet=state.pets[id]
      pet.stage=stages[idx];pet.growthUnits=threshold-3;pet.foodCount=2
      pet.unlockedStages=stages.slice(0,idx+1)
      await page.evaluate(({key,state})=>localStorage.setItem(key,JSON.stringify(state)),{key,state})
      await page.reload()
      await page.waitForFunction(stage=>document.querySelector('.interactive-pet-wrapper svg[data-pet]')?.dataset.renderedStage===stage,stages[idx])
      const old=await pixels()
      assert.ok(old.count>200,'Phaser did not paint the pet')
      await page.screenshot({path:'screenshots-v4/growth/'+id+'-'+stages[idx]+'.png'})
      shots.add(old.hash)
      await page.getByRole('button',{name:/Alimentar: tienes/}).click()
      await page.locator('.interactive-pet-wrapper').click()
      const dialog=page.locator('.evolution-modal-backdrop')
      await dialog.waitFor()
      assert.equal(await dialog.locator('svg[data-stage="'+stages[idx]+'"]').count(),1)
      assert.equal(await dialog.locator('svg[data-stage="'+stages[idx+1]+'"]').count(),1)
      await page.screenshot({path:'screenshots-v4/growth/'+id+'-evolve-'+stages[idx+1]+'.png'})
      await dialog.getByRole('button',{name:'¡Qué alegría!'}).click()
      await page.waitForFunction(stage=>document.querySelector('.interactive-pet-wrapper svg[data-pet]')?.dataset.renderedStage===stage,stages[idx+1])
      const next=await page.evaluate(({key,id})=>JSON.parse(localStorage.getItem(key)).pets[id],{key,id})
      assert.equal(next.stage,stages[idx+1]);assert.equal(next.foodCount,1);assert.equal(next.growthUnits,threshold)
      await page.reload()
      await page.waitForFunction(stage=>document.querySelector('.interactive-pet-wrapper svg[data-pet]')?.dataset.renderedStage===stage,stages[idx+1])
      if(idx===2){const adult=await pixels();assert.ok(adult.count>200);shots.add(adult.hash);await page.screenshot({path:'screenshots-v4/growth/'+id+'-adult.png'})}
    }
    assert.equal(shots.size,4)
  }
  assert.deepEqual(errors,[])
  console.log('Growth: all 9 stage transitions on three species, comparison dialogs, persistence and Phaser refresh verified.')
}finally{await browser?.close();server.kill()}
