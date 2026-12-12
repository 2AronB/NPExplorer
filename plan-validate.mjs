import {DEFAULT_SETTINGS as defaults,upgradePlanPreferences} from './plan-defaults.mjs';
import {REMOTE_PARKS,MAINLAND_AIRPORTS} from './remote-parks.mjs';
import {MONTHS,dateOf,iso} from './optimizer.mjs';
import {validVisitDays} from './visit-durations.mjs';
import {validatePreparation} from './preparation.mjs';
import {validateArrivalWindows} from './arrival-windows.mjs';
import {validateRestAssignments} from './rest-days.mjs';
import {validatePriorities} from './personal-priority.mjs';
import {CALIBRATION_ROUTES,INITIAL_CALIBRATION} from './calibration.mjs';
import {monthlyQuality} from './season-quality.mjs';
import {validateOutingChoices,validateOutingFallbacks} from './signature-outings.mjs';

// Validate the saved plan, a JSON backup or a saved alternative's inputs against
// the loaded destination catalog. Older plans are upgraded rather than rejected.
export function createPlanValidator(baseSites){
 return function validate(raw){
  raw=upgradePlanPreferences(raw);
  if(!raw||raw.version!==1||!Array.isArray(raw.selected)||!Array.isArray(raw.custom))throw Error('Unrecognized plan format');
  const s={...structuredClone(defaults),...raw.settings};
  const bounded=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
  if(!['compare','drive','fly'].includes(s.alaskaMode)||!Number.isInteger(s.remoteBufferDays)||!bounded(s.remoteBufferDays,0,30)||!bounded(s.flightDayHours,8,20)||!bounded(s.remoteRoadMph,25,65))throw Error('Invalid remote travel assumptions');
  if(!Array.isArray(s.customAirports)||s.customAirports.length>30||s.customAirports.some(a=>!a||!/^[A-Z0-9]{3,5}$/.test(a.code)||!bounded(a.lat,24,50)||!bounded(a.lng,-125,-66)||typeof a.name!=='string'||a.name.length>100))throw Error('Invalid custom airport');
  const airportCodes=[...MAINLAND_AIRPORTS,...s.customAirports].map(a=>a.code);
  if(new Set(airportCodes).size!==airportCodes.length||!Array.isArray(s.airportCodes)||!s.airportCodes.length||s.airportCodes.some(c=>!airportCodes.includes(c)))throw Error('Enable at least one valid mainland airport');
  s.customAirports=s.customAirports.map(a=>({id:'airport-'+a.code,code:a.code,name:a.name,lat:a.lat,lng:a.lng}));
  if(!s.remoteWindows||typeof s.remoteWindows!=='object'||Object.entries(s.remoteWindows).some(([id,w])=>!REMOTE_PARKS.some(p=>p.id===id)||(w!==null&&(!validMD(w.start)||!validMD(w.end)))))throw Error('Transport windows need valid MM-DD dates, or both dates blank');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s.startDate)||!Number.isFinite(dateOf(s.startDate).getTime())||iso(dateOf(s.startDate))!==s.startDate)throw Error('Invalid departure date');
  for(const [k,min,max]of [['dayBudget',6,12],['explorationHours',4,10],['setupHours',0,4],['teardownHours',0,4],['duration',1,1500],['comfort',1,10],['stretch',1,10],['maxDrive',1,10],['averageMph',15,75],['distanceFactor',1,3],['breakPercent',0,50],['seasonDetourPercent',0,75],['defaultDays',1,90],['restDays',0,365],['detourHours',0,12]])if(!bounded(s[k],min,max))throw Error(`Invalid ${k}`);
  if(s.comfort>s.stretch||s.stretch>s.maxDrive)throw Error('Driving thresholds must increase from comfortable to hard limit');
  if(!['balanced','relaxed','efficient'].includes(s.pace)||!['season','shortest','quiet'].includes(s.objective)||!['open','return','custom'].includes(s.endMode)||!['park','highlights','uniform'].includes(s.stayMode))throw Error('Invalid trip options');
  const validPoint=p=>p&&bounded(p.lat,24,50)&&bounded(p.lng,-125,-66)&&typeof p.name==='string'&&p.name.length<=100;
  if(!validPoint(s.start)||!validPoint(s.endLocation))throw Error('Locations must be in the contiguous United States');
  s.end=s.endMode==='return'?{...s.start,id:'finish'}:s.endMode==='custom'?{...s.endLocation,id:'finish'}:null;
  const custom=raw.custom.map(c=>{
   if(!validPoint(c)||typeof c.id!=='string'||!c.id.startsWith('custom-')||!bounded(c.days,1,365)||!Number.isInteger(c.days))throw Error('Invalid personal stop');
   if(c.fixedDate&&(!/^\d{4}-\d{2}-\d{2}$/.test(c.fixedDate)||!Number.isFinite(dateOf(c.fixedDate).getTime())||iso(dateOf(c.fixedDate))!==c.fixedDate))throw Error('Invalid personal-stop date');
   return {fixedDate:c.fixedDate||null,id:c.id,name:c.name,shortName:c.name,kind:String(c.kind||'Other destination').slice(0,100),type:'custom',lat:c.lat,lng:c.lng,days:c.days};
  });
  if(new Set(custom.map(c=>c.id)).size!==custom.length||custom.length>100)throw Error('Duplicate or excessive personal stops');
  const allowed=new Set([...baseSites.map(s=>s.id),...custom.map(s=>s.id)]);
  s.arrivalWindows=validateArrivalWindows(s.arrivalWindows,new Set(baseSites.filter(p=>p.type==='park').map(p=>p.id)));
  s.restAfter=validateRestAssignments(s.restAfter,allowed);
  const priorities=validatePriorities(raw.priorities,allowed);
  const days={};for(const [id,n]of Object.entries(raw.days||{})){if(!allowed.has(id)||!validVisitDays(baseSites.find(s=>s.id===id)||custom.find(s=>s.id===id),n))throw Error('Invalid stay length');days[id]=n;}
  const rules={};for(const [id,r]of Object.entries(raw.rules||{})){
   if(!allowed.has(id))throw Error('Unknown site in seasonal rules');
   for(const key of ['ideal','bad','quiet'])if(!Array.isArray(r[key])||r[key].some(n=>!Number.isInteger(n)||n<1||n>12))throw Error('Season rules require months 1–12');
   if(r.scores&&(!Array.isArray(r.scores)||r.scores.length!==12||r.scores.some(q=>!bounded(q,0,10))))throw Error('Season quality requires 12 scores from 0 to 10');
   if(r.closure&&(!validMD(r.closure.start)||!validMD(r.closure.end)))throw Error('Invalid closure dates');
   rules[id]={ideal:r.ideal,bad:r.bad,quiet:r.quiet,scores:r.scores||MONTHS.map((_,i)=>monthlyQuality(r,i+1)),closure:r.closure?{start:r.closure.start,end:r.closure.end,status:'user-entered annual rule',note:'User-entered assumption; not independently verified.'}:null};
  }
  const calibration={};
  for(const row of CALIBRATION_ROUTES){const value=raw.calibration?.[row.id]||INITIAL_CALIBRATION[row.id];if(!value)continue;
   if((value.miles!==null&&!bounded(value.miles,.1,10000))||(value.hours!==null&&!bounded(value.hours,.01,250)))throw Error('Invalid route calibration values');
   calibration[row.id]={miles:value.miles,hours:value.hours,include:value.include!==false};
  }
  return {version:1,preferencesRevision:3,settings:s,custom,selected:[...new Set(raw.selected.filter(id=>allowed.has(id)))],days,priorities,rules,preparation:validatePreparation(raw.preparation),outings:validateOutingChoices(raw.outings),outingFallbacks:validateOutingFallbacks(raw.outingFallbacks),calibration};
 };
}
function validMD(s){if(typeof s!=='string'||!/^\d{2}-\d{2}$/.test(s))return false;const d=dateOf(`2040-${s}`);return Number.isFinite(d.getTime())&&iso(d).slice(5)===s;}
