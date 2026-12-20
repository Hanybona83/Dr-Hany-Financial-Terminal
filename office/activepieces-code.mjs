// Paste as Code step in a draft Activepieces flow. Input: payload (JSON object).
// Synthetic only until the data provider grants external transfer rights.
export const code = async ({payload}) => {
 const allowed={FAIT:'EGP',FAITA:'USD'};
 if(!payload||payload.schema!=='egx-summary/v1'||payload.classification!=='synthetic'||payload.source!=='SYNTHETIC') throw Error('Only synthetic payloads accepted');
 if(!Object.hasOwn(allowed,payload.symbol)||allowed[payload.symbol]!==payload.currency||!/^\d{4}-\d{2}-\d{2}$/.test(payload.asOf))throw Error('Invalid instrument or asOf');
 if(!Number.isFinite(payload.close)||payload.close<=0||!Number.isFinite(payload.returnPct)||!Number.isSafeInteger(payload.sessionCount)||payload.sessionCount<2||!Number.isSafeInteger(payload.volume)||payload.volume<0)throw Error('Invalid metrics');
 return {event:'egx.synthetic.summary',dedupeKey:[payload.symbol,payload.currency,payload.asOf].join(':'),symbol:payload.symbol,currency:payload.currency,asOf:payload.asOf,close:payload.close,returnPct:payload.returnPct,classification:'synthetic',reviewRequired:true};
};
