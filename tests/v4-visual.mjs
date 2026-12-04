import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { mkdir } from 'node:fs/promises'
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4174','--strictPort'],{stdio:'inherit'})
const url='http://127.0.0.1:4174'+(process.env.MUYU_BASE||'/')
const root='screenshots-v4'
await mkdir(root,{recursive:true})
let browser
try{
  for(let i=0;i<100;i++){try{if((await fetch(url)).ok)break}catch{}await delay(100)}
  browser=await chromium.launch()
  for(const [width,height] of [[320,568],[360,740],[390,844],[412,915],[768,1024],[1280,800]]){
    const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'})
    const page=await context.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const button=name=>page.getByRole('button',{name})
    const snap=async name=>{
      await page.screenshot({path:root+'/'+width+'-'+name+'.png',fullPage:true})
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' '+name+' overflow')
      const bad=await page.evaluate(()=>[...document.querySelectorAll('main button:not([disabled]),main [role=button],main [role=tab]')].filter(el=>{
        const r=el.getBoundingClientRect();if(r.width<=0||r.height<=0)return false;
        if(r.left<-2||r.right>innerWidth+2)return true;
        if(r.top<0||r.bottom>innerHeight)return false;
        const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        return hit&&!el.contains(hit)&&!hit.contains(el)&&hit.closest('.scenery-layer');
      }).map(el=>el.getAttribute('aria-label')||el.className))
      assert.deepEqual(bad,[],width+' '+name+' clipped controls')
    }
    await page.goto(url);await button('Silenciar sonido').click();await snap('welcome')
    await button('Empezar a jugar').click();await snap('select')
    await button('Elegir Monito').click();await snap('forest')
    await button(/Colección: ver álbum/).click();await snap('album');await button('Volver al bosque').click()
    await button(/Tienda del Bosque/).click();await snap('shop');await button('Volver al bosque').click()
    await button(/Jugar: abrir catálogo/).click();await snap('catalog')
    const cards=page.locator('.activity-card-item')
    for(const [index,id] of ['counting','patterns','plant','habitats','listening','stories','shadows'].entries()){
      await cards.nth(index).click();await button(/Volver al catálogo/).waitFor()
      await snap(id)
      if(id==='plant'){
        const tools=page.locator('.plant-tools-row button');assert.ok(await tools.count()>0)
        const first=await tools.first().boundingBox()
        assert.ok(first && first.y+first.height<=height+1,'plant tools below screen at '+width)
      }
      await button(/Volver al catálogo/).click()
    }
    assert.deepEqual(errors,[])
    await context.close()
  }
  console.log('V4 screenshots: 6 viewport sizes, 13 screens each; horizontal layout, decorative overlap and huerto tools checks passed.')
}finally{await browser?.close();server.kill()}
