import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createPlanValidator} from '../plan-validate.mjs';
import {importPlanFile} from '../plan-import.mjs';
import {DEFAULT_SETTINGS} from '../plan-defaults.mjs';
import {PLAN_KEY,openPlanStorage} from '../plan-storage.mjs';
import {SCENARIO_KEY,createSnapshot,openScenarioStore,restoreScenarioInputs,resultVersionMatches} from '../scenarios.mjs';
import {currentInventory} from '../current-inventory.mjs';
import {REMOTE_PARKS} from '../remote-parks.mjs';
import {withPriorityDefault} from '../personal-priority.mjs';

// Synthetic inputs in older formats exercise the same validator as the app.
const read=name=>fs.readFileSync(new URL('./fixtures/backups/'+name,import.meta.url),'utf8');
const baseSites=[...currentInventory(JSON.parse(fs.readFileSync(new URL('../data/sites.json',import.meta.url))).sites),...REMOTE_PARKS].map(withPriorityDefault);
const validate=createPlanValidator(baseSites);
const file=text=>({size:Buffer.byteLength(text),text:async()=>text});
function memoryStorage(entries=[]){
 const values=new Map(entries);
 return {getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
}
async function restore(name){
 const storage=openPlanStorage(memoryStorage());
 const plan=await importPlanFile(file(read(name)),{validate,storage});
 assert.deepEqual(JSON.parse(storage.getItem(PLAN_KEY)),plan);
 assert.deepEqual(validate(structuredClone(plan)),plan,'a restored plan validates again unchanged');
 assert.equal(plan.preferencesRevision,3);
 for(const key of ['days','priorities','rules','preparation','outings','outingFallbacks','calibration'])assert.equal(typeof plan[key],'object',key);
 return plan;
}

test('a first-prototype backup restores with the legacy defaults upgraded',async()=>{
 const plan=await restore('plan-prototype-rev0.json');
 assert.deepEqual(plan.selected,['romo','arch','yell']);
 assert.equal(plan.settings.endMode,'return');assert.equal(plan.settings.stayMode,'park');
 assert.equal(plan.settings.averageMph,DEFAULT_SETTINGS.averageMph);assert.equal(plan.settings.distanceFactor,DEFAULT_SETTINGS.distanceFactor);assert.equal(plan.settings.breakPercent,10);
 assert.equal(plan.settings.start.name,'Denver');assert.equal(plan.settings.end.name,'Denver');
 assert.equal(plan.settings.alaskaMode,DEFAULT_SETTINGS.alaskaMode);
 assert.deepEqual(plan.calibration['deva-drto'],{miles:2785,hours:43,include:true});
 assert.deepEqual(plan.preparation,{});assert.deepEqual(plan.outings,{});assert.deepEqual(plan.outingFallbacks,{});
});

test('a revision-2 backup from before signature outings keeps its personal edits',async()=>{
 const plan=await restore('plan-rev2-before-outings.json');
 assert.deepEqual(plan.selected,['romo','grsa','custom-grandma']);
 assert.equal(plan.custom[0].name,"Grandma's house");assert.equal(plan.custom[0].fixedDate,'2040-06-10');
 assert.deepEqual(plan.priorities,{romo:5});
 assert.deepEqual(plan.rules.grsa.quiet,[10]);assert.equal(plan.rules.grsa.scores.length,12);
 assert.equal(plan.preparation['park:romo:timed-entry'].status,'booked');
 assert.equal(plan.settings.endMode,'custom');assert.equal(plan.settings.end.name,'Omaha');assert.equal(plan.settings.stayMode,'highlights');
 assert.equal(plan.settings.averageMph,DEFAULT_SETTINGS.averageMph);assert.equal(plan.settings.pace,'relaxed');
 assert.deepEqual(plan.calibration['blca-arch'],{miles:174,hours:3.5,include:true});
 assert.deepEqual(plan.calibration['arch-cany'],{miles:29,hours:0.75,include:false});
 assert.deepEqual(plan.outings,{});assert.deepEqual(plan.outingFallbacks,{});
});

for(const {name,pick,selected} of [
 {name:'Spring loop',pick:store=>store.items[0],selected:['arch','cany']},
 {name:'Previous active trip',pick:store=>store.recovery,selected:['yell']},
]){
 test(`restores "${name}" from a schema-1 saved-alternatives library`,()=>{
  const raw=read('saved-alternatives-schema1.json');
  const current=validate(JSON.parse(read('plan-prototype-rev0.json')));
  const disk=memoryStorage([[SCENARIO_KEY,raw],[PLAN_KEY,JSON.stringify(current)]]);
  const planStorage=openPlanStorage(disk);
  const scenarioStore=openScenarioStore(disk,validate);
  assert.equal(scenarioStore.error,null);
  assert.equal(disk.getItem(SCENARIO_KEY),raw,'opening the library leaves its stored copy intact');

  const snapshot=pick(scenarioStore);
  assert.equal(snapshot.name,name);
  assert.equal(snapshot.versions.migrated,true);
  const archived=JSON.parse(raw).items[0];
  assert.deepEqual(scenarioStore.items[0].result,archived.result);
  assert.equal(resultVersionMatches(scenarioStore.items[0],archived.versions),false);

  const activeSnapshot=()=>createSnapshot({
   id:'active-recovery',name:'Previous active trip',state:current,sites:baseSites,
   versions:{application:'current-app',optimizer:'current-optimizer',data:'current-data'},
  });
  const restored=restoreScenarioInputs(snapshot,{validate,planStorage,scenarioStore,activeSnapshot});
  assert.deepEqual(restored,snapshot.state);
  assert.deepEqual(restored.selected,selected);
  assert.equal(restored.preferencesRevision,3);
  assert.equal(restored.settings.endMode,'return');
  const persisted=JSON.parse(disk.getItem(PLAN_KEY));
  assert.deepEqual(persisted,restored);
  assert.deepEqual(validate(persisted),restored);

  const reopened=openScenarioStore(disk,validate);
  assert.equal(reopened.error,null);
  assert.deepEqual(reopened.recovery.state,current);
  assert.deepEqual(reopened.items,scenarioStore.items);
 });
}
