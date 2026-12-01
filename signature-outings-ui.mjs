import {outingDaysText,parkOutings} from './signature-outings.mjs';

const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function signatureOutingsHtml(parkId,selectedId,plannedDays){
 const outings=parkOutings(parkId);
 if(!outings.length)return '';
 const selected=outings.find(outing=>outing.id===selectedId);
 const cards=outings.map(outing=>{
  const saved=outing===selected;
  return `<article class="outing-card${saved?' outing-current':''}">
   <div class="outing-card-heading"><h4>${escape(outing.title)}</h4><span>${outingDaysText(outing.days)}</span></div>
   <p>${escape(outing.plan)}</p>
   <p><strong>Start at</strong> ${escape(outing.start)}</p>
   <p><strong>Check before going</strong> ${escape(outing.check)} <a href="${escape(outing.url)}" target="_blank" rel="noopener noreferrer">Official NPS guide<span class="visually-hidden"> for ${escape(outing.title)}</span></a></p>
   ${saved?`<div class="outing-actions"><strong>Saved outing</strong>${plannedDays!==outing.days?`<button type="button" data-apply-outing="${escape(outing.id)}">Set visit to ${outing.days} ${outing.days===1?'day':'days'}</button>`:''}</div>`:
    `<button type="button" class="text-button" data-save-outing="${escape(outing.id)}" aria-label="Save outing: ${escape(outing.title)}">Save outing</button>`}
  </article>`;
 }).join('');
 return `<details class="signature-outings" id="signatureOutings"${selectedId?' open':''}>
  <summary><span>Signature outings</span> <span>${selected?'1 saved':outings.length+' options'}</span></summary>
  <div class="outing-intro">
   <p>Choose a focus for this visit. Your plan has <strong>${outingDaysText(plannedDays)}</strong> here. Suggested time is for exploring and local sightseeing. Budget travel to the park separately.</p>
   ${selectedId?`<div class="outing-actions">${selected?'':`<p>Your saved outing is no longer in the guide.</p>`}<button type="button" class="text-button" data-clear-outing>Clear saved outing</button></div>`:''}
  </div>
  <div class="outing-options">${cards}</div>
 </details>`;
}

export function bindSignatureOutings(root,onChange){
 if(!root||!onChange)return;
 const document=root.ownerDocument;
 root.addEventListener('click',event=>{
  const button=event.target.closest('[data-save-outing], [data-apply-outing], [data-clear-outing]');
  if(!button)return;
  const {saveOuting,applyOuting}=button.dataset;
  if(!onChange(saveOuting??applyOuting??null,{applyDays:!!applyOuting}))return;
  const current=document.getElementById(root.id);
  current.open=true;
  const next=saveOuting?(current.querySelector('[data-apply-outing]')??current.querySelector('[data-clear-outing]')):null;
  (next??current.querySelector('summary')).focus({preventScroll:true});
 });
}
