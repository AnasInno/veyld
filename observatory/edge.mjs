import { DurableObject } from 'cloudflare:workers'
export class World extends DurableObject {
 constructor(ctx,env){super(ctx,env);this.sql=ctx.storage.sql;this.sql.exec("CREATE TABLE IF NOT EXISTS latest(id INTEGER PRIMARY KEY, data BLOB)")}
 async fetch(req){
 if(req.method==='PUT'){
 const bytes=await req.arrayBuffer()
 this.sql.exec("INSERT OR REPLACE INTO latest VALUES(1,?)",bytes)
 return new Response("ok")
 }
 const row=this.sql.exec("SELECT data FROM latest WHERE id=1").toArray()[0]
 return row?new Response(row.data,{encodeBody:'manual',headers:{'Content-Type':'application/json','Content-Encoding':'gzip','Cache-Control':'no-store'}}):new Response('Awaiting simulation',{status:503})
 }
}
export default {fetch(req,env){
 if(new URL(req.url).pathname!='/api/simulation')return new Response(null,{status:404})
 if(req.method!=='GET'&&!(req.method==='PUT'&&env.PUBLISH_KEY&&req.headers.get('authorization')==='Bearer '+env.PUBLISH_KEY))return new Response(null,{status:403})
 return env.WORLD.getByName('werld').fetch(req)
}}
