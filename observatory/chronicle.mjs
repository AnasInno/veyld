import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
const cache=new Map()
export function record(tick){
  if(cache.has(tick))return cache.get(tick)
  const path='../data/milestones/milestone_'+String(tick).padStart(8,'0')+'.json.gz'
  const state=JSON.parse(gunzipSync(readFileSync(path)))
  if(state.tick!==tick)throw Error('wrong milestone')
  const rows=state.agents.filter(a=>a.state.alive).map(a=>({
    id:a.id,node:a.state.node_id,age:a.state.age,parents:a.parent_ids,
    adjacent:state.agents.filter(b=>b.state.alive && state.substrate.nodes[a.state.node_id].neighbors.includes(b.state.node_id)).map(b=>b.id)
  }))
  cache.set(tick,rows)
  return rows
}
export const signature=rows=>createHash('sha256').update(JSON.stringify(rows)).digest('hex')
export function nextEntry(rows,history,tick){
  const entries=rows.map(a=>a.id)
  const child=rows.find(a=>a.parents.some(p=>entries.includes(p)))
  const oldest=rows.reduce((a,b)=>a.age>b.age?a:b,rows[0])
  const returning=rows.find(a=>history.some(r=>r.node===a.node&&a.id!==r.id))
  const survivor=rows.find(a=>history.some(r=>r.id===a.id))
  const end='At tick '+tick.toLocaleString('en-US')+' the register closes on '+rows.length+' living '+(rows.length===1?'agent.':'agents.')
  if(!rows.length)return ['The Blank Leaf',end+' The space reserved for names is empty.']
  if(child)return ['Blood at the Census', 'Before you count the living, read the names of the parents of #'+child.id+'.\n\nOne of those numbers is here in the room. #'+child.parents.find(p=>entries.includes(p))+' is still alive.\n\n'+end]
  if(survivor)return ['A Name That Would Not Fade','I went back through the old leaves to be sure. There it was in an earlier hand.\n\n#'+survivor.id+' has survived into this entry. The clock beside it reads '+survivor.age+' ticks.\n\n'+end]
  const young=rows.find(a=>a.age<100)
  if(young)return ['The Clock at '+young.node,'I read the clock twice. Only '+young.age+' ticks for #'+young.id+'. The ink on the number might still be wet.\n\n'+end]
  const elder=history.length && oldest.age>Math.max(...history.map(a=>a.age))
  if(elder)return ['The Oldest Hand','The clock at '+oldest.node+' has passed every age I have copied into this book.\n\nI need a wider margin for #'+oldest.id+'. It has measured '+oldest.age.toLocaleString('en-US')+' ticks of this world.\n\n'+end]
  if(rows.length===2 && rows[0].adjacent.includes(rows[1].id))return ['The Door at '+rows[0].node,'A passage runs straight from '+rows[0].node+' to '+rows[1].node+'. I draw it as a thin line between two circles of lamplight.\n\nThe map gives me no sign of anyone crossing it.\n\n'+end]
  if(returning){
    const old=history.findLast(r=>r.node===returning.node&&r.id!==returning.id)
    const visits=history.filter(r=>r.node===returning.node)
    if(visits.length>1)return ['The Palimpsest at '+returning.node,'The paper at '+returning.node+' is almost worn through. I can still make out the earlier marks.\n\n'+visits.slice(-4).map(a=>'#'+a.id).join(' · ')+'.\n\nBeneath them I have written #'+returning.id+'. Its clock reads '+returning.age+'.']
    return ['The Tenant of '+returning.node,'I know this address. I have written it beside another name.\n\nThe last time I marked node '+returning.node+' in this book, it belonged to #'+old.id+'. Tonight the mark reads #'+returning.id+'.\n\n'+end]
  }
  const youngest=rows.reduce((a,b)=>a.age<b.age?a:b,rows[0])
  if(rows.length===2&&oldest.age!==youngest.age){
    if(tick%150000===0)return ['The Space Between Names','I counted the numbers strictly between the two marks in the ledger. There were '+(Math.abs(oldest.id-youngest.id)-1)+'.\n\nAt this reading the world holds only #'+oldest.id+' and #'+youngest.id+'. The rest of the page I leave blank.']
    const near=oldest.adjacent.includes(youngest.id)
    return [near?'Through the Wall':'The Interval of '+(oldest.age-youngest.age), 'When #'+youngest.id+' came into the world, #'+oldest.id+' had already lived '+(oldest.age-youngest.age)+' ticks.\n\n'+(near?'A single edge joins their rooms.':'There is no direct passage between the two rooms.')+' I can trace the wires. I cannot tell you what passed along them.\n\n'+end]
  }
  return ['The Roll at '+tick,end+'\n\nThe oldest clock I can find is running at node '+oldest.node+'. It has counted '+oldest.age+' ticks for #'+oldest.id+'.']
}
const book=JSON.parse(readFileSync(new URL('./book.json',import.meta.url)))
export function chronicle(chapters){
  const history=[]
  return chapters.map(ch=>{
    let rows
    try{rows=record(ch.tickEnd)}catch{return ch}
    const [title,content]=book[signature(rows)]??nextEntry(rows,history,ch.tickEnd)
    history.push(...rows)
    return {...ch,title,content,rows}
  })
}
