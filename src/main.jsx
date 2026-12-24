import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import Grid,{WidthProvider} from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'
import './style.css'
import {generate,validate,left,types,examples} from './core.mjs'
const Board=WidthProvider(Grid)
const keyName='sinav-tuvali-v1'
const symbols=['◷','☑','✎','◴','▥']
const pad=x=>String(x).padStart(2,'0')
function Content({item:a,update,now}){
 const kind=types.indexOf(a.type)
 if(kind===0){
 const m=Math.ceil((Date.parse(a.value)-now)/60000)
 return <><big>{m>0?Math.floor(m/1440)+' gün '+pad(Math.floor(m/60)%24)+':'+pad(m%60):'Süre doldu'}</big>{new Date(a.value).toLocaleString('tr-TR',{dateStyle:'long',timeStyle:'short'})}</>
 }
 if(kind===1)return a.value.split('\n').map((t,i)=><label key={i} className="task"><input type="checkbox" checked={!!a.done?.[i]} onChange={e=>update({done:{...a.done,[i]:e.target.checked}})}/><span>{t}</span></label>)
 if(kind===2)return <div className="note">{a.value}</div>
 if(kind===3){
 const seconds=left(a,now), running=a.end&&seconds>0
 return <><big>{pad(Math.floor(seconds/60))}:{pad(seconds%60)}</big><button className="soft" onClick={()=>update(running?{end:null,remaining:left(a,Date.now())}:{end:Date.now()+(seconds||+a.value*60)*1000})}>{running?'Duraklat':seconds?'Başlat':'Tekrar başlat'}</button> <button onClick={()=>update({end:null,remaining:null})}>Sıfırla</button></>
 }
 return <><big>%{a.value}</big><input aria-label="İlerleme" type="range" min="0" max="100" value={a.value} onChange={e=>update({value:e.target.value})}/></>
}
function App(){
 const [items,set]=useState(()=>{try{return JSON.parse(localStorage.getItem(keyName))||[]}catch{return []}})
 const [q,ask]=useState(''),[draft,edit]=useState(null),[err,error]=useState(''),[busy,wait]=useState(false),[api,auth]=useState(''),[settings,open]=useState(false),[now,time]=useState(Date.now()),[mobile,small]=useState(innerWidth<720)
 useEffect(()=>{const tick=setInterval(()=>time(Date.now()),1000),resize=()=>small(innerWidth<720)
 window.addEventListener('resize',resize);return()=>{clearInterval(tick);window.removeEventListener('resize',resize)}},[])
 useEffect(()=>{try{localStorage.setItem(keyName,JSON.stringify(items))}catch{error('Tarayıcı değişiklikleri kaydedemedi.')}},[items])
 const close=()=>{open(false);edit(null);error('')}
 function update(id,obj){set(old=>old.map(a=>a.id===id?{...a,...obj}:a))}
 async function submit(text){
 if(!text.trim()||busy)return
 error('');wait(true);ask(text)
 try{edit(await generate(text.trim(),api))}catch(e){error(e.message)}finally{wait(false)}
 }
 function save(e){
 e.preventDefault()
 try{
 const {type,title,value}=draft, a=validate({type,title,value})
 if(!value.trim())throw Error('İçeriği tamamla.')
 if(draft.id){
 const prev=items.find(x=>x.id===draft.id)
 const done={}
 if(type===types[1])value.split('\n').forEach((v,i)=>{if(prev.done?.[i]&&v===prev.value.split('\n')[i])done[i]=true})
 update(draft.id,{...a,done,...(prev.value!==value?{end:null,remaining:null}:{})})
 }else{
 const id=crypto.randomUUID()
 set(old=>[...old,{...a,id,layout:{i:id,x:old.length%3*4,y:Math.max(0,...old.map(x=>x.layout.y+x.layout.h)),w:4,h:5,minW:3,minH:4}}]);ask('')
 }
 close()
 }catch(e){error(e.message)}
 }
 const n=types.indexOf(draft?.type)
 const validPreview=draft&&draft.value.trim()&&(n!==0||Number.isFinite(Date.parse(draft.value)))
 const field=(name)=>({value:draft[name],onChange:e=>edit({...draft,[name]:e.target.value})})
 return <><header><div className="brand"><span className="logo">✳</span>Sınav Haftası Tuvali</div><button className="mode" onClick={()=>open(true)}><i className={api?'green':''}/>{api?'Gemini Flash':'Yerel mod'} <span>⚙</span></button></header>
 <main>
 {!items.length&&<div className="hero">
 <svg width="154" height="112" viewBox="0 0 154 112" aria-hidden="true">
 <g stroke="#262348" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
 <g transform="rotate(-12 70 60)"><rect x="32" y="21" width="76" height="81" rx="9" fill="#9584fb"/><rect x="38" y="16" width="76" height="80" rx="8" fill="#fffdf7"/><path d="M52 15V96M65 39H98M65 52H91M65 65H84" stroke="#978adb"/><path d="M31 31H43M31 49H43M31 67H43"/></g>
 <circle cx="109" cy="75" r="27" fill="#ffcb66"/><circle cx="109" cy="75" r="21" fill="white"/><path d="M109 62V75L119 80M103 44H115M109 44V48" fill="none"/>
 <path d="M126 6Q126 20 140 20Q126 20 126 34Q126 20 112 20Q126 20 126 6Z" fill="#ffc454"/><path d="M8 65H20M14 59V71"/></g></svg>
 <h1>Bu hafta ne çalışıyoruz?</h1><p>İstediğin kutuyu tarif et, önizle ve tuvaline ekle.</p></div>}
 <div className="composer">
 <form className="prompt" onSubmit={e=>{e.preventDefault();submit(q)}}><span>✦</span><input aria-label="Kutunu tarif et" value={q} maxLength="500" onChange={e=>ask(e.target.value)} placeholder="Nümerik finaline geri sayım koy" disabled={busy}/><button className="primary" disabled={busy||!q.trim()}>{busy?'Hazırlanıyor…':'Önizle ↗'}</button></form>
 <nav>{types.map((t,i)=><button key={t} disabled={busy} onClick={()=>submit(examples[i])}><b>{symbols[i]}</b>{t}</button>)}</nav>
 {!draft&&!settings&&err&&<p role="alert">{err}</p>}</div>
 {!!items.length&&<><div className="top"><h2>Tuvalim</h2><small>{items.length} kutu · Bu tarayıcıda saklanır</small></div>
 <Board cols={mobile?1:12} margin={[14,14]} containerPadding={[0,0]} rowHeight={34} draggableHandle=".handle" layout={items.map(a=>mobile?{...a.layout,x:0,w:1,minW:1}:a.layout)} onLayoutChange={layout=>set(old=>old.map(a=>{const l=layout.find(l=>l.i===a.id);return l?{...a,layout:{...a.layout,y:l.y,h:l.h,...(mobile?{}:{x:l.x,w:l.w})}}:a}))}>
 {items.map(a=><div key={a.id} className={'card c'+types.indexOf(a.type)}><div className="tools"><span className="handle">⠿　{a.type}</span><button aria-label="Düzenle" onClick={()=>edit(a)}>✎</button><button aria-label="Sil" onClick={()=>set(items.filter(x=>x.id!==a.id))}>×</button></div><div className="inside"><h3>{a.title}</h3><Content item={a} now={now} update={obj=>update(a.id,obj)}/></div></div>)}
 </Board></>}
 </main>
 {(draft||settings)&&<dialog ref={d=>{if(d&&!d.open)d.showModal()}} onCancel={close}>
 {settings?<form onSubmit={e=>{e.preventDefault();auth(e.target.key.value.trim());close()}}><h2>Gemini Flash</h2><p>Anahtar yalnızca sayfa açıkken bellekte kalır. Etkinleştirirsen yazdığın istek Google Gemini’ye gönderilir. Yerel moda dönmek için alanı boş bırak.</p><label>API anahtarı<input name="key" type="password" autoComplete="off" defaultValue={api}/></label><footer><button type="button" onClick={close}>Vazgeç</button><button className="primary">Kaydet</button></footer></form>:
 <form onSubmit={save}><small>{draft.type} · {draft.id?'Düzenle':'Önizleme'}</small><h2>{draft.id?'Kutuyu düzenle':'Saklayayım mı?'}</h2><label>Başlık<input required maxLength="100" {...field('title')}/></label>
 <label>{['Sınav tarihi ve saati','Her satıra bir görev','Not metni','Süre (dakika)','İlerleme (%)'][n]}
 {n===1||n===2?<textarea required maxLength="2000" rows="5" {...field('value')}/>:<input required type={n===0?'datetime-local':'number'} min={n===0?undefined:n===3?1:0} max={n===0?undefined:n===3?120:100} {...field('value')}/>}</label>
 {validPreview&&<div inert="" className={'preview c'+n}><strong>{draft.title}</strong><Content item={draft} now={now} update={()=>{}}/></div>}
 {err&&<p role="alert">{err}</p>}<footer><button type="button" onClick={close}>Vazgeç</button><button className="primary">{draft.id?'Kaydet':'Tuvale ekle'}</button></footer></form>}
 </dialog>}</>
}
createRoot(document.getElementById('root')).render(<App/>)
