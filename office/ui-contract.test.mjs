import test from 'node:test';
import assert from 'node:assert/strict';
import {demoCsv} from '../docs/egx/market.mjs';
import {code} from './activepieces-handoff.mjs';
const nodes=new Map(),draw=[],downloads=[];
let copied='';
class Element{
 constructor(){this.value='';this.textContent='';this.hidden=false;this.checked=false;this.files=[];this.children=[];this.events={}}
 addEventListener(type,fn){(this.events[type]??=[]).push(fn)}
 async fire(type){for(const fn of this.events[type]??[])await fn()}
 click(){return this.fire('click')}
 append(x){this.children.push(x)}
 replaceChildren(){this.children=[]}
 select(){}
}
const ctx={clearRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fillText(t,x,y){draw.push({t,x,y,direction:this.direction,textAlign:this.textAlign})}};
function get(id){if(!nodes.has(id))nodes.set(id,new Element);return nodes.get(id)}
get('symbol').value='FAIT';Object.assign(get('chart'),{width:1000,height:360,getContext:()=>ctx});
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{clipboard:{writeText:async s=>{copied=s}}}});
globalThis.document={getElementById:get,createElement:type=>{const e=new Element;if(type==='a')e.click=()=>downloads.push({name:e.download,url:e.href});return e}};
await import('../docs/egx/app.mjs');
test('initial UI renders synthetic fixture',()=>{assert.match(get('close').textContent,/EGP/);assert.equal(get('handoff').hidden,false);assert.equal(get('rows').children.length,12)});
test('chart axis labels explicitly left-aligned in RTL document',()=>{assert.ok(draw.length>=7);assert.ok(draw.every(x=>x.direction==='ltr'&&x.textAlign==='left'&&x.x>=0))});
test('training import button parses generated CSV',async()=>{await get('sample').click();assert.match(get('csv').value,/^symbol,currency,date/);assert.equal(get('synthetic').checked,true);assert.equal(get('error').textContent,'')});
test('copy generated UI payload into independent code validator',async()=>{await get('copy').click();const result=await code({payload:copied});assert.equal(result.symbol,'FAIT');assert.equal(result.classification,'synthetic')});
test('symbol change clears stale input and generates USD training payload',async()=>{get('symbol').value='FAITA';await get('symbol').fire('change');assert.equal(get('csv').value,'');assert.match(get('close').textContent,/USD/);assert.equal(JSON.parse(get('payload').value).currency,'USD')});
test('wrong CSV currency rejected from UI',async()=>{get('csv').value=demoCsv('FAIT');get('synthetic').checked=true;await get('load').click();assert.match(get('error').textContent,/mismatched/)});
test('authorized local file has no cloud handoff',async()=>{get('csv').value='';get('synthetic').checked=false;get('permit').checked=true;get('source').value='Synthetic QA historical path test';get('file').files=[{size:100,text:async()=>demoCsv('FAITA')}];await get('load').click();assert.equal(get('error').textContent,'');assert.equal(get('handoff').hidden,true);assert.equal(get('payload').value,'')});
test('local export contains locally processed symbol in filename',async()=>{await get('export').click();assert.equal(downloads.at(-1).name,'egx-summary-FAITA.json')});
test('pending file read cannot replace newly selected instrument',async()=>{
 get('symbol').value='FAITA';await get('symbol').fire('change');get('csv').value='';get('permit').checked=true;get('source').value='QA';
 let resolveFile;get('file').files=[{size:100,text:()=>new Promise(r=>{resolveFile=r})}];
 const pending=get('load').click();get('symbol').value='FAIT';await get('symbol').fire('change');resolveFile(demoCsv('FAITA'));await pending;assert.match(get('close').textContent,/EGP/);
});
