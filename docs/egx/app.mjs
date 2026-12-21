import {demo, demoCsv, parseBoundEod, summary, trainingHandoff, SYMBOLS} from './market.mjs?v=2';
const el=id=>document.getElementById(id);
let current, requestId=0;
const number=n=>n===null?'—':n.toLocaleString('en-US',{maximumFractionDigits:4});
function render(data){
  current=data; const s=summary(data);
  el('handoff').hidden=data.classification!=='synthetic';el('payload').value=data.classification==='synthetic'?trainingHandoff(data):'';el('copyStatus').textContent='';
  el('status').textContent=data.classification==='synthetic'?'بيانات اصطناعية — ليست أسعارًا فعلية':'ملف تاريخي — تصريح المستخدم غير متحقق خارجيًا';
  el('close').textContent=number(s.close)+' '+s.currency;
  el('change').textContent=number(s.returnPct)+'%';el('sma').textContent=number(s.sma20);el('date').textContent=s.asOf;
  el('meta').textContent=data.source+' | '+s.sessionCount+' جلسة | '+s.currency+' | أسعار غير معدلة ما لم يثبت المصدر خلاف ذلك';
  const rows=el('rows');rows.replaceChildren();for(const c of data.candles.slice(-12).reverse()){const tr=document.createElement('tr');for(const v of [c.date,c.o,c.h,c.l,c.c,c.v]){const td=document.createElement('td');td.textContent=typeof v==='number'?number(v):v;tr.append(td)}rows.append(tr)}
  const cv=el('chart'),ctx=cv.getContext('2d'),w=cv.width,h=cv.height;
  const a=data.candles.slice(-120);let min=Math.min(...a.map(c=>c.l)),max=Math.max(...a.map(c=>c.h));if(max===min){min*=0.99;max*=1.01}const range=max-min;
  const x=i=>100+i*(w-130)/(a.length-1),y=p=>h-48-(p-min)*(h-76)/range;
  ctx.clearRect(0,0,w,h);ctx.font='15px system-ui';ctx.direction='ltr';ctx.textAlign='left';ctx.fillStyle='#b2c3d5';ctx.strokeStyle='#30435a';ctx.lineWidth=1;
  for(let i=0;i<5;i++){const p=min+range*i/4, yy=y(p);ctx.beginPath();ctx.moveTo(100,yy);ctx.lineTo(w-25,yy);ctx.stroke();ctx.fillText(number(p),4,yy+5)}
  ctx.strokeStyle='#78e6df';ctx.lineWidth=3;ctx.beginPath();a.forEach((c,i)=>i?ctx.lineTo(x(i),y(c.c)):ctx.moveTo(x(i),y(c.c)));ctx.stroke();
  ctx.fillText(a[0].date,100,h-15);ctx.fillText(a.at(-1).date,w-125,h-15);
}
el('demo').addEventListener('click',()=>{requestId++;el('error').textContent='';render(demo(el('symbol').value))});
el('symbol').addEventListener('change',()=>{requestId++;el('error').textContent='';render(demo(el('symbol').value))});
function download(content,type,name){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
el('template').addEventListener('click',()=>download(demoCsv(el('symbol').value),'text/csv','egx-synthetic-'+el('symbol').value+'.csv'));
el('sample').addEventListener('click',()=>{el('csv').value=demoCsv(el('symbol').value);el('synthetic').checked=true;el('file').value='';el('load').click()});
el('symbol').addEventListener('change',()=>{el('csv').value='';el('file').value='';el('synthetic').checked=false;el('permit').checked=false;el('source').value=''});
el('load').addEventListener('click',async()=>{const id=++requestId;try{const f=el('file').files[0],pasted=el('csv').value.trim();if((!f&&!pasted)||(f&&pasted)||(f&&f.size>2_000_000))throw Error('اختر ملفًا واحدًا أو الصق CSV فقط، بحد أقصى 2MB');const symbol=el('symbol').value,opts={symbol,currency:SYMBOLS[symbol],provenance:el('source').value,authorized:el('permit').checked,synthetic:el('synthetic').checked};const contents=f?await f.text():pasted;if(id!==requestId)return;render(parseBoundEod(contents,opts));el('error').textContent=''}catch(e){if(id===requestId)el('error').textContent='لم يتم قبول الملف؛ تظهر آخر بيانات ناجحة. '+e.message}});
el('export').addEventListener('click',()=>download(JSON.stringify(summary(current),null,2),'application/json','egx-summary-'+current.symbol+'.json'));
el('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(trainingHandoff(current));el('copyStatus').textContent='تم النسخ'}catch{el('payload').select();el('copyStatus').textContent='حدد النص وانسخه يدويًا'}});
render(demo());
