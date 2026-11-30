import {sharesExploration,validVisitDays,durationHelp} from './visit-durations.mjs';
import {monthlyQuality} from './season-quality.mjs';
import {evaluateExcursion} from './excursions.mjs';
import {personalPriority} from './personal-priority.mjs';
import {requireRestBudget,restAfterDays} from './rest-days.mjs';
import {validateArrivalWindows,arrivalWindow,checkArrivalWindow,civilDays,arrivalConflictCost} from './arrival-windows.mjs';
import {siteVisitConcern} from './site-visit-review.mjs';
export const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAY=86400000;
export const dateOf=s=>new Date(s+'T12:00:00Z');
// Searches revisit the same calendar dates millions of times. Key by timestamp,
// not Date identity (Date objects are mutable), and bound worker-local memory.
const isoCache=new Map();
export const iso=d=>{
 const time=d.getTime(),cached=isoCache.get(time);
 if(cached!==undefined)return cached;
 const value=d.toISOString().slice(0,10);
 if(isoCache.size>=4096)isoCache.clear();
 isoCache.set(time,value);return value;
};
export const addDays=(d,n)=>new Date(d.getTime()+n*DAY);
export function haversine(a,b){
 const rad=x=>x*Math.PI/180,dlat=rad(b.lat-a.lat),dlng=rad(b.lng-a.lng);
 const h=Math.sin(dlat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dlng/2)**2;
 return 3958.8*2*Math.asin(Math.sqrt(Math.min(1,h)));
}
export const roadPoint=s=>s.access?.gateway||s;
const travelCache=new Map();
export function travel(a,b,settings={}){
 const mph=settings.averageMph??48;
 const factor=settings.distanceFactor??1.28,breakPercent=settings.breakPercent??0;
 const from=roadPoint(a),to=roadPoint(b),key=[from.lat,from.lng,to.lat,to.lng,mph,factor,breakPercent].join(',');
 if(travelCache.has(key))return travelCache.get(key);
 if(haversine(from,to)<.5)return {miles:0,hours:0,breakHours:0,elapsedHours:0,path:[from,to],cautions:[]};
 const northWest=p=>p.lat>45&&p.lng< -87,northEast=p=>p.lat>40&&p.lng> -80;
 const florida=p=>p.lat<29&&p.lng> -83.5;
 const cautions=[];
 if((northWest(from)&&northEast(to))||(northEast(from)&&northWest(to)))cautions.push('Great Lakes / possible Canada routing: road distance and border choice unverified.');
 if((florida(from)&&to.lng< -85)||(florida(to)&&from.lng< -85))cautions.push('Gulf / Florida approach: straight-line geometry does not show the actual mainland driving route.');
 const miles=haversine(from,to)*factor;
 const hours=miles/mph+.25,breakHours=hours*breakPercent/100;
 const result={miles,hours,breakHours,elapsedHours:hours+breakHours,path:[from,to].map(p=>({lat:p.lat,lng:p.lng})),cautions};
 travelCache.set(key,result);return result;
}
export function isClosed(site,date){
 const c=site.closure;if(!c)return false;
 const md=iso(date).slice(5);
 return c.start<=c.end?md>=c.start&&md<=c.end:md>=c.start||md<=c.end;
}
export function season(site,date){
 if(isClosed(site,date))return 'closed';
 const quality=seasonQuality(site,date);
 return quality===null?'unknown':quality<=3?'difficult':quality>=8?'ideal':'mixed';
}
export function seasonQuality(site,date){return !site.profile?null:isClosed(site,date)?0:monthlyQuality(site.profile,date.getUTCMonth()+1);}
export function driveDays(hours,settings){
 const cap=settings.pace==='relaxed'?settings.comfort:settings.pace==='efficient'?settings.maxDrive:settings.stretch;
 // Explicit activity settings also constrain road days, including regional/home legs.
 // Legacy callers without a day budget retain the original drive-only allocation.
 const activityCap=settings.dayBudget===undefined?Infinity:((settings.dayBudget)-(settings.setupHours??.75)-(settings.teardownHours??.75))/(1+(settings.breakPercent||0)/100);
 if(hours>0&&activityCap<=0)throw new RangeError('Daily activity budget must leave time for driving after camp setup and teardown.');
 return hours===0?0:Math.ceil(hours/Math.min(cap,settings.maxDrive,activityCap));
}
// Each road day has one activity budget. Credit only the final road day's spare time,
// at the destination; remote access, personal appointments and return-home legs are excluded.
export function arrivalCredit(t,nd,settings){
 if(!settings.sharedDays||!nd)return 0;
 const lastHours=t.hours/nd,elapsed=lastHours*(1+(settings.breakPercent||0)/100)+(settings.setupHours??.75)+(settings.teardownHours??.75)+(t.otherActivityHours||0);
 return Math.min(1,Math.max(0,Math.floor(((settings.dayBudget??10)-elapsed)/(settings.explorationHours??8)*4)/4));
}
function staySeason(s,date,days,objective,shared=0){
 let cost=0,qualitySum=0,qualityDays=0,minQuality=10,closedDays=0;
 const remaining=days-shared;
 for(let i=shared?-1:0;i<remaining;i++){
  const d=addDays(date,i),weight=i<0?shared:Math.min(1,remaining-i);
  const closed=isClosed(s,d),q=!s.profile?null:closed?0:monthlyQuality(s.profile,d.getUTCMonth()+1);
  if(closed){closedDays+=weight;cost+=100*weight;}
  else if(q!==null)cost+=((10-q)/3)**2*weight;
  if(q!==null){qualitySum+=q*weight;qualityDays+=weight;minQuality=Math.min(minQuality,q);}
  if(objective==='quiet'&&s.profile&&!s.profile.quiet.includes(d.getUTCMonth()+1))cost+=3*weight;
 }
 return {cost:cost*personalPriority(s),qualitySum,qualityDays,minQuality:qualityDays?minQuality:null,quality:qualityDays?qualitySum/qualityDays:null,closedDays};
}
const seasonalCost=(s,date,days,objective)=>staySeason(s,date,days,objective).cost;
const shortRoadVisit=site=>site.type==='site'&&site.days<=.5&&!site.access?.transferDays&&!siteVisitConcern(site);
export function schedule(order,settings,startDate=settings.startDate){
 validateArrivalWindows(settings.arrivalWindows);
 for(const stop of order)if(stop.type==='site'&&!validVisitDays(stop,stop.days))throw Error(durationHelp(stop));
 const restPlan=requireRestBudget(settings,order.flatMap(s=>s.excursion?s.excursion.parks.map(p=>p.id):[s.id]));
 if(settings.dayBudget!==undefined&&(settings.explorationHours??8)>settings.dayBudget)throw new RangeError('Full exploration-day hours exceed the daily activity budget. Increase the budget or reduce exploration-day hours.');
 let now=dateOf(startDate),current=settings.start,miles=0,hours=0,travelDays=0,parkDays=0,transferDays=0,waitDays=0,longDays=0,penalty=0;
 const legs=[],visits=[],warnings=[],excursions=[],restBlocks=[],mixedDates=new Set();let qualitySum=0,qualityDays=0,flightHours=0,remoteDays=0,sharedParkDays=0,appointmentConflicts=0,appointmentLateDays=0,appointmentWaitDays=0,windowConflicts=0,windowLateDays=0,windowWaitDays=0;
 const explorationHours=settings.explorationHours??8,campHours=(settings.setupHours??.75)+(settings.teardownHours??.75),budget=settings.dayBudget??10,breakFactor=1+(settings.breakPercent||0)/100;
 const paceCap=settings.pace==='relaxed'?settings.comfort:settings.pace==='efficient'?settings.maxDrive:settings.stretch;
 const driveCap=Math.min(paceCap,settings.maxDrive);
 // A road leg can start after the preceding park's final morning exploration.
 // Its first day has a smaller driving capacity; subsequent days remain explicit.
 const roadLeg=(destination,to)=>{
  const t=travel(current,destination,settings),previous=visits.at(-1);
  let depart=now,morning=0,firstHours=0;
  let continuedFrom=null;
  // One continuation between two short sites. Charge camp once and require
  // the complete second drive and visit to fit on the already occupied date.
  if(t.hours&&settings.sharedDays&&previous&&previous.sharedDays===current.days&&!previous.calendarDays&&!previous.restAfterDays&&shortRoadVisit(current)&&shortRoadVisit(destination)){
   const priorLeg=legs.at(-1),prior=priorLeg.dailyActivities.at(-1),date=addDays(now,-1);
   if(prior&&!priorLeg.sharedStart&&!prior.departureExplorationHours&&prior.date===iso(date)&&!isClosed(destination,date)&&
      prior.driveHours+t.hours<=driveCap&&prior.totalHours+t.hours*breakFactor+destination.days*explorationHours<=budget){
    depart=date;firstHours=t.hours;continuedFrom=prior;
   }
  }
  if(t.hours&&settings.sharedDays&&sharesExploration(current)&&!current.access?.transferDays&&!previous?.wait&&!previous?.restAfterDays&&previous?.calendarDays>0){
   const remaining=previous.days-previous.sharedDays,lastWeight=remaining%1||1;
   const capacity=Math.min(driveCap,(budget-campHours-lastWeight*explorationHours)/breakFactor);
   if(capacity>1e-9){
    morning=lastWeight*explorationHours;firstHours=Math.min(t.hours,capacity);depart=addDays(now,-1);
    previous.departureSharedDays=lastWeight;previous.departureDriveDate=iso(depart);
    previous.calendarDays--;previous.stayEnd=iso(depart);previous.unusedDays=0;
    sharedParkDays+=lastWeight;mixedDates.add(iso(depart));
   }
  }
  const remainingHours=Math.max(0,t.hours-firstHours),followingDays=driveDays(remainingHours,settings);
  const dailyHours=[...(firstHours?[firstHours]:[]),...Array.from({length:followingDays},()=>remainingHours/followingDays)];
  const dailyActivities=dailyHours.map((driveHours,i)=>{
   const camp=i===0&&continuedFrom?0:campHours,explore=i===0?morning:0;
   return {date:iso(addDays(depart,i)),driveHours,breakHours:driveHours*(breakFactor-1),campHours:camp,departureExplorationHours:explore,arrivalExplorationHours:0,totalHours:driveHours*breakFactor+camp+explore};
  });
  const leg={from:current.id||'start',to,...t,days:dailyHours.length,dailyHours:dailyHours.length?t.hours/dailyHours.length:0,depart:iso(depart),dailyActivities};
  if(continuedFrom){
   leg.sharedStart=true;
   longDays+=Number(continuedFrom.driveHours<=settings.comfort&&continuedFrom.driveHours+t.hours>settings.comfort);
  }else longDays+=dailyHours.filter(h=>h>settings.comfort).length;
  now=addDays(depart,leg.days);miles+=t.miles;hours+=t.hours;travelDays+=leg.days-Number(!!continuedFrom);
  return leg;
 };
 for(const stop of order){
  const leg=roadLeg(stop,stop.id),lastActivity=leg.dailyActivities.at(-1);
  if(stop.excursion){
   const block=evaluateExcursion(stop,now,settings,{travel,driveDays,dateOf,addDays,iso,seasonQuality,isClosed,haversine});
   excursions.push({...block,id:stop.id});restBlocks.push(...block.restBlocks||[]);miles+=block.miles;hours+=block.hours;flightHours+=block.flightHours;travelDays+=block.driveDays;transferDays+=block.transferDays;waitDays+=block.serviceWait??block.wait;windowWaitDays+=block.windowWait||0;windowConflicts+=block.windowConflicts||0;windowLateDays+=block.windowLateDays||0;longDays+=block.longDays;parkDays+=block.parkDays;qualitySum+=block.qualitySum;qualityDays+=block.qualityDays;penalty+=block.penalty;remoteDays+=block.days-block.parkDays-(block.restDays||0);
   if(block.serviceWait??block.wait)warnings.push(`${stop.shortName}: ${block.serviceWait??block.wait} wait days before the draft transport/visit window fits. This is a service assumption, not a park closure.`);
   if(block.windowWait)warnings.push(`${stop.shortName}: ${block.windowWait} gateway wait days before departure to respect earliest park exploration dates.`);
   if(!(block.serviceFeasible??block.feasible))warnings.push(`${stop.shortName}: no complete stay fits the transport windows or closure rules within a year of the earliest permitted departure. All requested days are retained, but this excursion is infeasible.`);
   for(const v of block.visits)if(v.windowConflict)warnings.push(`${stop.excursion.parks.find(p=>p.id===v.id)?.shortName||v.id}: first exploration ${v.arrival} misses the requested arrival window by ${v.windowLateDays} day(s). Revise dates or constraints; the search has not proved no feasible itinerary exists.`);
   visits.push({id:stop.id,arrival:block.depart,departure:block.returnDate,days:block.parkDays,status:!(block.serviceFeasible??block.feasible)?'closed':block.minQuality<=3?'difficult':block.quality>=8?'ideal':'mixed',quality:block.quality,minQuality:block.minQuality,wait:block.wait,windowConflict:!!block.windowConflicts,transferDays:block.days-block.parkDays-(block.restDays||0),restAfterDays:block.restDays||0,excursion:true});
   now=addDays(now,block.days+block.wait);current=stop;legs.push(leg);continue;
  }
  const transfer=stop.access?.transferDays||0;
  // Reserve outbound/inbound transfer days separately from requested full park days.
  now=addDays(now,Math.ceil(transfer/2));transferDays+=transfer;
  const days=stop.days,earliest=now;
  let appointmentWait=0,lateDays=0;
  if(stop.type==='custom'&&stop.fixedDate){const delta=(dateOf(stop.fixedDate)-now)/DAY;if(delta>0){appointmentWait=delta;appointmentWaitDays+=delta;now=addDays(now,delta);}else if(delta<0){lateDays=Math.ceil(-delta);appointmentConflicts++;appointmentLateDays+=lateDays;warnings.push(`${stop.shortName||stop.name}: missed fixed first full day ${stop.fixedDate} by ${lateDays} day(s). This route is not feasible for that appointment.`);}}
  const dateWindow=stop.type==='park'?arrivalWindow(settings,stop.id):null,windowWaitStart=iso(now),windowWait=dateWindow?.earliest?Math.max(0,civilDays(dateWindow.earliest,iso(now))):0;
  if(windowWait){now=addDays(now,windowWait);windowWaitDays+=windowWait;}
  const closureWaitStart=iso(now);
  const candidateCredit=leg.sharedStart?days:sharesExploration(stop)&&!transfer&&!windowWait&&(!dateWindow?.earliest||iso(addDays(now,-1))>=dateWindow.earliest)&&!isClosed(stop,addDays(now,-1))?Math.min(days,lastActivity?arrivalCredit({hours:lastActivity.driveHours,otherActivityHours:lastActivity.departureExplorationHours},1,settings):0):0;
  let wait=0;
  while(stop.closure&&wait<370){
   const stayDays=Math.ceil(days-(wait?0:candidateCredit));
   let closed=false;
   for(let i=0;i<stayDays&&!closed;i++)closed=isClosed(stop,addDays(now,i));
   if(!closed)break;
   now=addDays(now,1);wait++;
  }
  if(wait>=370)warnings.push(`${stop.shortName}: requested stay does not fit an available annual opening window.`);
  if(wait){waitDays+=wait;warnings.push(`${stop.shortName}: ${wait} flex/wait days added before the published or user-entered closure window allows this stay.`);}
  // The next road leg may use the final exploration morning's remaining budget.
  const credited=wait?0:candidateCredit;
  const calendarDays=Math.ceil(days-credited),unusedDays=calendarDays-(days-credited);
  sharedParkDays+=credited;
  if(credited){mixedDates.add(lastActivity.date);lastActivity.arrivalExplorationHours=credited*explorationHours;lastActivity.totalHours+=credited*explorationHours;}
  // The final travel date also contains this destination's credited exploration.
  const arrival=iso(addDays(now,credited?-1:0)),departure=iso(addDays(now,calendarDays));
  const windowStatus=checkArrivalWindow(dateWindow,arrival);
  if(windowStatus.windowConflict){windowConflicts++;windowLateDays+=windowStatus.windowLateDays;warnings.push(`${stop.shortName}: first exploration ${arrival} misses the requested arrival window by ${windowStatus.windowLateDays} day(s). All requested exploration is retained. Revise dates or constraints; the search has not proved no feasible itinerary exists.`);}
  const quality=staySeason(stop,now,days,settings.objective,credited);
  const status=quality.closedDays?'closed':quality.quality===null?'unknown':quality.minQuality<=3?'difficult':quality.quality>=8?'ideal':'mixed';
  penalty+=quality.cost;qualitySum+=quality.qualitySum;qualityDays+=quality.qualityDays;
  visits.push({id:stop.id,arrival,stayStart:iso(now),stayEnd:departure,departure,days,calendarDays,unusedDays,sharedDays:credited,departureSharedDays:0,fixedDate:stop.fixedDate||null,appointmentWait,lateDays,dateWindow,...windowStatus,windowWait,windowWaitStart,windowWaitEnd:closureWaitStart,closureWaitStart,status,priority:personalPriority(stop),quality:quality.quality,minQuality:quality.minQuality,wait,earliest:iso(earliest),transferDays:transfer,quiet:!!stop.profile?.quiet.includes(now.getUTCMonth()+1)});
  now=addDays(now,calendarDays+Math.floor(transfer/2));parkDays+=days;current=stop;legs.push(leg);
  const rest=restAfterDays(settings,stop.id);
  if(rest){const start=iso(now);now=addDays(now,rest);visits.at(-1).restAfterDays=rest;restBlocks.push({siteId:stop.id,start,end:iso(now),days:rest,region:'Mainland'});}
 }
 if(settings.end){
  legs.push(roadLeg(settings.end,'finish'));
 }
 const restDays=restPlan.total,placedRestDays=restBlocks.reduce((n,b)=>n+b.days,0),unplacedRestDays=restDays-placedRestDays;
 now=addDays(now,unplacedRestDays);
 const rawDays=(now-dateOf(startDate))/DAY,roundingDays=Math.ceil(rawDays)-rawDays;now=addDays(now,roundingDays);
 const totalDays=Math.ceil(rawDays),overrun=Math.max(0,totalDays-settings.duration);
 const weight=settings.objective==='shortest'?0:settings.objective==='quiet'?2.4:3;
 // Duration is a reporting target. It never changes route ranking or stays.
 const score=appointmentConflicts*1e9+appointmentLateDays*1e6+arrivalConflictCost(windowConflicts,windowLateDays)+hours+flightHours+remoteDays*2+penalty*weight+(waitDays+windowWaitDays)*10+longDays*(settings.pace==='relaxed'?5:1)+excursions.filter(e=>!(e.serviceFeasible??e.feasible)).length*1e9;
 const breakHours=legs.reduce((n,l)=>n+l.breakHours,0)+excursions.reduce((n,e)=>n+e.breakHours,0);
 const mixedDays=mixedDates.size;
 return {windowConflicts,windowLateDays,windowWaitDays,appointmentConflicts,appointmentLateDays,appointmentWaitDays,sharedParkDays,mixedDays,dedicatedTravelDays:travelDays-mixedDays,roundingDays,order:order.map(s=>s.id),startDate,endDate:iso(now),legs,visits,miles,hours,flightHours,excursions,breakHours,elapsedHours:hours+breakHours,travelDays,parkDays,transferDays,waitDays,restDays,placedRestDays,unplacedRestDays,restBlocks,totalDays,remaining:settings.duration-totalDays,overrun,longDays,seasonPenalty:penalty,quality:qualityDays?qualitySum/qualityDays:null,qualityDays,score,warnings};
}
function greedy(stops,settings,date,seasonal,seed){
 const remaining=[...stops],route=[];let current=settings.start,now=dateOf(date);
 while(remaining.length){
  let best=0,value=Infinity;
  for(let i=0;i<remaining.length;i++){
   const s=remaining[i],t=travel(current,s,settings),arrival=addDays(now,driveDays(t.hours,settings));
   const cost=t.hours+(seasonal?seasonalCost(s,arrival,s.days,settings.objective)*2+(isClosed(s,arrival)?180:0):0);
   if(cost<value){value=cost;best=i;}
  }
  if(!route.length&&seed!==undefined)best=remaining.findIndex(s=>s.id===seed);
  const next=remaining.splice(Math.max(0,best),1)[0];
  now=addDays(now,driveDays(travel(current,next,settings).hours,settings)+Math.ceil(next.days)+(next.access?.transferDays||0)+restAfterDays(settings,next.id));route.push(next);current=next;
 }
 return route;
}
export function routeMiles(order,settings){
 let total=0,prev=settings.start;for(const s of order){total+=travel(prev,s,settings).miles;prev=s;}
 if(settings.end)total+=travel(prev,settings.end,settings).miles;return total;
}
function geometrySearch(input,settings){
 let order=[...input];
 // Exhaustive best-improvement 2-opt passes; travel distances are symmetric in this draft.
 for(let pass=0;pass<25;pass++){
  let improvement=-.001,move=null;
  for(let i=0;i<order.length-1;i++)for(let j=i+1;j<order.length;j++){
   const before=i?order[i-1]:settings.start,after=j+1<order.length?order[j+1]:settings.end;
   const delta=travel(before,order[j],settings).miles-travel(before,order[i],settings).miles+(after?travel(order[i],after,settings).miles-travel(order[j],after,settings).miles:0);
   if(delta<improvement){improvement=delta;move=[i,j];}
  }
  if(!move)break;const [i,j]=move;order.splice(i,j-i+1,...order.slice(i,j+1).reverse());
 }
 return order;
}
function optimizeOneMonth(stops,settings,onProgress){
 if(!stops.length)return null;
 onProgress?.({fraction:0,phase:'Finding short driving routes'});
 const dates=[settings.startDate];
 const near=[...stops].sort((a,b)=>travel(settings.start,a,settings).miles-travel(settings.start,b,settings).miles);
 const seeds=[...new Set([0,1,2,4,8].map(n=>Math.min(n,near.length-1)))];
 const geographic=seeds.map(i=>geometrySearch(greedy(stops,settings,settings.startDate,false,near[i].id),settings));
 onProgress?.({fraction:.15,phase:'Comparing seasonal route orders'});
 geographic.sort((a,b)=>routeMiles(a,settings)-routeMiles(b,settings));
 const baselineMiles=routeMiles(geographic[0],settings);
 const detourPercent=settings.objective==='shortest'?0:(settings.seasonDetourPercent??15);
 const maxMiles=baselineMiles*(1+detourPercent/100)+.001;
 const candidates=[];
 for(const date of dates){
  const orders=[...geographic.slice(0,2),...geographic.slice(0,2).map(o=>[...o].reverse()),greedy(stops,settings,date,true)];
  const seen=new Set();
  for(const order of orders){const key=order.map(s=>s.id).join(',');if(seen.has(key))continue;seen.add(key);
   if(routeMiles(order,settings)<=maxMiles)candidates.push({order,result:schedule(order,settings,date)});
  }
 }
 candidates.sort((a,b)=>a.result.score-b.result.score);
 let winner=candidates[0].result;
 const closest=new Map(stops.map(s=>[s.id,new Set([...stops].filter(x=>x.id!==s.id).sort((a,b)=>travel(s,a,settings).miles-travel(s,b,settings).miles).slice(0,6).map(x=>x.id))]));
 // Polish the strongest date/order candidates with systematic local moves, not random swaps.
 const finalists=candidates.slice(0,4);let candidateIndex=0;
 for(const candidate of finalists){
  let order=[...candidate.order],best=candidate.result;
  for(let pass=0;pass<4;pass++){
   onProgress?.({fraction:.25+.7*(candidateIndex+pass/4)/finalists.length,phase:`Improving route ${candidateIndex+1} of ${finalists.length} · pass ${pass+1}`});
   let improvedOrder=null,improved=best;
   const consider=proposed=>{if(routeMiles(proposed,settings)>maxMiles)return;const r=schedule(proposed,settings,best.startDate);if(r.score<improved.score-.00001){improved=r;improvedOrder=proposed;}};
   for(let i=0;i<order.length;i++)for(let j=0;j<order.length;j++){
    if(i===j)continue;
    if(order.length>12&&Math.abs(i-j)>2&&!closest.get(order[i].id).has(order[j].id))continue;
    const relocated=[...order],item=relocated.splice(i,1)[0];relocated.splice(j,0,item);consider(relocated);
    if(i<j){const reversed=[...order];reversed.splice(i,j-i+1,...order.slice(i,j+1).reverse());consider(reversed);}
   }
   if(!improvedOrder)break;best=improved;order=improvedOrder;
  }
  if(best.score<winner.score)winner=best;
  candidateIndex++;
 }
 onProgress?.({fraction:1,phase:'Route search complete'});
 return {...winner,baselineMiles,extraMiles:Math.max(0,winner.miles-baselineMiles),detourPercent,maxMiles};
}
export function optimize(stops,settings,onProgress){
 if(!stops.length)return null;
 if(!settings.autoMonth)return optimizeOneMonth(stops,settings,p=>onProgress?.({...p,completed:0,total:1,startDate:settings.startDate}));
 const monthResults=[];
 for(let month=1;month<=12;month++){
  const startDate=`${settings.startDate.slice(0,4)}-${String(month).padStart(2,'0')}-01`;
  monthResults.push(optimizeOneMonth(stops,{...settings,autoMonth:false,startDate},p=>onProgress?.({...p,completed:month-1,total:12,startDate})));
 }
 const best=[...monthResults].sort((a,b)=>a.score-b.score)[0];
 onProgress?.({completed:12,total:12,fraction:1,phase:'Departure months compared',startDate:best.startDate});
 return {...best,monthResults,searchYear:settings.startDate.slice(0,4)};
}
export function detours(candidates,order,settings,{limit=8}={}){
 if(!order.length)return [];
 const points=[settings.start,...order,...(settings.end?[settings.end]:[])];
 return candidates.map(s=>{
  let best={extraHours:Infinity,extraMiles:0,after:0};
  for(let i=0;i<points.length-(settings.end?1:0);i++){
   const a=travel(points[i],s,settings),b=points[i+1]?travel(s,points[i+1],settings):{hours:0,miles:0},direct=points[i+1]?travel(points[i],points[i+1],settings):{hours:0,miles:0};
   const extraHours=Math.max(0,a.hours+b.hours-direct.hours);
   if(extraHours<best.extraHours)best={extraHours,extraMiles:Math.max(0,a.miles+b.miles-direct.miles),after:i};
  }
  return {id:s.id,...best};
 }).filter(s=>s.extraHours<=settings.detourHours).sort((a,b)=>a.extraHours-b.extraHours).slice(0,limit);
}

