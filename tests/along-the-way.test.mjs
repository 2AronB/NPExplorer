import test from 'node:test';
import assert from 'node:assert/strict';
import {validVisitDays} from '../visit-durations.mjs';
import {alongCandidates,previewAlong,displayedOrder} from '../along-the-way.mjs';
import {schedule,detours,travel} from '../optimizer.mjs';
import {optimizeTrip} from '../trip-optimizer.mjs';
import {DEFAULT_SETTINGS,upgradePlanPreferences} from '../plan-defaults.mjs';
import {buildCalendarModel} from '../calendar.mjs';
import {allocationLedger,exportTables,xlsxBytes} from '../trip-export.mjs';
import {explorationVisits} from '../access-review.mjs';
import {createSnapshot,inputDifferences} from '../scenarios.mjs';
import {runtimeParks,loadExcelJS} from '../scripts/sample-itineraries.mjs';
const profile={scores:Array(12).fill(8),quiet:[]};
const stop=(id,type='site',days=.25,lng=-104.8)=>({id,type,days,name:id,shortName:id,designation:'National Monument',state:'CO',lat:38.8,lng,profile,priority:1});
const settings={...DEFAULT_SETTINGS,startDate:'2040-06-01',autoMonth:false,restDays:0,detourHours:12,objective:'shortest',start:{id:'start',name:'Home',lat:38.8,lng:-104.8},end:{id:'finish',name:'Home',lat:38.8,lng:-104.8}};
const state=(selected,s=settings)=>({version:1,preferencesRevision:3,selected,settings:s,days:{},priorities:{},rules:{},custom:[],calibration:{},preparation:{}});
function reconcile(sites,result,input=settings){
 const s=state(sites.map(p=>p.id),input),tables=exportTables({state:s,sites,result}),model=buildCalendarModel({state:s,sites,result});
 assert.equal(tables.travelDocument.accounting.days,result.totalDays);assert.equal(tables.travelDocument.accounting.exploration,sites.reduce((n,p)=>n+p.days,0));assert.equal(model.days.length,result.totalDays);assert.ok(model.days.every(d=>d.events.length));
 for(const v of explorationVisits(result))assert.deepEqual(v.issues,[]);
 for(const leg of result.legs)for(const day of leg.dailyActivities||[])assert.ok(day.totalHours<=input.dayBudget+1e-9);
 return {tables,model};
}
test('other NPS sites accept quarter days while park and personal stay rules remain whole',()=>{
 for(const n of [.25,.5,.75,1,2.25,365])assert.ok(validVisitDays({type:'site'},n));
 for(const n of [0,.1,.3,365.25,NaN,Infinity,'0.25'])assert.ok(!validVisitDays({type:'site'},n));
 for(const type of ['park','custom']){assert.ok(!validVisitDays({type},.25));assert.ok(validVisitDays({type},1));}
 assert.throws(()=>schedule([stop('bad','site',.3)],settings),/quarter-day/);
});
test('a quarter-day site uses two exploration hours and can share its departure with home driving',()=>{
 const sites=[stop('short')],input={...settings,end:{...settings.end,lng:-104.7}},r=schedule(sites,input),v=r.visits[0];
 assert.equal(v.days,.25);assert.equal(v.departureSharedDays,.25);assert.equal(v.calendarDays,0);assert.equal(r.parkDays,.25);assert.equal(r.totalDays,1);assert.equal(r.legs.at(-1).dailyActivities[0].departureExplorationHours,2);reconcile(sites,r,input);
});
test('arrival-day sharing retains quarter visits without inventing another exploration date',()=>{
 const sites=[stop('short','site',.25,-104.7)],r=schedule(sites,settings),v=r.visits[0];assert.equal(v.sharedDays,.25);assert.equal(v.calendarDays,0);assert.equal(v.arrival,'2040-06-01');assert.equal(r.sharedParkDays,.25);reconcile(sites,r);
 const unshared=schedule(sites,{...settings,sharedDays:false});assert.equal(unshared.visits[0].calendarDays,1);assert.equal(unshared.visits[0].unusedDays,.75);assert.equal(unshared.totalDays,r.totalDays+1);reconcile(sites,unshared,{...settings,sharedDays:false});
});
test('two short sites share road-day hours within the existing two-endpoint model',()=>{
 const sites=[stop('first','site',.75),stop('second','site',.5,-104.7)],r=schedule(sites,settings);assert.equal(r.parkDays,1.25);assert.ok(r.sharedParkDays>0);const {model}=reconcile(sites,r);assert.ok(model.days.some(d=>d.events.filter(e=>e.shared).length===2));
});
test('two arrival visits and two drives share one calendar owner, including in a reopened workbook',async()=>{
 const first=stop('first','site',.25,-104.6),second=stop('second','site',.25,-104.4),sites=[first,second];
 const r=schedule(sites,settings),{tables,model}=reconcile(sites,r);
 const {byDate}=allocationLedger(r,tables.travelDocument.events),day=byDate.get(r.startDate);
 assert.equal(r.travelDays,2);assert.equal(r.totalDays,2);assert.equal(r.mixedDays,1);
 assert.ok(r.legs[1].sharedStart);assert.equal(r.legs[1].dailyActivities[0].campHours,0);
 assert.deepEqual(r.visits.map(v=>[v.arrival,v.sharedDays]),[[r.startDate,.25],[r.startDate,.25]]);
 assert.equal(day.allocations.length,1);assert.equal(day.roadActivities.length,2);
 assert.deepEqual(day.exploration.map(sample=>sample.siteId),['first','second']);
 assert.ok(day.roadActivities.reduce((n,road)=>n+road.activity.totalHours,0)<=settings.dayBudget);
 assert.deepEqual(model.days[0].events.map(event=>[event.kind,event.siteId??event.roadToId]),[['drive','first'],['park','first'],['drive','second'],['park','second']]);
 assert.deepEqual(tables.itinerary.slice(1,5).map(row=>[row[8],row[10]]),[[r.startDate,1],[r.startDate,0],[r.startDate,0],[r.startDate,0]]);
 assert.ok(tables.itinerary[3][12]>0);assert.match(tables.itinerary[3][18],/already counted road date/);
 const ExcelJS=await loadExcelJS(),book=new ExcelJS.Workbook();await book.xlsx.load(await xlsxBytes(tables,ExcelJS));
 const sums=[0,0,0,0];book.getWorksheet('Itinerary').eachRow((row,i)=>{if(i>5)for(const [j,col] of [4,5,6,7].entries())sums[j]+=Number(row.getCell(col).value)||0;});
 assert.deepEqual(sums,[r.totalDays,r.parkDays,r.miles,r.hours]);
 const restored=JSON.parse(JSON.stringify(createSnapshot({id:'pair',name:'Roadside pair',state:state(sites.map(s=>s.id)),sites,result:r,versions:{optimizer:'short-roadside-pairs-v3'}})));
 assert.ok(restored.result.legs[1].sharedStart);
 assert.equal(exportTables({state:restored.state,sites:restored.sites,result:restored.result}).travelDocument.accounting.days,r.totalDays);
 const invalid=structuredClone(r);invalid.legs.at(-1).depart=r.startDate;
 assert.throws(()=>exportTables({state:restored.state,sites:restored.sites,result:invalid}),/calendar date ownership/);
});
test('packing fits the exact budget and respects cumulative driving, closures, rest and the two-site limit',()=>{
 const first=stop('first','site',.5,-104.15),second=stop('second','site',.5,-103.5),third=stop('third','site',.25,-103.4);
 const input={...settings,end:null,dayBudget:14,comfort:1.5},pair=[first,second],wide=schedule(pair,input);
 assert.ok(wide.legs[1].sharedStart);assert.equal(wide.longDays,1);
 const exact=wide.legs[0].dailyActivities[0].totalHours+wide.legs[1].hours*(1+input.breakPercent/100)+second.days*input.explorationHours;
 for(const [sites,s,packed] of [
  [pair,{...input,dayBudget:exact},true],
  [pair,{...input,dayBudget:exact-1e-6},false],
  [pair,{...input,stretch:1.5},false],
  [pair,{...input,sharedDays:false},false],
  [pair,{...input,restDays:1,restAfter:{first:1}},false],
  [[first,{...second,closure:{start:'06-01',end:'06-01'}}],input,false],
  [[first,{...second,familyVisit:{tags:['boat']}}],input,false],
  [[first,{...second,lng:first.lng}],input,false],
  [[...pair,third],input,true]
 ]){
  const result=schedule(sites,s);
  assert.equal(!!result.legs[1].sharedStart,packed);
  assert.equal(result.legs.filter(leg=>leg.sharedStart).length,Number(packed));
  assert.equal(result.parkDays,sites.reduce((sum,site)=>sum+site.days,0));
  reconcile(sites,result,s);
 }
 const yearEnd={...input,startDate:'2040-12-31'},seasonalSecond={...second,profile:{scores:[2,...Array(11).fill(8)],quiet:[]}};
 const optimized=optimizeTrip([first,seasonalSecond],yearEnd);
 assert.equal(optimized.visits[1].arrival,'2040-12-31');assert.equal(optimized.visits[1].quality,8);
 reconcile([first,seasonalSecond],optimized,yearEnd);
});
test('Along the Way previews the packed date and combined modeled hours',()=>{
 const first=stop('first','site',.25,-104.6),second=stop('second','site',.25,-104.4),input={...settings,end:null};
 const result=schedule([first],input),p=previewAlong({state:state(['first'],input),sites:[first,second],result,id:'second',days:.25});
 assert.equal(p.extraCalendarDays,0);
 assert.equal(p.packedDay.date,input.startDate);assert.equal(p.packedDay.otherSite,first.shortName);
 assert.ok(p.packedDay.hours>5.5&&p.packedDay.hours<=p.packedDay.budget);
});
test('site closures and placed rest preserve fractional exploration and complete allocations',()=>{
 const site={...stop('short'),closure:{start:'06-01',end:'06-02'}},input={...settings,restDays:2,restAfter:{short:1}},r=schedule([site],input);assert.equal(r.waitDays,2);assert.equal(r.visits[0].arrival,'2040-06-03');assert.equal(r.placedRestDays,1);assert.equal(r.visits[0].departureSharedDays,0);reconcile([site],r,input);
});
test('driving ceiling measures insertion into a leg, not distance from a park marker',()=>{
 const park=stop('anchor','park',2,-103.8),candidate=stop('between','site',.25,-104.3),order=[park],extra=travel(settings.start,candidate,settings).hours+travel(candidate,park,settings).hours-travel(settings.start,park,settings).hours;
 const near=detours([candidate],order,{...settings,detourHours:extra+1e-8},{limit:Infinity});assert.equal(near.length,1);assert.ok(Math.abs(near[0].extraHours-extra)<1e-8);assert.equal(detours([candidate],order,{...settings,detourHours:extra-1e-8}).length,0);
});
test('return-home insertions and open-finish appendices are both eligible',()=>{
 const order=[stop('anchor','park',1,-103.8)],candidate=stop('tail','site',.25,-103.7),list=detours([candidate],order,{...settings,end:null},{limit:Infinity});assert.equal(list[0].after,1);assert.equal(list[0].extraHours,travel(order[0],candidate,settings).hours);
 const homeOrder=[stop('anchor','park',1,-103.8),stop('last','park',1,-105.8)],r=schedule(homeOrder,settings),s=state(homeOrder.map(p=>p.id)),sites=[...homeOrder,stop('homeward','site',.25,-105.3)],match=alongCandidates({state:s,sites,result:r}).find(c=>c.id==='homeward');assert.equal(match.after,2);assert.equal(match.to.id,'finish');
});
test('discovery returns more than eight matches, keeps saved allowances and excludes selected/remote sites',()=>{
 const anchor=stop('anchor','park',2),extra=Array.from({length:20},(_,i)=>stop('s'+i)),sites=[anchor,...extra,{...stop('remote'),remote:{region:'alaska'}}],s=state(['anchor','s0']);s.days.s1=.5;const r=schedule([anchor,extra[0]],settings),list=alongCandidates({state:s,sites,result:r});assert.equal(list.length,19);assert.equal(list.find(c=>c.id==='s1').days,.5);assert.ok(!list.some(c=>c.id==='s0'||c.id==='remote'));assert.equal(alongCandidates({state:s,sites,result:null}).length,0);
});
test('preview preserves active inputs and every existing visit while showing actual ripple effects',()=>{
 const anchor=stop('anchor','park',3,-103.8),candidate=stop('extra','site',.25,-104.3),appointment={...stop('family','custom',1,-103.7),fixedDate:'2040-06-03'},sites=[anchor,candidate,appointment],s=state(['anchor','family']),r=schedule([anchor,appointment],settings),before=JSON.stringify({s,sites,r}),p=previewAlong({state:s,sites,result:r,id:'extra',days:.25});
 assert.equal(JSON.stringify({s,sites,r}),before);assert.equal(p.proposed.parkDays,r.parkDays+.25);assert.equal(p.visitHours,2);assert.equal(p.extraCalendarDays,p.proposed.totalDays-r.totalDays);assert.ok(p.proposed.legs.some(l=>l.to==='finish'));assert.equal(p.afterConflicts,p.proposed.windowConflicts+p.proposed.appointmentConflicts);assert.ok(p.afterLateDays>=p.beforeLateDays);reconcile([anchor,candidate,appointment],p.proposed);
 assert.throws(()=>previewAlong({state:s,sites,result:r,id:'anchor',days:.25}),/selected/);assert.throws(()=>previewAlong({state:s,sites,result:r,id:'extra',days:.3}),/quarter-day/);assert.throws(()=>displayedOrder({order:['missing']},sites),/Recalculate/);
});
test('regional preview preserves excursion gateways, individual visits, rest and home recovery',()=>{
 const parks=runtimeParks.filter(p=>['arch','hale','havo','npsa'].includes(p.id)).map(p=>({...p,days:1})),extra=stop('extra','site',.25),input={...settings,restDays:3,restAfter:{hale:1},airportCodes:['SEA']},s=state(parks.map(p=>p.id),input),r=optimizeTrip(parks,input),p=previewAlong({state:s,sites:[...parks,extra],result:r,id:'extra',days:.25});
 assert.equal(p.proposed.placedRestDays,1);assert.deepEqual(p.proposed.excursions.map(b=>b.airport?.code),r.excursions.map(b=>b.airport?.code));assert.equal(p.proposed.parkDays,4.25);reconcile([...parks,extra],p.proposed,input);
});
test('quarter-day values survive JSON, preferences migration, snapshots, CSV and actual workbook reads',async()=>{
 const sites=[stop('short','site',.25,-104.7)],s=state(['short']);s.days.short=.25;const r=schedule(sites,settings),{tables}=reconcile(sites,r);const restored=upgradePlanPreferences(JSON.parse(JSON.stringify(s)));assert.equal(restored.days.short,.25);
 const snap=createSnapshot({id:'quarter',name:'Quick stop',state:s,sites,result:r,versions:{app:'quarter'}}),other=structuredClone(snap);other.sites[0].days=1;assert.ok(inputDifferences(other,snap).some(d=>d.label.includes('exploration days')));assert.equal(snap.result.visits[0].days,.25);assert.ok(tables.itinerary.some(row=>row[11]===.25));
 const ExcelJS=await loadExcelJS(),book=new ExcelJS.Workbook();await book.xlsx.load(await xlsxBytes(tables,ExcelJS));let exploration=0;book.getWorksheet('Itinerary').eachRow((row,i)=>{if(i>5)exploration+=Number(row.getCell(5).value)||0});assert.equal(exploration,.25);
});

test('every departure month retains fractional site visits with coherent Pacific trips and reconciled days',()=>{
 const parks=runtimeParks.filter(p=>['arch','hale','havo','npsa'].includes(p.id)).map(p=>({...p,days:1})),sites=[...parks,stop('extra','site',.25)],input={...settings,autoMonth:true,airportCodes:['SEA'],restDays:2},r=optimizeTrip(sites,input);assert.equal(r.monthResults.length,12);
 for(const month of r.monthResults){assert.equal(month.parkDays,4.25);assert.equal(month.visits.find(v=>v.id==='extra').days,.25);reconcile(sites,month,input);}
});
