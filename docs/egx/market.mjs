// Read-only EGX EOD adapter. No requests, credentials, orders, or persistence.
export const SYMBOLS = Object.freeze({ FAIT: 'EGP', FAITA: 'USD' });
export function parseEod(csv, {symbol, currency, provenance, authorized, synthetic = false, now = new Date()} = {}) {
  if (!Object.hasOwn(SYMBOLS, symbol) || SYMBOLS[symbol] !== currency) throw Error('Symbol/currency mismatch');
  if (!synthetic && (authorized !== true || typeof provenance !== 'string' || !provenance.trim())) throw Error('Source and usage permission required');
  if (typeof csv !== 'string' || csv.length > 2_000_000) throw Error('Invalid or oversized file');
  const lines = csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  if (lines.shift() !== 'date,open,high,low,close,volume' || lines.length < 2 || lines.length > 10000) throw Error('Required CSV header and 2–10000 sessions');
  const maxDate = new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
  const candles = []; let previous = '';
  for (const line of lines) {
    const a = line.split(',');
    if (a.length !== 6 || !/^\d{4}-\d{2}-\d{2}$/.test(a[0])) throw Error('Invalid date or columns');
    const date = a[0], d = new Date(date+'T00:00:00Z');
    if (!Number.isFinite(+d) || d.toISOString().slice(0,10) !== date || date <= previous || date > maxDate) throw Error('Future, duplicate, invalid or unordered date');
    if (a.slice(1).some(x=>!/^\d+(\.\d+)?$/.test(x))) throw Error('Invalid numeric field');
    const [o,h,l,c,v] = a.slice(1).map(Number);
    if (![o,h,l,c,v].every(Number.isFinite) || Math.min(o,h,l,c)<=0 || h<Math.max(o,l,c) || l>Math.min(o,h,c) || !Number.isSafeInteger(v) || Math.max(o,h,l,c)>1e9) throw Error('Invalid OHLCV');
    candles.push({date,t:+d/1000,o,h,l,c,v}); previous = date;
  }
  return {schema:'egx-eod/v1',symbol,currency,source:synthetic?'SYNTHETIC':provenance.trim().slice(0,240),classification:synthetic?'synthetic':'user-authorized-eod',asOf:previous,candles};
}
export function summary(data) {
  const a=data.candles, last=a.at(-1), prev=a.at(-2);
  return {schema:'egx-summary/v1',symbol:data.symbol,currency:data.currency,classification:data.classification,source:data.source,asOf:data.asOf,sessionCount:a.length,close:last.c,returnPct:(last.c/prev.c-1)*100,volume:last.v,sma20:a.length>=20?a.slice(-20).reduce((n,x)=>n+x.c,0)/20:null};
}
export function demo(symbol='FAIT') {
  const currency=SYMBOLS[symbol];
  const lines=['date,open,high,low,close,volume'];
  let n=0;
  for(let d=new Date('2026-10-01T00:00:00Z');n<35;d.setUTCDate(d.getUTCDate()+1)){
    if([5,6].includes(d.getUTCDay()))continue;
    const p=(currency==='USD'?1:50)*(1+n*.003+Math.sin(n)*.005);
    lines.push([d.toISOString().slice(0,10),p.toFixed(4),(p*1.02).toFixed(4),(p*.98).toFixed(4),(p*1.005).toFixed(4),1000+n*10].join(','));n++;
  }
  return parseEod(lines.join('\n'),{symbol,currency,synthetic:true});
}

// Bind every row to the selected security and currency; never infer these from price.
const BOUND_HEADER='symbol,currency,date,open,high,low,close,volume';
export function parseBoundEod(csv,opts={}) {
  if(typeof csv!=='string'||csv.length>2_000_000)throw Error('Invalid or oversized file');
  const lines=csv.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
  if(lines.shift()!==BOUND_HEADER)throw Error('Expected symbol,currency,date,open,high,low,close,volume');
  if(!Object.hasOwn(SYMBOLS,opts.symbol)||SYMBOLS[opts.symbol]!==opts.currency)throw Error('Symbol/currency mismatch');
  const rows=lines.map(line=>{const a=line.split(',');if(a.length!==8||a[0]!==opts.symbol||a[1]!==opts.currency)throw Error('Mixed or mismatched instruments/currencies');return a.slice(2).join(',')});
  // Only the built-in, deterministic fixture may carry the synthetic label.
  if(opts.synthetic===true&&csv.replace(/^\uFEFF/,'').trim().replace(/\r\n/g,'\n')!==demoCsv(opts.symbol).trim())throw Error('Only the exact built-in training CSV qualifies as synthetic');
  return parseEod(['date,open,high,low,close,volume',...rows].join('\n'),opts);
}
export function demoCsv(symbol='FAIT'){
  const d=demo(symbol);
  return [BOUND_HEADER,...d.candles.map(c=>[symbol,d.currency,c.date,c.o,c.h,c.l,c.c,c.v].join(','))].join('\n')+'\n';
}
export function trainingHandoff(data){
  if(data.classification!=='synthetic')throw Error('Only the built-in training fixture may leave this page');
  const expected=summary(demo(data.symbol)),got=summary(data);
  if(JSON.stringify(expected)!==JSON.stringify(got))throw Error('Training fixture mismatch');
  return JSON.stringify(expected,null,2);
}
