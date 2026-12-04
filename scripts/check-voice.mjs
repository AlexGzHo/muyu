import assert from 'node:assert/strict'
import {readFile,stat} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
const expected=JSON.parse(execFileSync(process.execPath,['--experimental-strip-types','scripts/voice-catalog.mjs'],{encoding:'utf8'}))
const index=JSON.parse(await readFile('public/voice/index.json','utf8'))
assert.deepEqual(Object.keys(index).sort(),expected.sort())
let bytes=0
for(const path of new Set(Object.values(index))){
  assert.match(path,/^[a-f0-9]{24}\.mp3$/)
  const size=(await stat('public/voice/'+path)).size
  assert.ok(size>1000,path+' is empty')
  bytes+=size
}
assert.ok(bytes<15_000_000,'Voice pack exceeds 15 MB')
console.log('Voice pack verified: '+expected.length+' phrases, '+bytes+' bytes.')
