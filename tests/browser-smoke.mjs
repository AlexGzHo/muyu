import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { mkdir } from 'node:fs/promises'

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4173', '--strictPort'], { stdio: 'inherit' })
const url = 'http://127.0.0.1:4173' + (process.env.MUYU_BASE || '/')
let browser
try {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(url)).ok) break } catch {}
    await delay(100)
  }
  browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({ viewport: { width: 360, height: 740 }, reducedMotion: 'reduce', acceptDownloads: true })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const key = 'muyu_game_save_v2'
  const read = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key)
  const button = name => page.getByRole('button', { name })
  await page.goto(url)
  await page.locator('svg[data-pet]').first().waitFor()
  assert.equal(await page.locator('svg[data-pet]').count(), 3)
  const manifestResponse = await context.request.get(new URL('manifest.webmanifest', url).href)
  assert.ok(manifestResponse.ok())
  assert.equal((await manifestResponse.json()).scope, './')
  await button('Silenciar sonido').click()
  await button('Empezar a jugar').click()
  await button('Elegir Monito').click()
  await button(/Jugar: abrir catálogo/).click()
  await page.getByRole('region', { name: 'Misiones de aprendizaje' }).waitFor()
  const cards = page.locator('.activity-card-item')
  assert.equal(await cards.count(), 7)
  // Navegar por las siete actividades, verificando estado persistente e interfaz.
  for (const id of ['counting','patterns','plant','habitats','listening','stories','shadows']) {
    const index = ['counting','patterns','plant','habitats','listening','stories','shadows'].indexOf(id)
    await cards.nth(index).click()
    await button(/Volver al catálogo/i).waitFor({ timeout: 10000 })
    assert.equal((await read()).activeMatch.activityId, id)
    await button(/Volver al catálogo/i).click()
    await cards.first().waitFor()
  }
  // Completar de verdad las tres rondas de conteo por medio de controles accesibles.
  await cards.first().click()
  for (let round = 0; round < 3; round++) {
    const basket = page.getByRole('button', { name: /Canasta con \d+ de \d+ frutas/ })
    await basket.waitFor()
    const label = await basket.getAttribute('aria-label')
    const match = label.match(/Canasta con (\d+) de (\d+) frutas/)
    const count = Number(match[2]) - Number(match[1])
    for (let n = 0; n < count; n++) {
      await page.getByRole('button', { name: /Fruta disponible/ }).press('Enter')
    }
    await button('Comprobar cantidad').click()
    if (round < 2) {
      await page.waitForFunction(({ key, round }) => JSON.parse(localStorage.getItem(key)).activeMatch.roundIndex === round, { key, round: round + 1 })
    }
  }
  await button('Volver al bosque con tu mascota').waitFor()
  const result = await read()
  assert.equal(result.pets.monkey.foodCount, 1)
  assert.equal(result.pets.monkey.coinsBalance, 30)
  await page.reload()
  await button('Volver al bosque con tu mascota').click()
  assert.equal((await read()).pets.monkey.foodCount, 1)
  await button(/Jugar: abrir catálogo/).click()
  const mission = page.locator('.muyu-mission-card').filter({ hasText: 'Primer paso' })
  await mission.getByRole('button', { name: 'Recoger' }).click()
  assert.equal((await read()).pets.monkey.foodCount, 2)
  assert.equal(await mission.getByRole('button', { name: 'Recoger' }).count(), 0)
  await button('Volver al bosque').click()
  await button(/Tienda del Bosque/).click()
  await button('Comprar Gorrita Naranja por 30 puntos').click()
  assert.equal((await read()).pets.monkey.coinsBalance, 0)
  assert.ok((await read()).pets.monkey.purchasedAccessories.includes('orange_cap'))
  await page.getByRole('tab', { name: 'Vestir a Tortuguita' }).click()
  assert.equal((await read()).currentScreen, 'shop')
  assert.equal((await read()).selectedPetId, 'turtle')
  assert.equal((await read()).pets.turtle.purchasedAccessories.length, 0)
  await button('Volver al bosque').click()
  await button('Ajustes para adultos').click()
  await mkdir('screenshots-premium',{recursive:true})
  const beforePremium = await read()
  const preview = page.getByRole('region',{name:'Muyu Premium'})
  const premium = preview.getByRole('button',{name:/Muyu Premium/})
  assert.equal(await premium.getAttribute('aria-expanded'),'false')
  await premium.click()
  assert.equal(await premium.getAttribute('aria-expanded'),'true')
  assert.ok(await preview.getByText('9.90',{exact:true}).isVisible())
  assert.ok(await preview.getByText(/Todavía no se realizan cobros/).isVisible())
  assert.equal(await preview.getByRole('button').count(),2)
  for (const [width,height] of [[320,568],[390,844],[568,320],[768,1024],[1280,800]]) {
    await page.setViewportSize({width,height})
    await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1)
    const fits=await preview.evaluate(el=>{
      const r=el.getBoundingClientRect()
      return r.left>=-1&&r.right<=innerWidth+1&&el.scrollWidth<=el.clientWidth+1
    })
    assert.ok(fits,'Premium preview overflows '+width+'x'+height)
    await page.locator('.premium-price').scrollIntoViewIfNeeded()
    await page.screenshot({path:'screenshots-premium/premium-'+width+'x'+height+'.png'})
  }
  const subscribe = preview.getByRole('button',{name:'Suscribirse · demo'})
  await subscribe.click()
  const checkout=page.getByRole('dialog',{name:'Pasarela de demostración'})
  await checkout.waitFor()
  assert.ok(await checkout.getByText('Modo demostración',{exact:true}).isVisible())
  assert.equal(await checkout.locator('input:not([type=radio])').count(),0)
  for(const [width,height] of [[320,568],[390,844],[568,320],[768,1024],[1280,800]]){
    await page.setViewportSize({width,height})
    const fits=await checkout.locator('.checkout-demo-shell').evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1&&el.scrollWidth<=el.clientWidth+1})
    assert.ok(fits,'Checkout overflow '+width+'x'+height)
    await checkout.getByRole('button',{name:'Simular pago de S/ 9.90'}).scrollIntoViewIfNeeded()
    await page.screenshot({path:'screenshots-premium/checkout-'+width+'x'+height+'.png'})
  }
  await checkout.getByRole('radio',{name:/PayPal/}).check()
  await checkout.getByRole('button',{name:'Simular pago de S/ 9.90'}).click()
  await checkout.getByRole('heading',{name:'Simulación completada'}).waitFor()
  assert.ok(await checkout.getByText('S/ 0.00',{exact:true}).isVisible())
  await checkout.getByRole('button',{name:'Volver a Muyu'}).click()
  await checkout.waitFor({state:'hidden'})
  await subscribe.click()
  await checkout.getByRole('button',{name:'Simular pago de S/ 9.90'}).click()
  await checkout.getByRole('heading',{name:'Simulación completada'}).waitFor()
  await page.keyboard.press('Escape')
  await checkout.waitFor({state:'hidden'})
  assert.ok(await page.getByRole('dialog',{name:'Ajustes para adultos'}).isVisible())
  assert.deepEqual(await read(),beforePremium)
  await page.setViewportSize({width:360,height:740})
  await premium.click()
  assert.equal(await premium.getAttribute('aria-expanded'),'false')
  assert.deepEqual(await read(),beforePremium)
  const dl = page.waitForEvent('download')
  await button('Descargar respaldo').click()
  assert.equal((await dl).suggestedFilename(), 'muyu-partida.json')
  await page.keyboard.press('Escape')
  assert.equal(await page.getByRole('dialog', { name: 'Ajustes para adultos' }).count(), 0)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await context.setOffline(true)
  await page.reload()
  await button(/Jugar: abrir catálogo/).waitFor()
  await button(/Jugar: abrir catálogo/).click()
  await cards.first().click()
  await button(/Comprobar cantidad/).waitFor()
  assert.equal((await read()).pets.monkey.purchasedAccessories.length, 1)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true)
  assert.deepEqual(errors, [])
  console.log('Browser smoke: 7 juegos, conteo, recompensas, tienda, respaldo, recarga, teclado y offline OK.')
} finally {
  await browser?.close()
  server.kill()
}
