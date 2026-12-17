import {chronicle} from "./chronicle.mjs"
import {snapshot} from './snapshot.mjs'
import {readFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {setTimeout as sleep} from 'node:timers/promises'
const key=readFileSync('../data/publish.key','utf8').trim()
let tick=0
for(;;){
try{
 const d=snapshot()
 const g=await (await fetch('http://127.0.0.1:8765/state',{signal:AbortSignal.timeout(3000)})).json()
 if(g.t>tick){
 d.globe=g
 d.storyChapters=chronicle(d.storyChapters)
 d.timestamp=Date.now()
 d.simulationStartTime=new Date(d.timestamp-g.u*1000).toISOString()
 d.nodeEnergyData=g.e.map((energy,nodeId)=>({energy,nodeId,agentCount:g.a.filter(a=>a[1]===nodeId).length}))
 const r=await fetch(process.argv[2]+'/api/simulation',{method:'PUT',redirect:'error',headers:{authorization:'Bearer '+key},body:gzipSync(JSON.stringify(d)),signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error('publish '+r.status)
 tick=g.t
 }
}catch(e){console.error(new Date(),e.message)}
await sleep(6500)
}
