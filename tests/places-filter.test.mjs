import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {currentInventory} from '../current-inventory.mjs';
import {REMOTE_PARKS} from '../remote-parks.mjs';
import {filterPlaces,TOP_PARKS} from '../places-filter.mjs';
import {HIDDEN_GEM_PARKS,MOST_VISITED_PARKS} from '../outing-collections.mjs';
const sites=[...currentInventory(JSON.parse(fs.readFileSync(new URL('../data/sites.json',import.meta.url))).sites),...REMOTE_PARKS];
test('shortlists resolve to exactly 10 and 25 real parks, independently of priorities',()=>{
 assert.equal(new Set(TOP_PARKS).size,25);
 const ten=filterPlaces(sites,{shortlist:'top10'}),all=filterPlaces(sites,{shortlist:'top25'});
 assert.equal(ten.length,10);assert.equal(all.length,25);assert.ok(ten.every(p=>all.includes(p)));
 assert.deepEqual(filterPlaces(sites.map(s=>({...s,priority:1})),{shortlist:'top10'}).map(s=>s.id),ten.map(s=>s.id));
});
test('Lower 48 and regional filters compose with shortlist, search and selection',()=>{
 assert.equal(filterPlaces(sites,{region:'conus'}).length,52);
 assert.equal(filterPlaces(sites,{region:'remote'}).length,12);
 assert.equal(filterPlaces(sites,{region:'alaska'}).length,8);
 assert.equal(filterPlaces(sites,{region:'conus',shortlist:'top10'}).length,9);
 assert.deepEqual(filterPlaces(sites,{region:'alaska',shortlist:'top10'}).map(s=>s.id),['dena']);
 assert.deepEqual(filterPlaces(sites,{region:'conus',shortlist:'top25',query:'Yosemite'}).map(s=>s.id),['yose']);
 assert.deepEqual(filterPlaces(sites,{type:'selected',region:'conus',selected:['yell','dena']}).map(s=>s.id),['yell']);
 assert.ok(filterPlaces(sites,{type:'all',region:'conus'}).length>52);
});
test('the two outing collections are separate from editorial priorities and compose with existing filters',()=>{
 const popular=filterPlaces(sites,{shortlist:'popular'}),gems=filterPlaces(sites,{shortlist:'hidden-gems'});
 assert.deepEqual(popular.map(s=>s.id),Object.keys(MOST_VISITED_PARKS));
 assert.deepEqual(Object.values(MOST_VISITED_PARKS),Object.values(MOST_VISITED_PARKS).sort((a,b)=>b-a));
 assert.deepEqual(gems.map(s=>s.id),Object.keys(HIDDEN_GEM_PARKS));
 assert.equal(popular.length,10);
 assert.equal(gems.length,8);
 assert.ok(gems.every(s=>HIDDEN_GEM_PARKS[s.id].visits<550000&&!popular.includes(s)));
 assert.deepEqual(filterPlaces(sites,{shortlist:'hidden-gems',query:'Voyageurs',type:'selected',selected:['voya','grte']}).map(s=>s.id),['voya']);
});
