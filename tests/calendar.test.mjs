import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildCalendarModel,calendarNavigationDate,nextAccessWarningDate,nextWaitingPeriodDate} from '../calendar.mjs';
import {schedule,dateOf,iso,addDays} from '../optimizer.mjs';
import {optimizeTrip} from '../trip-optimizer.mjs';
import {allocationLedger,exportTables} from '../trip-export.mjs';
import {DEFAULT_SETTINGS} from '../plan-defaults.mjs';
import {REMOTE_PARKS,MAINLAND_AIRPORTS} from '../remote-parks.mjs';
const sites=JSON.parse(fs.readFileSync(new URL('../data/sites.json',import.meta.url))).sites;
const settings={...DEFAULT_SETTINGS,autoMonth:false,sharedDays:true,startDate:'2040-02-26',restDays:3,start:{id:'start',name:'Home',lat:38.8,lng:-104.8},end:{id:'finish',name:'Home',lat:38.8,lng:-104.8}};
function model(stops,result,input=settings){return buildCalendarModel({state:{selected:stops.map(s=>s.id),settings:input},sites:[...sites,...REMOTE_PARKS,...stops],result});}
function ledger(stops,result,input=settings){
 const {events}=exportTables({state:{selected:stops.map(s=>s.id),settings:input},sites:stops,result}).travelDocument;
 return allocationLedger(result,events);
}
function ledgerCoverage(stops,result,input=settings){
 const {byDate,visits}=ledger(stops,result,input),dates=[...byDate.values()];
 assert.equal(dates.length,result.totalDays);
 assert.ok(dates.every(day=>day.allocations.length===1),'Each date has one calendar owner');
 assert.equal(dates.flatMap(day=>day.exploration).reduce((n,sample)=>n+sample.weight,0),result.parkDays);
 assert.deepEqual(new Set(visits.map(visit=>visit.siteId)),new Set(stops.map(stop=>stop.id)));
 assert.ok(visits.every(visit=>visit.issues.length===0));
 const roads=dates.flatMap(day=>day.roadActivities.map(({activity})=>activity));
 assert.ok(Math.abs(roads.reduce((n,road)=>n+road.driveHours,0)-result.legs.reduce((n,leg)=>n+leg.hours,0))<1e-6);
}
function coverage(m,r){
 assert.equal(m.days.length,r.totalDays);assert.equal(Object.values(m.counts).reduce((a,b)=>a+b,0),r.totalDays);
 assert.equal(m.days[0].date,r.startDate);assert.equal(m.days.at(-1).date,iso(addDays(dateOf(r.endDate),-1)));
 assert.ok(m.days.every(d=>d.events.length>0),'Every allocated date has an event');
 assert.equal(m.counts.unassigned||0,0);
}
test('calendar starts empty without inventing a route',()=>assert.equal(buildCalendarModel({result:null}),null));
test('calendar covers leap day, home drive and rest without double-counting mixed exploration',()=>{
 const stops=['arch','cany','blca'].map(id=>sites.find(s=>s.id===id)),r=schedule(stops,settings),m=model(stops,r);
 coverage(m,r);assert.ok(m.byDate.has('2040-02-29'));assert.equal(m.counts.mixed,r.mixedDays);assert.equal(m.counts.rest,3);
 ledgerCoverage(stops,r);
 assert.ok(m.days.some(d=>d.events.some(e=>e.event==='Return / finish drive')));
 assert.ok(m.days.some(d=>d.kind==='mixed'&&d.events.some(e=>e.shared)));
 for(const v of r.visits){
  if(v.sharedDays)assert.ok(m.byDate.get(v.arrival).events.some(e=>e.siteId===v.id&&e.shared&&e.parkDays===v.sharedDays));
  if(v.departureSharedDays)assert.ok(m.byDate.get(v.departureDriveDate).events.some(e=>e.siteId===v.id&&e.shared&&e.parkDays===v.departureSharedDays));
 }
});
test('fixed-date waiting and personal days stay visible and an overrun keeps all dates',()=>{
 const stop={id:'family',name:'Family',shortName:'Family',type:'custom',lat:38.8,lng:-104.8,days:2,fixedDate:'2040-03-05'},input={...settings,duration:2},r=schedule([stop],input),m=model([stop],r,input);
 coverage(m,r);assert.ok(r.remaining<0);assert.ok(m.counts.wait>0);assert.equal(m.counts.personal,2);
 ledgerCoverage([stop],r,input);
 assert.equal(m.byDate.get('2040-03-05').kind,'personal');assert.equal(m.byDate.get('2040-03-05').events[0].fixedDate,'2040-03-05');
});
test('remote calendar includes individual parks, flights, buffers and restrictive access waiting',()=>{
 const airport=MAINLAND_AIRPORTS.find(a=>a.code==='LAX'),stops=REMOTE_PARKS.filter(s=>['dena','hale','havo','npsa'].includes(s.id));
 const input={...settings,startDate:'2040-01-01',airportCodes:['LAX'],alaskaMode:'fly',start:{...airport,id:'start'},end:{...airport,id:'finish'}},r=optimizeTrip(stops,input),m=model(stops,r,input);
 coverage(m,r);assert.ok(m.counts.transfer>0);assert.ok(m.counts.buffer>0);assert.ok(m.counts.wait>0);
 ledgerCoverage(stops,r,input);
 assert.deepEqual(new Set(m.days.flatMap(d=>d.events.filter(e=>e.kind==='park').map(e=>e.siteId))),new Set(stops.map(s=>s.id)));
 assert.ok(m.months.length>1);
});
test('a fully shared stay still has a visible park activity',()=>{
 const first={...sites.find(s=>s.id==='arch'),days:1},second={...sites.find(s=>s.id==='cany'),lat:first.lat,lng:first.lng,days:1},input={...settings,start:first,end:null,restDays:0},r=schedule([first,second],input),m=model([first,second],r,input);
 coverage(m,r);for(const s of [first,second])assert.ok(m.days.some(d=>d.events.some(e=>e.siteId===s.id)));
});


test('keyboard calendar navigation crosses leap months and clamps trip boundaries',()=>{
 const days=[];for(let d='2040-01-28';d<'2040-04-04';d=iso(addDays(dateOf(d),1)))days.push({date:d,accessWarnings:[]});
 const m={days,byDate:new Map(days.map(d=>[d.date,d]))};
 assert.equal(calendarNavigationDate(m,'2040-01-31','PageDown'),'2040-02-29');
 assert.equal(calendarNavigationDate(m,'2040-03-31','PageUp'),'2040-02-29');
 assert.equal(calendarNavigationDate(m,'2040-02-29','ArrowRight'),'2040-03-01');
 assert.equal(calendarNavigationDate(m,'2040-03-01','ArrowUp'),'2040-02-23');
 assert.equal(calendarNavigationDate(m,'2040-01-28','ArrowLeft'),'2040-01-28');
 assert.equal(calendarNavigationDate(m,'2040-04-03','End'),'2040-04-03');
 assert.equal(calendarNavigationDate(m,'2040-02-29','Home'),'2040-02-26');
 assert.equal(calendarNavigationDate(m,'2040-02-29','End'),'2040-03-03');
 assert.equal(calendarNavigationDate(m,'2040-02-29','Tab'),null);
});
test('access concern navigation skips repeated warning days and wraps to the first concern',()=>{
 const a={siteId:'romo',kind:'major',message:'Winter'},b={siteId:'yose',kind:'partial',message:'High country'};
 const days=[[],[a],[a],[],[b],[b],[]].map((warnings,i)=>({date:'2040-01-0'+(i+1),accessWarnings:warnings})),m={days};
 assert.equal(nextAccessWarningDate(m,'2040-01-01'),'2040-01-02');
 assert.equal(nextAccessWarningDate(m,'2040-01-02'),'2040-01-05');
 assert.equal(nextAccessWarningDate(m,'2040-01-06'),'2040-01-02');
 assert.equal(nextAccessWarningDate({days:[days[0]]},'2040-01-01'),null);
});

test('waiting navigation keeps adjacent arrival and closure waits distinct and wraps between periods',()=>{
 const stop={...sites.find(s=>s.id==='arch'),days:2,closure:{start:'06-01',end:'06-03'}},input={...settings,startDate:'2040-06-01',sharedDays:false,start:stop,end:null,arrivalWindows:{arch:{earliest:'2040-06-02',latest:null}}},r=schedule([stop],input),m=model([stop],r,input);
 coverage(m,r);assert.equal(nextWaitingPeriodDate(m,'2040-05-31'),'2040-06-01');assert.equal(nextWaitingPeriodDate(m,'2040-06-01'),'2040-06-02');assert.equal(nextWaitingPeriodDate(m,'2040-06-03'),'2040-06-01');
 ledgerCoverage([stop],r,input);
 assert.equal(m.byDate.get('2040-06-01').events.find(e=>e.kind==='wait').event,'Arrival-window wait');assert.equal(m.byDate.get('2040-06-02').events.find(e=>e.kind==='wait').event,'Closure wait');
 assert.equal(nextWaitingPeriodDate({days:m.days.filter(d=>d.kind!=='wait')},'2040-06-04'),null);assert.equal(nextWaitingPeriodDate(null,'2040-06-04'),null);
});
