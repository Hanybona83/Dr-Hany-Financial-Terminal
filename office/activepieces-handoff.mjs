// Manual Activepieces Code step. Only canonical public training fixtures accepted.
// Set input payload to the JSON copied from the EGX viewer. No fallback fixture.
export const code=async({payload})=>{
 const fixtures={
  FAIT:{schema:'egx-summary/v1',symbol:'FAIT',currency:'EGP',classification:'synthetic',source:'SYNTHETIC',asOf:'2026-11-18',sessionCount:35,close:55.5084,returnPct:0.05840363400388959,volume:1340,sma20:53.951805},
  FAITA:{schema:'egx-summary/v1',symbol:'FAITA',currency:'USD',classification:'synthetic',source:'SYNTHETIC',asOf:'2026-11-18',sessionCount:35,close:1.1102,returnPct:0.06309148264984632,volume:1340,sma20:1.0790349999999997}
 };
 if(typeof payload==='string'){if(payload.length>4096)throw Error('Oversized input');try{payload=JSON.parse(payload)}catch{throw Error('Invalid JSON')}}
 if(!payload||typeof payload!=='object'||Array.isArray(payload)||!Object.hasOwn(fixtures,payload.symbol))throw Error('Unknown training fixture');
 const expected=fixtures[payload.symbol];
 if(Object.keys(payload).length!==Object.keys(expected).length||Object.entries(expected).some(([k,v])=>!Object.hasOwn(payload,k)||payload[k]!==v))throw Error('Training fixture mismatch');
 return {event:'egx.synthetic.handoff',dedupeKey:[expected.symbol,expected.currency,expected.asOf].join(':'),symbol:expected.symbol,currency:expected.currency,asOf:expected.asOf,close:expected.close,returnPct:expected.returnPct,classification:'synthetic',reviewRequired:true};
};
