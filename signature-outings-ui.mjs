import {outingDaysText,parkOutings} from './signature-outings.mjs';
import {HIDDEN_GEM_PARKS,VISITATION_SOURCE,VISITATION_YEAR} from './outing-collections.mjs';

const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function signatureOutingsHtml(parkId,selectedId,plannedDays,fallback){
 const outings=parkOutings(parkId);
 if(!outings.length)return '';
 const selected=outings.find(outing=>outing.id===selectedId);
 const gem=HIDDEN_GEM_PARKS[parkId];
 const cards=outings.map(outing=>{
  const saved=outing===selected;
  const isFallback=fallback?.fallbackId===outing.id;
  const fallbackAction=selected&&!saved?(isFallback&&!fallback.needsReview?
   `<button type="button" data-use-fallback="${escape(outing.id)}" aria-label="Use Plan B: ${escape(outing.title)}">Use Plan B</button>`:
   `<button type="button" class="text-button" data-save-fallback="${escape(outing.id)}" aria-label="${isFallback?'Keep':'Save as'} Plan B: ${escape(outing.title)}">${isFallback?'Keep as Plan B':'Save as Plan B'}</button>`):'';
  return `<article class="outing-card${saved?' outing-current':''}">
   <div class="outing-card-heading"><h4>${escape(outing.title)}</h4><span>${outingDaysText(outing.days)}</span></div>
   <p>${escape(outing.plan)}</p>
   <p><strong>Start at</strong> ${escape(outing.start)}</p>
   <p><strong>Check before going</strong> ${escape(outing.check)} <a href="${escape(outing.url)}" target="_blank" rel="noopener noreferrer">Official NPS guide<span class="visually-hidden"> for ${escape(outing.title)}</span></a></p>
   ${isFallback&&selected&&!saved&&selected.start!==outing.start?'<p><strong>Different starting point.</strong> Confirm the drive or transfer for this outing.</p>':''}
   ${saved?`<div class="outing-actions"><strong>Saved outing</strong>${plannedDays!==outing.days?`<button type="button" data-apply-outing="${escape(outing.id)}">Set visit to ${outing.days} ${outing.days===1?'day':'days'}</button>`:''}</div>`:
    `<div class="outing-actions">${isFallback?'<strong>Saved Plan B</strong>':''}${isFallback&&!fallback.needsReview?'':`<button type="button" class="text-button" data-save-outing="${escape(outing.id)}" aria-label="Save outing: ${escape(outing.title)}">Save outing</button>`}${fallbackAction}</div>`}
  </article>`;
 }).join('');
 return `<details class="signature-outings" id="signatureOutings"${selectedId?' open':''}>
  <summary><span>Signature outings</span> <span>${selected?'1 saved':outings.length+' options'}</span></summary>
  <div class="outing-intro">
   ${gem?`<p class="outing-gem"><strong>Hidden gem</strong> · ${escape(gem.reason)} <a href="${VISITATION_SOURCE}" target="_blank" rel="noopener noreferrer">${gem.visits.toLocaleString('en-US')} recreation visits in ${VISITATION_YEAR}</a>.</p>`:''}
   <p>Choose a focus for this visit. Your plan has <strong>${outingDaysText(plannedDays)}</strong> here. Suggested time is for exploring and local sightseeing. Budget travel to the park separately.</p>
   ${selectedId?`<div class="outing-actions">${selected?'':`<p>Your saved outing is no longer in the guide.</p>`}<button type="button" class="text-button" data-clear-outing>Clear saved outing</button></div>`:''}
   ${fallback?`<div class="outing-actions"><p><strong>Plan B</strong> ${escape(fallback.outing?.title??'Saved outing unavailable')}${fallback.needsReview?' · Review for your current outing.':''}</p><button type="button" class="text-button" data-clear-fallback>Clear Plan B</button></div>`:''}
  </div>
  <div class="outing-options">${cards}</div>
 </details>`;
}

export function bindSignatureOutings(root,onChange){
 if(!root||!onChange)return;
 const document=root.ownerDocument;
 root.addEventListener('click',event=>{
  const button=event.target.closest('[data-save-outing], [data-apply-outing], [data-clear-outing], [data-save-fallback], [data-use-fallback], [data-clear-fallback]');
  if(!button)return;
  const {saveOuting,applyOuting,saveFallback,useFallback,clearFallback}=button.dataset;
  const fallbackAction=saveFallback?'save':useFallback?'use':clearFallback!==undefined?'clear':undefined;
  if(!onChange(saveOuting??applyOuting??saveFallback??useFallback??null,{applyDays:!!applyOuting,fallbackAction}))return;
  const current=document.getElementById(root.id);
  current.open=true;
  const next=saveFallback?current.querySelector('[data-use-fallback]'):(saveOuting||useFallback)?
   (current.querySelector('[data-apply-outing]')??current.querySelector('[data-clear-outing]')):null;
  (next??current.querySelector('summary')).focus({preventScroll:true});
 });
}
