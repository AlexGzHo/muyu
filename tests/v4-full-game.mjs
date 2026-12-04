import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { generatePatternsRound,generatePlantRound,generateHabitatsRound,generateListeningRound,generateStoriesRound,generateShadowsRound } from '../src/game/activitiesModel.ts'
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4175','--strictPort'],{stdio:'inherit'})
const url='http://127.0.0.1:4175'+(process.env.MUYU_BASE||'/')
let browser
try{
  for(let i=0;i<100;i++){try{if((await fetch(url)).ok)break}catch{}await delay(100)}
  browser=await chromium.launch()
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'})
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('muyu_game_save_v2')))
  const button=name=>page.getByRole('button',{name})
  const choice=id=>page.locator('[data-choice="'+id+'"]')
  const target=id=>page.locator('[data-target="'+id+'"]')
  await page.goto(url);await button('Silenciar sonido').click();await button('Empezar a jugar').click();await button('Elegir Monito').click()
  const games=['counting','patterns','plant','habitats','listening','stories','shadows']
  for(const [level,label] of [['initial','Inicial'],['medium','Medio'],['advanced','Avanzado']]){
    await button('Ajustes para adultos').click()
    await page.getByRole('radio',{name:new RegExp(label)}).click()
    await page.keyboard.press('Escape')
    assert.equal((await read()).settings.difficultyLevel,level)
    for(const [index,id] of games.entries()){
      const before=await read()
      await button(/Jugar: abrir catálogo/).click()
      await page.locator('.activity-card-item').nth(index).click()
      await button(/Volver al catálogo/).waitFor()
      const match=(await read()).activeMatch
      assert.equal(match.activityId,id)
      assert.equal(match.difficulty,level)
      for(let round=0;round<3;round++){
        const args=[match.id,round,level]
        if(id==='counting'){
          const basket=page.getByRole('button',{name:/Canasta con \d+ de \d+ frutas/})
          const label=await basket.getAttribute('aria-label')
          const m=label.match(/Canasta con (\d+) de (\d+) frutas/)
          for(let n=Number(m[1]);n<Number(m[2]);n++)await page.getByRole('button',{name:/Fruta disponible/}).press('Enter')
          await button('Comprobar cantidad').click()
        }else if(id==='patterns'){
          const r=generatePatternsRound(...args);await choice(r.correctAnswer).click()
        }else if(id==='plant'){
          const r=generatePlantRound(...args,match.contentVersion)
          for(const tool of r.requiredTools)await choice(tool).click()
        }else if(id==='habitats'){
          const r=generateHabitatsRound(...args)
          for(const animal of r.animals){await choice(animal.id).click();await target(animal.correctHabitat).click()}
        }else if(id==='listening'){
          const r=generateListeningRound(...args,match.contentVersion);await choice(r.targetId).click()
        }else if(id==='stories'){
          const r=generateStoriesRound(...args)
          for(const card of r.cards.slice().sort((a,b)=>a.stepNumber-b.stepNumber)){await choice(card.id).click();await target(card.stepNumber-1).click()}
        }else if(id==='shadows'){
          const r=generateShadowsRound(...args)
          for(const shape of r.shapes){await choice(shape.id).click();await target(shape.id).click()}
        }
        if(round<2)await page.waitForFunction(n=>JSON.parse(localStorage.getItem('muyu_game_save_v2')).activeMatch.roundIndex===n,round+1)
      }
      await button('Volver al bosque con tu mascota').waitFor()
      const after=await read()
      assert.equal(after.pets.monkey.foodCount,before.pets.monkey.foodCount+1,id+' '+level+' fruit')
      assert.equal(after.pets.monkey.bestStars[id+'_'+level],3,id+' '+level+' stars')
      assert.equal(after.activeMatch.rewarded,true)
      // Verify both final actions, reward tokens and no horizontal clipping at each screen size.
      if(id==='plant'){
        for(const [width,height] of [[320,568],[360,640],[390,844],[412,915],[568,320],[640,360],[768,1024],[1024,768],[1366,768]]){
          await page.setViewportSize({width,height})
          await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1)
          const layout=await page.evaluate(()=>{
            const visible=(el)=>{const r=el.getBoundingClientRect();return r.width>=48&&r.height>=48&&r.x>=-1&&r.right<=innerWidth+1&&r.y>=-1&&r.bottom<=innerHeight+1}
            const actions=[...document.querySelectorAll('.result-actions-nav button')]
            const rewards=[...document.querySelectorAll('.result-reward-pill')]
            return {actions:actions.length===2&&actions.every(visible),rewards:rewards.every(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.x>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&el.scrollWidth<=el.clientWidth+1})}
          })
          assert.ok(layout.actions&&layout.rewards,'Result layout '+width+'x'+height+' '+JSON.stringify(layout))
          await page.screenshot({path:'screenshots-v4/result-'+level+'-'+width+'x'+height+'.png',fullPage:true})
        }
        await page.setViewportSize({width:390,height:844})
      }
      await button('Volver al bosque con tu mascota').click()
      console.log('Completed '+id+' / '+level+' / 3 rounds / 3 stars')
    }
  }
  assert.equal(Object.keys((await read()).pets.monkey.bestStars).length,21)
  assert.equal((await read()).pets.monkey.foodCount,21)
  // Feed enough times to confirm growth on the actual interface, not by altering the saved state.
  const initial=(await read()).pets.monkey.totalFeedings
  for(let i=0;i<6;i++){
    const previousStage=(await read()).pets.monkey.stage
    await page.getByRole('button',{name:/Alimentar: tienes/}).click()
    await page.locator('.interactive-pet-wrapper').click()
    await page.waitForFunction(n=>JSON.parse(localStorage.getItem('muyu_game_save_v2')).pets.monkey.totalFeedings===n,initial+i+1)
    const evo=page.locator('.evolution-modal-backdrop')
    if((await read()).pets.monkey.stage!==previousStage){
      await evo.waitFor({state:'visible',timeout:10000})
      await page.screenshot({path:'screenshots-v4/evolution-'+(await read()).pets.monkey.stage+'.png',fullPage:true})
      await evo.getByRole('button',{name:'¡Qué alegría!'}).click()
      await evo.waitFor({state:'hidden'})
    }
    await delay(1000)
  }
  assert.ok((await read()).pets.monkey.stage!=='baby')
  await page.reload()
  assert.equal(Object.keys((await read()).pets.monkey.bestStars).length,21)
  assert.equal((await read()).pets.monkey.totalFeedings,initial+6)
  assert.deepEqual(errors,[])
  console.log('V4 full game: 21 combinations, 63 rounds, earned rewards, 6 feedings and persisted progress passed.')
}finally{await browser?.close();server.kill()}
