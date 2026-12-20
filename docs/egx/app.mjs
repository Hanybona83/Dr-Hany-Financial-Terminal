import {demo, parseEod, summary, SYMBOLS} from './market.mjs';
const el=id=>document.getElementById(id);
let current;
const number=n=>n===null?'—':n.toLocaleString('en-US',{maximumFractionDigits:4});
function render(data){
  current=data; const s=summary(data);
  el('status').textContent=data.classification==='synthetic'?'بيانات اصطناعية — ليست أسعارًا فعلية':'ملف تاريخي — تصريح المستخدم غير متحقق خارجيًا';
  el('close').textContent=number(s.close)+' '+s.currency;
  el('change').textContent=number(s.returnPct)+'%';el('sma').textContent=number(s.sma20);el('date').textContent=s.asOf;
  el('meta').textContent=data.source+' | '+s.sessionCount+' جلسة | '+s.currency+' | أسعار غير معدلة ما لم يثبت المصدر خلاف ذلك';
  const rows=el('rows');rows.replaceChildren();for(const c of data.candles.slice(-12).reverse()){const tr=document.createElement('tr');for(const v of [c.date,c.o,c.h,c.l,c.c,c.v]){const td=document.createElement('td');td.textContent=typeof v==='number'?number(v):v;tr.append(td)}rows.append(tr)}
  const cv=el('chart'),ctx=cv.getContext('2d'),w=cv.width,h=cv.height;
  const a=data.candles.slice(-120), min=Math.min(...a.map(c=>c.l)),max=Math.max(...a.map(c=>c.h)),range=max-min||1;
  const x=i=>100+i*(w-130)/(a.length-1),y=p=>h-48-(p-min)*(h-76)/range;
  ctx.clearRect(0,0,w,h);ctx.font='15px system-ui';ctx.direction='ltr';ctx.textAlign='left';ctx.fillStyle='#b2c3d5';ctx.strokeStyle='#30435a';ctx.lineWidth=1;
  for(let i=0;i<5;i++){const p=min+range*i/4, yy=y(p);ctx.beginPath();ctx.moveTo(100,yy);ctx.lineTo(w-25,yy);ctx.stroke();ctx.fillText(number(p),4,yy+5)}
  ctx.strokeStyle='#78e6df';ctx.lineWidth=3;ctx.beginPath();a.forEach((c,i)=>i?ctx.lineTo(x(i),y(c.c)):ctx.moveTo(x(i),y(c.c)));ctx.stroke();
  ctx.fillText(a[0].date,100,h-15);ctx.fillText(a.at(-1).date,w-125,h-15);
}
el('demo').addEventListener('click',()=>{el('error').textContent='';render(demo(el('symbol').value))});
el('symbol').addEventListener('change',()=>{el('error').textContent='';render(demo(el('symbol').value))});
el('load').addEventListener('click',async()=>{try{const f=el('file').files[0];if(!f||f.size>2_000_000)throw Error('اختر ملف CSV حجمه لا يتجاوز 2MB');const symbol=el('symbol').value;render(parseEod(await f.text(),{symbol,currency:SYMBOLS[symbol],provenance:el('source').value,authorized:el('permit').checked}));el('error').textContent=''}catch(e){el('error').textContent='لم يتم قبول الملف: '+e.message}});
el('export').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(summary(current),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='egx-summary.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
render(demo());
