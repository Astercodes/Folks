// Exchange rates are the value of one unit in US dollars; the household can edit them in Settings.
export const RATES={USD:1,NGN:0.00065,GBP:1.27,EUR:1.08,CAD:0.73}
export const CODES=Object.keys(RATES)
export const rateTable=()=>({...RATES,...(globalThis.cklanRates||{})})
export const baseCode=()=>globalThis.cklanBase||'USD'
// value of one unit of `cur` in the household's base currency
export const rateTo=(cur,base=baseCode())=>{const t=rateTable();return (t[cur]||1)/(t[base]||1)}
