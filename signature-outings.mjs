import {SIGNATURE_OUTINGS} from './signature-outing-data.mjs';

export function parkOutings(parkId){
 return SIGNATURE_OUTINGS[parkId]??[];
}

export function findOuting(parkId,id){
 return parkOutings(parkId).find(outing=>outing.id===id)??null;
}

// Keep retired IDs in backups so editorial changes cannot erase a trip choice.
export function validateOutingChoices(raw={}){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid signature outing choices.');
 for(const [parkId,id] of Object.entries(raw)){
  if(!Object.hasOwn(SIGNATURE_OUTINGS,parkId)||typeof id!=='string'||!/^[a-z0-9][a-z0-9-]{0,63}$/.test(id)){
   throw Error('Invalid signature outing choice.');
  }
 }
 return {...raw};
}

export function chosenOuting(state,site){
 if(site?.type!=='park')return null;
 if(Object.hasOwn(site,'signatureOuting'))return site.signatureOuting;
 return findOuting(site.id,state.outings?.[site.id]);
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
