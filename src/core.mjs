export const types=['Geri sayım','Yapılacaklar','Not','Pomodoro','Konu ilerlemesi']
export const examples=['Nümerik finaline geri sayım koy','Yapılacaklar: özet çıkar, test çöz','Not: Formül kağıdını unutma','25 dakika pomodoro başlat','Fizik konuları %40 tamamlandı']
export function validate(x){
 if(!x||!types.includes(x.type)||typeof x.title!=='string'||!x.title.trim()||x.title.length>100||
 typeof x.value!=='string'||x.value.length>2000||Object.keys(x).length!==3)throw Error('Kutu biçimi geçersiz. İsteğini yeniden yaz.')
 const n=types.indexOf(x.type)
 if(n===0 && x.value && (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(x.value)||!Number.isFinite(Date.parse(x.value))))throw Error('Tarihi kontrol et.')
 if((n===3||n===4)&&(!/^\d+$/.test(x.value)||+x.value<(n===3?1:0)||+x.value>(n===3?120:100)))throw Error(n===3?'1–120 dakika seç.':'0–100 arasında bir yüzde gir.')
 return {...x,title:x.title.trim()}
}
export function parse(raw){
 let x
 try{x=JSON.parse(raw)}catch{throw Error('Gemini geçerli JSON döndürmedi. Tekrar dene.')}
 return validate(x)
}
export function local(q){
 const s=q.toLocaleLowerCase('tr'),body=q.split(':').slice(1).join(':').trim()
 let i=/pomodoro|odak/.test(s)?3:/geri say|sınav|final|vize/.test(s)&&!/^not|^yapılacak/.test(s)?0:/yapılacak|liste|görev/.test(s)?1:/ilerle|%|yüzde/.test(s)?4:/not/.test(s)?2:-1
 if(i<0)throw Error('Kutu türünü belirt veya aşağıdaki örneklerden birini seç.')
 const title=i===0?q.split(/geri say/i)[0].replace(/finaline/i,'finali').trim():i===4?q.split(/%|\d|ilerle/i)[0].trim():''
 const value=[q.match(/\d{4}-\d\d-\d\dT\d\d:\d\d/)?.[0]||'',(body||q).split(/, */).join('\n'),body||q,q.match(/\d+/)?.[0]||'25',q.match(/\d+/)?.[0]||'0'][i]
 return validate({type:types[i],title:title||types[i],value})
}
export async function generate(q,key){
 if(!key)return local(q)
 const res=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent',{
 method:'POST',headers:{'x-goog-api-key':key,'Content-Type':'application/json'},signal:AbortSignal.timeout(25000),
 body:JSON.stringify({systemInstruction:{parts:[{text:'Türkçe çalışma panosuna tek kutu üret. Başlık kısa olsun. value daima string. Geri sayım için yerel YYYY-MM-DDTHH:mm, tarih yoksa boş string. Şimdi '+new Date().toLocaleString('tr-TR')+'. Liste için her satır bir görev. Not için metin. Pomodoro 1-120 dakika varsayılan 25, ilerleme 0-100. Sadece JSON döndür.'}]},contents:[{parts:[{text:q}]}],generationConfig:{responseMimeType:'application/json',responseSchema:{type:'OBJECT',required:['type','title','value'],properties:{type:{type:'STRING',enum:types},title:{type:'STRING'},value:{type:'STRING'}}}}})})
 if(!res.ok)throw Error('Gemini yanıt vermedi ('+res.status+'). Anahtarı ve kotayı kontrol et.')
 return parse((await res.json()).candidates?.[0]?.content?.parts?.[0]?.text)
}
export const left=(item,now)=>Math.max(0,item.end?Math.ceil((item.end-now)/1000):item.remaining??Number(item.value)*60)
