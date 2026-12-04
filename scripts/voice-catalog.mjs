import {generateCountingRound,generatePatternsRound,generatePlantRound,generateHabitatsRound,generateListeningRound,generateStoriesRound,generateShadowsRound} from '../src/game/activitiesModel.ts'
const phrases=new Set([
  '¡Excelente trabajo! Ganaste una fruta para tu amigo.',
  'Bienvenido a Muyu. Paso 1: Elige tu amigo del bosque. Paso 2: Juega actividades divertidas. Paso 3: Gana frutas para alimentarlo. Paso 4: ¡Míralo crecer feliz!'
])
const add=text=>phrases.add(text)
for(const level of ['initial','medium','advanced'])for(let round=0;round<3;round++){
  for(let seed=0;seed<128;seed++){
    const args=['voice-'+seed,round,level]
    add(generateCountingRound(...args).audioText)
    add(generatePatternsRound(...args).promptText)
    add(generateHabitatsRound(...args).promptText)
    add(generateShadowsRound(...args).promptText)
    for(const version of [1,2]){
      add(generatePlantRound(...args,version).audioText)
      add(generateListeningRound(...args,version).spokenPrompt)
    }
    const story=generateStoriesRound(...args)
    add(story.promptText)
    add(story.cards.slice().sort((a,b)=>a.stepNumber-b.stepNumber).map(c=>c.description).join('. '))
  }
}
for(let n=1;n<=8;n++){
  add('Faltan '+n+' frutas más')
  add('Pusiste '+n+' frutas de más, toca la canasta para quitar')
  add('La canasta necesita exactamente '+n+' frutas')
}
console.log(JSON.stringify([...phrases].sort()))
