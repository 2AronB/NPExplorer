import {dateOf,addDays,iso,MONTHS} from './optimizer.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const miles=n=>Math.round(n).toLocaleString();
const nice=s=>dateOf(s).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const plural=(n,word)=>n+' '+word+(n===1?'':'s');

export function waitingDays(result){
 return (result.waitDays??0)+(result.appointmentWaitDays??0)+(result.windowWaitDays??0);
}

export function monthComparisonHtml(result){
 const ranked=[...result.monthResults].sort((a,b)=>a.score-b.score);
 const ranks=new Map(ranked.map((month,i)=>[month.startDate,i+1]));
 const conflicts=month=>month.appointmentConflicts||month.windowConflicts||month.excursions?.some(excursion=>!excursion.feasible)||month.visits.some(visit=>visit.status==='closed');
 const feasible=ranked.filter(month=>!conflicts(month));
 const leastWait=feasible.reduce((best,month)=>!best||waitingDays(month)<waitingDays(best)?month:best,null);
 const showLeastWait=leastWait&&feasible.some(month=>waitingDays(month)>waitingDays(leastWait));
 const rows=result.monthResults.map((month,i)=>{
  const label=`${MONTHS[dateOf(month.startDate).getUTCMonth()]} ${month.startDate.slice(0,4)}`;
  const shown=month.startDate===result.startDate,rank=ranks.get(month.startDate);
  const waitNote=conflicts(month)?'<small class="month-wait-conflict">Schedule conflict</small>':showLeastWait&&month===leastWait?'<small>Least waiting</small>':'';
  return `<tr class="${shown?'shown-month':''}"><th scope="row"${shown?' tabindex="-1" aria-current="true"':''}>${esc(label)}</th><td>${rank}${rank===1?' ★':''}</td><td>${month.quality===null?'—':month.quality.toFixed(1)+'/10'}</td><td>${miles(month.miles)}</td><td>${month.totalDays}${month.remaining<0?' · over target':''}</td><td class="month-wait">${waitingDays(month)}${waitNote}</td><td>${month.visits.filter(visit=>visit.minQuality!==null&&visit.minQuality<=3).length}</td><td><button type="button" data-month-result="${i}" ${shown?'disabled':''} aria-label="${shown?'Showing':'View'} ${esc(label)} route">${shown?'Shown':'View route'}</button></td></tr>`;
 }).join('');
 return `<p class="eyebrow">12 MONTHS · 12 FULL ROUTE SEARCHES</p><h3 id="monthComparisonHeading">Compare departure windows.</h3><p class="fineprint">Each month starts on the first in ${esc(result.searchYear)}. Rank reflects your route priority and modeled constraints. Waiting includes fixed appointments, park arrival windows, closures and regional service waits. The least-waiting label compares routes without modeled schedule conflicts. Select a month to inspect its route.</p><div class="month-table-scroll" role="region" aria-labelledby="monthComparisonHeading" tabindex="0"><table><thead><tr><th scope="col">Departure</th><th scope="col">Rank</th><th scope="col">Quality</th><th scope="col">Est. miles</th><th scope="col">Allocated days</th><th scope="col">Waiting days</th><th scope="col">Low-score visits</th><th scope="col">Route</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

export function driveThrough(leg){
 return iso(addDays(dateOf(leg.depart),Math.max(0,leg.days-1)));
}
export function driveDetailsHtml(leg,settings,visit=null){
 const first=leg.dailyActivities?.[0];
 return `<details class="visit-day-details"><summary>Day details</summary><p>${plural(leg.days,'driving day')}${leg.days?` · ~${leg.dailyHours.toFixed(1)} h driving/day`:''}.<br>~${leg.elapsedHours.toFixed(1)} h including ${settings.breakPercent}% for breaks${leg.days?` · ~${(leg.elapsedHours/leg.days).toFixed(1)} h/day elapsed`:''}.</p>${leg.sharedStart?`<p>This drive continues the previous stop’s road date (${nice(first.date)}).</p>`:''}${first?.departureExplorationHours?`<p>First road date: ${nice(first.date)} · ${first.departureExplorationHours} h morning exploration, then ${first.driveHours.toFixed(1)} h driving${leg.days>1?`; driving continues over ${plural(leg.days-1,'later day')}`:''}.</p>`:''}${visit?`<p>${visit.sharedDays?`Arrival exploration: ${visit.sharedDays} day equivalent.<br>`:''}${visit.departureSharedDays?`Departure-morning exploration: ${visit.departureSharedDays} day equivalent.<br>`:''}${visit.excursion?'':`Personal priority: ${visit.priority}/5.`}</p>`:''}</details>`;
}
export function visitCardHtml({visit:v,site:s,leg,label,settings}){
 const through=iso(addDays(dateOf(v.departure),-1));
 return `<article class="visit-card"><span class="visit-num ${label.length>2?'is-range':''}">${esc(label)}</span><h3><button class="text-button" data-route-detail="${esc(s.id)}">${esc(s.shortName)}</button></h3><p class="visit-dates">${nice(v.arrival)}${through===v.arrival?'':'–'+nice(through)}, ${v.arrival.slice(0,4)}</p>${v.fixedDate?`<p class="${v.lateDays?'warning':'date-window-note'}">First full day: ${esc(v.fixedDate)}${v.lateDays?' · '+v.lateDays+' days late':''}</p>`:''}<p><strong>${plural(v.days,'exploration day')}</strong>${v.transferDays?`<br>+ ${plural(v.transferDays,'transfer day')}`:''}${v.restAfterDays?`<br>+ ${plural(v.restAfterDays,'rest day')}`:''}</p><p>Getting here: ~${miles(leg.miles)} mi · ${leg.hours.toFixed(1)} h driving</p><span class="status-label ${esc(v.status)}">${v.quality===null?'No seasonal score':v.quality.toFixed(1)+'/10 quality'}</span>${driveDetailsHtml(leg,settings,v)}</article>`;
}
export function finishCardHtml({leg,settings,restDays=0}){
 return `<article class="visit-card finish-card"><span class="visit-num">⌂</span><h3>${settings.endMode==='return'?'Return home':'Finish'} · ${esc(settings.end.name)}</h3><p class="visit-dates">Arrival: ${nice(driveThrough(leg))}, ${driveThrough(leg).slice(0,4)}</p><p>~${miles(leg.miles)} mi · ${leg.hours.toFixed(1)} h driving</p>${restDays?`<p>Before ${plural(restDays,'unplaced reserve day')}.</p>`:''}<span class="status-label">Included in totals</span>${driveDetailsHtml(leg,settings)}</article>`;
}
