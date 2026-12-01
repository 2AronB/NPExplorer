import test from 'node:test';
import assert from 'node:assert/strict';
import {PARK_HIGHLIGHTS} from '../park-highlights.mjs';
import {SIGNATURE_OUTINGS} from '../signature-outing-data.mjs';
import {chosenOuting,findOuting,parkOutings,savedOutingFallback,validateOutingChoices,validateOutingFallbacks,withOutingChoice,withOutingFallback} from '../signature-outings.mjs';
import {signatureOutingsHtml} from '../signature-outings-ui.mjs';
import {buildCalendarModel} from '../calendar.mjs';
import {buildPreparationTasks,preparationTaskLabel} from '../preparation.mjs';
import {createSnapshot,inputDifferences} from '../scenarios.mjs';
import {exportTables,xlsxBytes} from '../trip-export.mjs';
import {loadExcelJS,runtimeParks} from '../scripts/sample-itineraries.mjs';
import {DEFAULT_SETTINGS} from '../plan-defaults.mjs';
import {schedule} from '../optimizer.mjs';
import {importPlanFile} from '../plan-import.mjs';

const park=runtimeParks.find(site=>site.id==='grca');
const site={...park,days:3};
const state=()=>({
 version:1,selected:[site.id],days:{[site.id]:site.days},settings:{...DEFAULT_SETTINGS,restDays:0,startDate:'2040-06-01'},
 preparation:{},outings:{},
});

test('every researched national park has distinct and source-linked outing choices',()=>{
 assert.deepEqual(Object.keys(SIGNATURE_OUTINGS).sort(),Object.keys(PARK_HIGHLIGHTS).sort());
 assert.deepEqual(Object.keys(SIGNATURE_OUTINGS).sort(),runtimeParks.map(p=>p.id).sort());
 for(const [parkId,outings] of Object.entries(SIGNATURE_OUTINGS)){
  assert.ok(outings.length>=2&&outings.length<=4,parkId);
  assert.equal(new Set(outings.map(o=>o.id)).size,outings.length,parkId);
  assert.equal(new Set(outings.map(o=>o.title)).size,outings.length,parkId);
  for(const outing of outings){
   assert.match(outing.id,/^[a-z0-9][a-z0-9-]{0,63}$/);
   assert.ok(Number.isInteger(outing.days)&&outing.days>=1&&outing.days<=365);
   assert.ok(outing.title&&outing.plan&&outing.start&&outing.check);
   assert.equal(new URL(outing.url).origin,'https://www.nps.gov');
  }
 }
 assert.deepEqual(parkOutings('__proto__'),[]);
 assert.match(findOuting('grca','north-rim').check,/separate drive/);
 assert.match(findOuting('arch','delicate-arch').start,/Wolfe Ranch/);
});

test('Plan B persists in backups, swaps only on explicit use, and preserves the planned stay',()=>{
 const initial=withOutingChoice(state(),'grca','south-rim-two-days');
 const saved=withOutingFallback(initial,'grca','north-rim','save');
 assert.deepEqual(validateOutingFallbacks(JSON.parse(JSON.stringify(saved)).outingFallbacks),{grca:{primaryId:'south-rim-two-days',fallbackId:'north-rim'}});
 assert.equal(saved.outings.grca,'south-rim-two-days');
 assert.equal(saved.days.grca,3);
 const switched=withOutingFallback(saved,'grca','north-rim','use');
 assert.equal(switched.outings.grca,'north-rim');
 assert.equal(switched.outingFallbacks.grca.fallbackId,'south-rim-two-days');
 assert.equal(switched.days,saved.days);
 assert.equal(withOutingFallback(switched,'grca',null,'clear').outingFallbacks.grca,undefined);
 assert.equal(saved.outings.grca,'south-rim-two-days');
 const changed=withOutingChoice(saved,'grca','south-rim');
 assert.equal(savedOutingFallback(changed,site).needsReview,true);
 assert.throws(()=>withOutingFallback(changed,'grca','north-rim','use'),/Review/);
 assert.equal(savedOutingFallback(withOutingFallback(changed,'grca','north-rim','save'),site).needsReview,false);
 assert.throws(()=>withOutingFallback(saved,'grca','south-rim-two-days','save'),/different outing/);
 assert.throws(()=>validateOutingFallbacks({grca:{primaryId:'south-rim',fallbackId:'south-rim'}}),/different outing/);
 assert.deepEqual(validateOutingFallbacks(),{});
});

test('Plan B detail shows an access change before applying and supports a retired fallback',()=>{
 const first=withOutingChoice(state(),'grca','south-rim');
 const saved=withOutingFallback(first,'grca','north-rim','save');
 const html=signatureOutingsHtml('grca','south-rim',3,savedOutingFallback(saved,site));
 assert.match(html,/data-use-fallback="north-rim"/);
 assert.match(html,/Different starting point/);
 const stale=withOutingChoice(saved,'grca','south-rim-two-days');
 assert.doesNotMatch(signatureOutingsHtml('grca','south-rim-two-days',3,savedOutingFallback(stale,site)),/data-use-fallback/);
 const retired={...first,outingFallbacks:{grca:{primaryId:'south-rim',fallbackId:'retired-id'}}};
 assert.match(signatureOutingsHtml('grca','south-rim',3,savedOutingFallback(retired,site)),/Saved outing unavailable/);
 assert.deepEqual(validateOutingFallbacks(retired.outingFallbacks),retired.outingFallbacks);
});

test('backup choices survive a round trip and remain independent from explicit stay edits',async()=>{
 const initial=state(),saved=withOutingChoice(initial,'grca','south-rim-two-days');
 assert.equal(initial.outings.grca,undefined);
 assert.equal(saved.days.grca,3);
 const backup=JSON.stringify(saved),disk=new Map();
 const restored=await importPlanFile({size:backup.length,text:async()=>backup},{
  validate:raw=>({...raw,outings:validateOutingChoices(raw.outings)}),
  storage:{setItem:(key,value)=>disk.set(key,value)},
 });
 assert.deepEqual(restored.outings,{grca:'south-rim-two-days'});
 assert.deepEqual(JSON.parse(disk.get('long-way-plan-v1')),saved);
 const resized=withOutingChoice(saved,'grca','south-rim-two-days',{applyDays:true});
 assert.equal(resized.days.grca,2);
 assert.equal(withOutingChoice(resized,'grca',null).days.grca,2);
 assert.deepEqual(validateOutingChoices(),{});
 assert.deepEqual(validateOutingChoices({grca:'retired-choice'}),{grca:'retired-choice'});
 assert.throws(()=>validateOutingChoices({chcu:'one'}),/Invalid/);
 assert.throws(()=>validateOutingChoices({grca:'<script>'}),/Invalid/);
 assert.throws(()=>withOutingChoice(initial,'grca','south-rim-two-days',{applyDays:true}),/Save this outing/);
 assert.throws(()=>withOutingChoice(saved,'grca','delicate-arch'),/unavailable/);
});

test('the outing section offers an explicit edit and lets older backups clear a retired choice',()=>{
 const preview=signatureOutingsHtml('grca',null,3);
 assert.match(preview,/3 exploration days/);
 assert.match(preview,/South Rim highlights/);
 assert.match(preview,/north approach/);
 assert.doesNotMatch(preview,/data-apply-outing/);
 const saved=signatureOutingsHtml('grca','south-rim',3);
 assert.match(saved,/data-apply-outing="south-rim"/);
 assert.match(saved,/Set visit to 1 day/);
 assert.doesNotMatch(signatureOutingsHtml('grca','south-rim',1),/data-apply-outing/);
 assert.match(signatureOutingsHtml('grca','retired-choice',1),/no longer in the guide/);
 assert.equal(signatureOutingsHtml('chcu',null,1),'');
});

test('changing an outing keeps its preparation history separate',()=>{
 const saved=withOutingChoice(state(),'grca','north-rim'),id='park:grca:outing:north-rim';
 saved.preparation[id]={status:'booked',notes:'Test note',checkedOn:null,forDate:null};
 const tasks=buildPreparationTasks({state:saved,sites:[site]});
 assert.equal(tasks.find(t=>t.id===id).status,'booked');
 const changed=withOutingChoice(saved,'grca','south-rim');
 const nextTasks=buildPreparationTasks({state:changed,sites:[site]});
 assert.equal(nextTasks.find(t=>t.id==='park:grca:outing:south-rim').status,'unchecked');
 assert.ok(!nextTasks.some(t=>t.id===id));
 assert.equal(changed.preparation[id].notes,'Test note');
 assert.match(preparationTaskLabel(id,[site]),/North Rim/);
});

test('saved outing is preserved in the calendar, itinerary workbook, CSV notes and historical compare',async()=>{
 const saved=withOutingFallback(withOutingChoice(state(),'grca','north-rim'),'grca','desert-view-day','save'),result=schedule([site],saved.settings);
 const snapshot=createSnapshot({id:'north',name:'North Rim example',state:saved,sites:[site],result,versions:{}});
 assert.equal(chosenOuting(snapshot.state,snapshot.sites[0]).id,'north-rim');
 assert.equal(savedOutingFallback(snapshot.state,snapshot.sites[0]).outing.id,'desert-view-day');
 const changed=withOutingChoice(saved,'grca','south-rim');
 const current=createSnapshot({id:'south',name:'South Rim example',state:changed,sites:[site],result,versions:{}});
 assert.ok(inputDifferences(current,snapshot).some(row=>row.label.endsWith('signature outing')&&row.saved==='A day on the North Rim'));
 const tables=exportTables({state:snapshot.state,sites:snapshot.sites,result:snapshot.result,reportContext:{name:'North Rim example'}});
 assert.equal(tables.travelDocument.accounting.exploration,3);
 const event=tables.travelDocument.events.find(e=>e.outing);
 assert.equal(event.outing.id,'north-rim');
 assert.match(tables.itinerary.flat().join(' '),/Signature outing: A day on the North Rim/);
 assert.match(tables.itinerary.flat().join(' '),/Plan B: Desert View overlooks/);
 assert.ok(!buildPreparationTasks({state:saved,sites:[site],result}).some(t=>t.id==='park:grca:outing:desert-view-day'));
 assert.ok(buildCalendarModel({state:saved,sites:[site],result}).days.some(day=>day.events.some(e=>e.outing?.id==='north-rim')));
 const ExcelJS=await loadExcelJS(),book=new ExcelJS.Workbook();
 await book.xlsx.load(await xlsxBytes(tables,ExcelJS));
 assert.match(JSON.stringify(book.getWorksheet('Park guide').model),/Saved outing: A day on the North Rim/);
 assert.match(JSON.stringify(book.getWorksheet('Park guide').model),/Plan B: Desert View overlooks/);
});
