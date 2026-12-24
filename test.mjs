import test from 'node:test'
import assert from 'node:assert/strict'
import {generate,parse,local,examples,types,left} from './src/core.mjs'
examples.forEach((q,i)=>test(types[i],()=>assert.equal(local(q).type,types[i])))
test('Tarih uydurulmaz',()=>assert.equal(local(examples[0]).value,''))
test('Liste satırları',()=>assert.equal(local(examples[1]).value,'özet çıkar\ntest çöz'))
test('Hatalı JSON ve sınırlar',()=>{
 for(const raw of ['{','null','{}','{"type":"Not","title":"X","value":"Y","html":1}',...[[3,0],[3,121],[4,101],[0,'geçersiz']].map(([i,v])=>JSON.stringify({type:types[i],title:'X',value:String(v)}))])assert.throws(()=>parse(raw))
})
test('Sayaç yeniden yükleme, duraklatma ve bitiş',()=>{
 assert.equal(left({value:25},0),1500)
 assert.equal(left({end:20000},4400),16)
 assert.equal(left({remaining:40},90000),40)
 assert.equal(left({end:100},200),0)
})
test('Yerel mod ağ isteği yapmaz',async t=>{
 t.mock.method(globalThis,'fetch',()=>assert.fail())
 assert.equal((await generate('Pomodoro 15','')).value,'15')
})
test('Gemini şema ve bozuk JSON',async t=>{
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
 assert.equal(opt.headers['x-goog-api-key'],'test')
 assert.equal(JSON.parse(opt.body).generationConfig.responseMimeType,'application/json')
 return Response.json({candidates:[{content:{parts:[{text:'bad'}]}}]})
 })
 await assert.rejects(generate('not','test'),/JSON/)
})
test('Kota hatası',async t=>{
 t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:429}))
 await assert.rejects(generate('not','test'),/429/)
})
