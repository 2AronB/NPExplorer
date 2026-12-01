import {SIGNATURE_OUTINGS} from './signature-outing-data.mjs';

export function parkOutings(parkId){
 return SIGNATURE_OUTINGS[parkId]??[];
}

export function findOuting(parkId,id){
 return parkOutings(parkId).find(outing=>outing.id===id)??null;
}

const outingId=value=>typeof value==='string'&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(value);

// Keep retired IDs in backups so editorial changes cannot erase a trip choice.
export function validateOutingChoices(raw={}){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid signature outing choices.');
 for(const [parkId,id] of Object.entries(raw)){
  if(!Object.hasOwn(SIGNATURE_OUTINGS,parkId)||!outingId(id)){
   throw Error('Invalid signature outing choice.');
  }
 }
 return {...raw};
}

export function validateOutingFallbacks(raw={}){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid Plan B choices.');
 const fallbacks={};
 for(const [parkId,pair] of Object.entries(raw)){
  if(!Object.hasOwn(SIGNATURE_OUTINGS,parkId)||!outingId(pair?.primaryId)||!outingId(pair?.fallbackId)||pair.primaryId===pair.fallbackId){
   throw Error('Plan B needs two different outing choices at the same park.');
  }
  fallbacks[parkId]={primaryId:pair.primaryId,fallbackId:pair.fallbackId};
 }
 return fallbacks;
}

export function chosenOuting(state,site){
 if(site?.type!=='park')return null;
 if(Object.hasOwn(site,'signatureOuting'))return site.signatureOuting;
 return findOuting(site.id,state.outings?.[site.id]);
}

export function savedOutingFallback(state,site){
 if(site?.type!=='park')return null;
 if(Object.hasOwn(site,'signatureFallback'))return site.signatureFallback;
 const pair=state.outingFallbacks?.[site.id];
 if(!pair)return null;
 const outing=findOuting(site.id,pair.fallbackId);
 const primary=findOuting(site.id,state.outings?.[site.id]);
 return {...pair,outing,needsReview:!outing||primary?.id!==pair.primaryId};
}

export function withOutingFallback(state,parkId,id,action){
 if(!parkOutings(parkId).length)throw Error('This park has no signature outings.');
 const outingFallbacks={...state.outingFallbacks};
 const primaryId=state.outings?.[parkId],fallback=outingFallbacks[parkId];
 if(action==='clear'){
  delete outingFallbacks[parkId];
  return {...state,outingFallbacks};
 }
 if(!findOuting(parkId,primaryId))throw Error('Save a primary outing first.');
 if(!findOuting(parkId,id)||id===primaryId)throw Error('Choose a different outing at this park for Plan B.');
 if(action==='save'){
  outingFallbacks[parkId]={primaryId,fallbackId:id};
  return {...state,outingFallbacks};
 }
 if(action!=='use'||fallback?.primaryId!==primaryId||fallback.fallbackId!==id){
  throw Error('Review this Plan B for the current outing before using it.');
 }
 outingFallbacks[parkId]={primaryId:id,fallbackId:primaryId};
 return {...state,outingFallbacks,outings:{...state.outings,[parkId]:id}};
}

export function withOutingChoice(state,parkId,id,{applyDays=false}={}){
 const outing=findOuting(parkId,id);
 if((id!==null&&!outing)||(id===null&&!parkOutings(parkId).length))throw Error('This outing is unavailable.');
 if(applyDays&&(!outing||state.outings?.[parkId]!==id))throw Error('Save this outing before using its visit length.');
 const outings={...state.outings};
 if(outing)outings[parkId]=outing.id;
 else delete outings[parkId];
 return {...state,outings,...(applyDays?{days:{...state.days,[parkId]:outing.days}}:{})};
}

export const outingDaysText=days=>days+' exploration '+(days===1?'day':'days');

export function outingReportText(outing){
 return 'Signature outing: '+outing.title+' · '+outingDaysText(outing.days)+' suggested · Start at '+outing.start+
  '. '+outing.plan+' Before visiting: '+outing.check+' '+outing.url;
}

export function fallbackReportText(fallback){
 if(!fallback)return '';
 const outing=fallback.outing;
 if(!outing)return 'Plan B: saved outing unavailable. Review the choice.';
 return 'Plan B: '+outing.title+(fallback.needsReview?' · review for the current outing':'')+
  ' · optional contingency. Start at '+outing.start+'. '+outing.check+' '+outing.url;
}
