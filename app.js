const $=id=>document.getElementById(id),D=window.EXPORT_DATA.map(([year,code,name,sector,value,pci])=>({year,code,name,sector,value,pci})),years=[...new Set(D.map(d=>d.year))].sort(),sectors=[...new Set(D.map(d=>d.sector))].sort();
const ga='https://www.gao.gov/assets/a157688.html',chapters=[
{year:1947,label:'THE INDUSTRIAL TURN',title:'From agriculture toward manufacturing',copy:'Operation Bootstrap provides the opening context for a story about industrial development. Start by asking how the island’s production and export mix changed over the following decades.',question:'Which industries became larger, and what did that mean for the island?',source:'https://americanhistory.si.edu/explore/projects/collective-care-puerto-rico/history'},
{year:1976,label:'POLICY & INVESTMENT',title:'A new chapter in tax incentives',copy:'The Tax Reform Act of 1976 established the Section 936 possessions tax credit. Investigate the connection between investment incentives and the evolution of manufacturing.',question:'Which industries expanded during the incentive period?',source:ga},
{year:2006,label:'THE END OF A PHASEOUT',title:'What happens after an incentive ends?',copy:'The ten-year phaseout of Section 936 reached its endpoint for tax years beginning in 2006. Understanding the transition requires data from before and after the phaseout.',question:'Did the export mix become more concentrated or more diverse?',source:ga},
{year:2011,label:'A QUESTION TO INVESTIGATE',title:'What did the export economy look like before 2012?',copy:'Use this checkpoint to establish a baseline before the next policy chapter. The supplied export file begins in 2013, so a 2011 snapshot still needs historical data.',question:'Which industries and products were already established?',source:'https://www.census.gov/foreign-trade/statistics/state/index.html'},
{year:2012,label:'GOODS & SERVICES',title:'Do all export policies appear in a goods chart?',copy:'Your timeline identifies the 2012 policy period as a research chapter. Policies aimed at service exports need service-sector evidence; a merchandise dataset alone cannot measure their effects.',question:'What can goods exports tell us—and what would require services data?',source:'https://www.investpr.org/why-puerto-rico/incentives/'},
{year:2016,label:'DEBT & GOVERNANCE',title:'An economy at a fiscal turning point',copy:'PROMESA became law on June 30, 2016, establishing a framework for oversight and debt restructuring. Compare the export mix around this period without assuming a direct policy effect.',question:'Which industries grew, declined, or remained stable compared with 2015?',source:'https://www.govinfo.gov/app/details/PLAW-114publ187'},
{year:2017,label:'DISRUPTION & RECOVERY',title:'What held up when the island was disrupted?',copy:'Hurricanes Irma and Maria damaged Puerto Rico’s electricity grid. Follow products across the years before, during, and after the disruption to examine different recovery patterns.',question:'Which products recorded the largest declines? Which remained stable? How did recovery unfold?',source:'https://files.gao.gov/reports/GAO-20-141/index.html'},
{year:2020,label:'OVERLAPPING SHOCKS',title:'A different kind of turning point',copy:'Earthquakes and COVID-19 form the context for this chapter. Look for differences between pharmaceuticals, medical products, and other industries rather than expecting a single island-wide pattern.',question:'Which products behaved differently from the industry they belong to?',source:'https://www.gao.gov/assets/gao-26-108642.pdf'},
{year:2025,label:'A POLICY QUESTION, NOT YET A FINDING',title:'Medicines, tariffs, and manufacturing pressure',copy:'Your notes identify 2025 U.S. tariff announcements on brand-name medicines as a question to investigate. The later April 2026 proclamation is a separate policy milestone. This dataset cannot establish a 2025 export decline or its causes.',question:'Would incentives to manufacture within U.S. customs territory affect Puerto Rico’s role? What evidence would test that?',source:'https://www.whitehouse.gov/presidential-actions/2026/04/adjusting-imports-of-pharmaceuticals-and-pharmaceutical-ingredients-into-the-united-states/'},
{year:2026,label:'WHAT NOW?',title:'Return to Puerto Rico with a new question',copy:'Step back from individual events to see the export mix visible in the latest supplied data. The final map is a 2026 reflection using 2024 records, not a measurement of the entire 2026 economy.',question:'What dominates, what smaller products persist, and what remains outside this picture?',source:'https://www.census.gov/foreign-trade/statistics/state/index.html'}];
let storyObserver=null,activeStoryYear=null,activeStoryStep=0;
let productChartFrame=0;
let pageMotionToken=0,pageAnimations=[],lastDivePoint=null;
const detailAnimations=new WeakMap();
let selectedChapter=2017,selectedYear=2017,industry='Chemicals',product='',highlight=false,mapSector='Chemicals',tab='industry';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),money=v=>v>=1000?'$'+(v/1000).toFixed(2)+'B':'$'+v.toLocaleString('en-US',{maximumFractionDigits:1})+'M',num=v=>v.toLocaleString('en-US',{maximumFractionDigits:1}),current=()=>D.filter(d=>d.year===selectedYear),chapter=()=>chapters.find(c=>c.year===selectedChapter);
function stats(year){return sectors.map(s=>{let r=D.filter(d=>d.year===year&&d.sector===s);return{sector:s,value:r.reduce((a,d)=>a+d.value,0),count:new Set(r.map(d=>d.code)).size}})}
function setTab(t){const changed=tab!==t;tab=t;['industry','change','product'].forEach(x=>{$('tab-'+x).setAttribute('aria-selected',String(x===t));$('panel-'+x).hidden=x!==t});if(t==='product')renderProduct();if(changed&&!$('explore').hidden)revealDetail($('panel-'+t))}
function selectChapter(y){selectedChapter=y;let c=chapter();$('chapter-year').textContent=y;$('chapter-kind').textContent=years.includes(y)?'EXPORT DATA AVAILABLE':'HISTORICAL CONTEXT';$('chapter-label').textContent=c.label;$('chapter-title').textContent=c.title;$('chapter-copy').textContent=c.copy;$('chapter-question').textContent=c.question;$('chapter-source').href=c.source;document.querySelectorAll('#year-buttons button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.year===y)));selectedYear=years.includes(y)?y:y<2013?2013:2024;highlight=false;$('data-year').value=selectedYear;renderAll();if(y===2026)navigate('now')}
function renderAll(){$('scope').textContent=(selectedYear===selectedChapter?'Selected year: '+selectedYear+'. ':`No ${selectedChapter} observations in this file. Exploring ${selectedYear} instead. `)+'Recorded foreign goods exports only · excludes mainland U.S. shipments · filtered products above $100,000 with a PCI match.';renderIndustries();renderChanges();renderProductsList();renderProduct();let s=stats(selectedYear).sort((a,b)=>b.value-a.value),total=s.reduce((a,d)=>a+d.value,0);$('takeaway').textContent=`In ${selectedYear}, ${s[0].sector.toLowerCase()} accounted for ${(s[0].value/total*100).toFixed(1)}% of export value in the supplied records. This describes the filtered foreign export basket, not the whole economy.`}
function renderIndustries(){let field=$('rank').value,s=stats(selectedYear).sort((a,b)=>b[field]-a[field]),max=s[0][field];$('rank-caption').textContent=field==='value'?`Recorded export value, nominal US dollars · ${selectedYear}`:`Distinct HS4 product categories in supplied records · ${selectedYear}`;$('industry-bars').innerHTML=s.map(d=>`<button class="bar-row" data-sector="${d.sector}" aria-label="${d.sector}: ${field==='value'?money(d.value):d.count+' products'}. Explore products."><span>${d.sector}</span><span class="bar-track"><span class="bar" style="display:block;width:${d[field]/max*100}%"></span></span><span class="bar-label">${field==='value'?money(d.value):d.count}</span></button>`).join('');$('industry-insight').textContent=`${s[0].sector} ranks first by ${field==='value'?'recorded export value':'recorded product count'} in ${selectedYear}.`;document.querySelectorAll('#industry-bars button').forEach(b=>b.onclick=()=>openIndustry(b.dataset.sector))}
function renderChanges(){let prev=selectedYear-1;$('change-title').textContent=`${selectedYear} compared with ${prev}`;if(!years.includes(prev)){$('change-bars').innerHTML='<p class="empty">The previous year is outside the supplied dataset. Select 2014 or later to compare.</p>';$('change-note').textContent='Missing years are not zero exports.';return}let before=stats(prev),filter=$('change-filter').value,s=stats(selectedYear).map(d=>{let p=before.find(x=>x.sector===d.sector);return{...d,delta:d.value-p.value,pct:p.value?(d.value-p.value)/p.value*100:null}}).filter(d=>filter==='all'||(filter==='grown'&&d.pct>5)||(filter==='declined'&&d.pct < -5)||(filter==='stable'&&Math.abs(d.pct)<=5)).sort((a,b)=>b.delta-a.delta),max=Math.max(1,...s.map(d=>Math.abs(d.delta)));$('change-bars').innerHTML=s.length?s.map(d=>`<button class="bar-row" data-sector="${d.sector}"><span>${d.sector}</span><span class="bar-track" style="border-left:1px solid #a8b8aa;margin-left:0"><span class="bar" style="display:block;width:${Math.abs(d.delta)/max*100}%;background:${d.delta<0?'var(--coral)':'var(--green)'}"></span></span><span class="bar-label">${d.pct===null?'n/a':(d.pct>=0?'+':'')+d.pct.toFixed(1)+'%'}</span></button>`).join(''):'<p class="empty">No industries match this filter.</p>';$('change-note').textContent='Bar length = absolute dollar change. Coral = decline; green = increase. Labels show percentage change. Click a row to investigate products.';document.querySelectorAll('#change-bars button').forEach(b=>b.onclick=()=>openIndustry(b.dataset.sector))}
function industrySeries(){
 const grouped=new Map();
 D.filter(d=>d.sector===industry).forEach(d=>{if(!grouped.has(d.code))grouped.set(d.code,[]);grouped.get(d.code).push(d)});
 return [...grouped.entries()].map(([code,rows])=>{
  rows.sort((a,b)=>a.year-b.year);
  return {code,name:rows[rows.length-1].name,rows,peak:rows.reduce((a,b)=>a.value>b.value?a:b)};
 }).sort((a,b)=>b.peak.value-a.peak.value||a.code.localeCompare(b.code));
}
function renderProductsList(){
 $('industry-select').value=industry;
 product='';activeStoryYear=null;
 renderStorySteps();
}
function renderProduct(){
 const all=industrySeries(),active=all.find(s=>s.code===product),c=chapter();
 const isValue=$('measure').value==='value',log=isValue&&$('value-scale').value==='log';
 $('value-scale').disabled=!isValue;
 $('measure-explanation').dataset.concept=isValue?'value':'pci';$('measure-explanation').textContent=isValue?'What does export value mean?':'What does PCI mean?';
 $('product-title').textContent=active?active.name:`${industry}: every product together`;
 $('product-sub').textContent=active?`HS ${active.code} highlighted · ${all.length-1} other product categories remain visible`:`${all.length} HS4 product categories · 2013–2024 · scroll to follow each line`;
 $('chart-scale-note').textContent=log?'Logarithmic value axis: equal vertical steps represent multiplication, so smaller exports remain visible.':isValue?'Linear value axis: heights show absolute differences in recorded export dollars.':'Linear PCI axis: this is a global product measure, not a local firm capability score.';
 $('context-title').textContent=selectedChapter+' / '+c.title;
 $('context-copy').textContent=c.copy;$('context-question').textContent=c.question;
 $('context-source').href=c.source;$('compare').setAttribute('aria-pressed',String(highlight));
 if(!all.length){$('product-chart').innerHTML='<p class="empty">No products are available for this industry.</p>';return;}
 const values=all.flatMap(s=>s.rows.map(d=>isValue?d.value:d.pci));
 let min=isValue?0:Math.min(0,...values),max=Math.max(...values),ticksValues=[];
 if(log){
  min=10**Math.floor(Math.log10(Math.min(...values.filter(v=>v>0))));
  max=10**Math.ceil(Math.log10(Math.max(...values)));
  if(max<=min)max=min*10;
  for(let exponent=Math.round(Math.log10(min));exponent<=Math.round(Math.log10(max));exponent++)ticksValues.push(10**exponent);
 }else{
  const span=max-min||1;max+=span*.08;if(!isValue)min-=span*.08;
  ticksValues=Array.from({length:5},(_,i)=>min+(max-min)*i/4);
 }
 const W=660,H=335,L=65,R=20,T=28,B=40;
 const x=y=>L+(y-2013)/11*(W-L-R);
 const yp=v=>H-B-(log?(Math.log10(v)-Math.log10(min))/(Math.log10(max)-Math.log10(min)):(v-min)/(max-min))*(H-T-B);
 let ticks=ticksValues.map(v=>`<line x1="${L}" x2="${W-R}" y1="${yp(v)}" y2="${yp(v)}" stroke="#dce2d7"/><text x="${L-10}" y="${yp(v)+4}" text-anchor="end">${isValue?num(v):v.toFixed(1)}</text>`).join('');
 [2013,2015,2017,2020,2022,2024].forEach(y=>ticks+=`<text x="${x(y)}" y="${H-15}" text-anchor="middle">${y}</text>`);
 let band='';if(highlight){const start=Math.max(2013,selectedChapter-1),end=Math.min(2024,selectedChapter+1);if(start<=end)band=`<rect x="${x(start)-7}" y="${T}" width="${x(end)-x(start)+14}" height="${H-T-B}" fill="#dd795d" opacity=".13"/>`;}
 const palette=['#28644f','#9a4e39','#3e6ba2','#86539e','#a86614','#1d7f85'];
 const color=series=>palette[all.findIndex(s=>s.code===series.code)%palette.length];
 const drawSeries=s=>{
  let path='';s.rows.forEach((d,i)=>{const v=isValue?d.value:d.pci;path+=(i&&d.year===s.rows[i-1].year+1?'L':'M')+x(d.year).toFixed(2)+','+yp(v).toFixed(2)});
  const chosen=s.code===product,muted=!!active&&!chosen;
  const isolated=s.rows.filter((d,i)=>s.rows[i-1]?.year!==d.year-1&&s.rows[i+1]?.year!==d.year+1);
  const dots=isolated.map(d=>`<circle cx="${x(d.year)}" cy="${yp(isValue?d.value:d.pci)}" r="${chosen?4:2}"/>`).join('');
  return `<g class="product-series${chosen?' is-highlighted':''}${muted?' is-muted':''}" data-code="${s.code}" style="--series-color:${color(s)}"><path d="${path}"/><g class="isolated-observations">${dots}</g><title>HS ${s.code}: ${esc(s.name)}</title></g>`;
 };
 // Draw the highlighted product last, keeping it above all comparison lines.
 const lines=all.filter(s=>s.code!==product).map(drawSeries).join('')+(active?drawSeries(active):'');
 const points=active?active.rows.map(d=>`<circle class="point multi-point" role="button" tabindex="0" aria-label="${d.year}: ${isValue?money(d.value):'PCI '+d.pci.toFixed(2)}" data-year="${d.year}" data-point-key="${active.code}-${d.year}" cx="${x(d.year)}" cy="${yp(isValue?d.value:d.pci)}" r="${d.year===selectedYear?6:4}" style="stroke:${color(active)}"><title>${d.year}: ${isValue?money(d.value):d.pci.toFixed(2)}</title></circle>`).join(''):'';
 const focus=active?`<path class="focus-flow-line" d="${(()=>{let p='';active.rows.forEach((d,i)=>p+=(i&&d.year===active.rows[i-1].year+1?'L':'M')+x(d.year).toFixed(2)+','+yp(isValue?d.value:d.pci).toFixed(2));return p})()}" stroke="${color(active)}"/>`:'';
 paintProductChart(`<svg class="line-chart multi-product-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${all.length} ${esc(industry)} product histories, 2013–2024, on one shared ${isValue?'export value':'PCI'} axis.${active?' HS '+active.code+' highlighted.':' All products visible.'}">${band}<g class="chart-axis">${ticks}<text x="${L}" y="14">${isValue?'US$ millions'+(log?' · log scale':''):'Product Complexity Index'}</text></g><g class="chart-series">${lines}</g><g class="chart-focus">${focus}</g><g class="chart-markers">${points}</g></svg>`);
 const setPoint=y=>{const d=active?.rows.find(r=>r.year===y);if(d)$('point-detail').textContent=`${d.year} · HS ${d.code} · ${money(d.value)} · PCI ${d.pci.toFixed(2)}`};
 document.querySelectorAll('#product-chart .multi-point').forEach(p=>{p.onclick=()=>setPoint(+p.dataset.year);p.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setPoint(+p.dataset.year)}}});
 const d=active?.rows.find(d=>d.year===selectedYear);
 $('point-detail').textContent=active?(d?`${selectedYear} · HS ${active.code} · ${money(d.value)} · PCI ${d.pci.toFixed(2)}`:`No ${selectedYear} record for HS ${active.code}; a missing record is not zero.`):`All ${all.length} product categories remain on the graph. Gaps indicate missing records.`;
 $('chart-line-key').textContent=active?'Bold coloured line: highlighted product · muted lines: other products':'Each line represents a different HS4 product category';
}

function openIndustry(s){industry=s;renderProductsList();setTab('product')}
function renderNow(){let s=stats(2024).find(x=>x.sector===mapSector),total=stats(2024).reduce((a,x)=>a+x.value,0),r=D.filter(d=>d.year===2024&&d.sector===mapSector).sort((a,b)=>b.value-a.value);$('now-title').textContent=mapSector;$('now-summary').textContent=`${money(s.value)} across ${s.count} recorded product categories, or ${(100*s.value/total).toFixed(1)}% of the supplied 2024 foreign export value.`;$('now-products').innerHTML=r.slice(0,3).map(d=>`<div class="mini-product"><span>${esc(d.name)}<br><small>HS ${d.code}</small></span><strong>${money(d.value)}</strong></div>`).join('');document.querySelectorAll('#map-industries button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sector===mapSector)))}
$('year-buttons').innerHTML=chapters.map(c=>`<button data-year="${c.year}" aria-pressed="false">${c.year}</button>`).join('');document.querySelectorAll('#year-buttons button').forEach(b=>b.onclick=()=>{selectChapter(+b.dataset.year);if(+b.dataset.year!==2026)revealDetail(document.querySelector('.chapter'))});$('data-year').innerHTML=years.map(y=>`<option>${y}</option>`).join('');$('industry-select').innerHTML=sectors.map(s=>`<option>${s}</option>`).join('');['industry','change','product'].forEach(t=>$('tab-'+t).onclick=()=>setTab(t));$('data-year').onchange=()=>{selectedYear=+$('data-year').value;renderAll()};$('rank').onchange=renderIndustries;$('change-filter').onchange=renderChanges;$('industry-select').onchange=()=>{industry=$('industry-select').value;product='';renderProductsList();renderProduct()};$('measure').onchange=renderProduct;$('value-scale').onchange=renderProduct;$('compare').onclick=()=>{highlight=!highlight;renderProduct()};$('map-industries').innerHTML=sectors.map(s=>`<button data-sector="${s}" aria-pressed="false">${s}</button>`).join('');document.querySelectorAll('#map-industries button').forEach(b=>b.onclick=()=>{mapSector=b.dataset.sector;renderNow()});$('now-explore').onclick=()=>{selectedYear=2024;$('data-year').value=2024;renderAll();openIndustry(mapSector);navigate('explore')};document.querySelectorAll('.island').forEach(p=>p.setAttribute('d',window.ISLAND_PATH));$('references').innerHTML=chapters.map(c=>`<li><a href="${c.source}" target="_blank" rel="noopener">${c.year} — ${esc(c.title)}</a></li>`).join('');selectChapter(2017);renderNow();

// Page navigation: only one main screen is visible at a time.
const pages=['home','learn','timeline','explore','profiles','now','data'];
function showPage(id,{focus=true}={}){
 if(!pages.includes(id))id='home';
 pages.forEach(page=>{$(page).hidden=page!==id});
 if(id==='profiles'){const frame=$('profiles-visualization');if(!frame.getAttribute('src'))frame.src=frame.dataset.src;}
 document.querySelectorAll('header nav a').forEach(a=>{
  if(a.getAttribute('href')==='#'+id)a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 });
 document.title=(id==='home'?'Puerto Rico through its exports':{learn:'Start here: read the export story',timeline:'The timeline',explore:'Explore the evidence',profiles:'Product profiles',now:'What now?',data:'Data & methods'}[id])+' — Island / World';
 window.scrollTo({top:0,left:0,behavior:'instant'});
 if(focus){let heading=$(id).querySelector('h1,h2');if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true})}}
}
function navigate(id,{record=true}={}){
 if(!pages.includes(id))return;
 const old=pages.find(page=>!$(page).hidden);
 if(old===id)return;
 const token=++pageMotionToken;
 pageAnimations.forEach(a=>a.cancel());pageAnimations=[];
 const reverse=pages.indexOf(id)<pages.indexOf(old);
 const commit=()=>{
  if(record&&location.hash!=='#'+id)history.pushState(null,'','#'+id);
  showPage(id);
 };
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!$(old)?.animate){commit();return;}
 const outgoing=$(old),origin=diveOrigin(outgoing);
 const exit=outgoing.animate([
  {transform:'scale(1)',opacity:1,transformOrigin:origin},
  {transform:reverse?'scale(.94)':'scale(1.12)',opacity:0,transformOrigin:origin}
 ],{duration:190,easing:'cubic-bezier(.4,0,.8,.4)',fill:'forwards'});
 pageAnimations=[exit];
 exit.finished.then(()=>{
  if(token!==pageMotionToken)return;
  commit();exit.cancel();
  const incoming=$(id);
  const enter=incoming.animate([
   {transform:reverse?'scale(1.10)':'scale(.91)',opacity:0,transformOrigin:'50% 160px'},
   {transform:'scale(1)',opacity:1,transformOrigin:'50% 160px'}
  ],{duration:380,easing:'cubic-bezier(.16,1,.3,1)'});
  pageAnimations=[enter];
  enter.finished.then(()=>{if(token===pageMotionToken)pageAnimations=[]}).catch(()=>{});
 }).catch(()=>{});
}
function diveOrigin(element){
 const r=element.getBoundingClientRect();
 if(!lastDivePoint||performance.now()-lastDivePoint.time>1000)return '50% 160px';
 return `${Math.max(0,Math.min(r.width,lastDivePoint.x-r.left))}px ${Math.max(0,lastDivePoint.y-r.top)}px`;
}
function revealDetail(element){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!element.animate)return;
 detailAnimations.get(element)?.cancel();
 const animation=element.animate([
  {transform:'scale(.94) translateY(12px)',opacity:.15,transformOrigin:'50% 80px'},
  {transform:'scale(1) translateY(0)',opacity:1,transformOrigin:'50% 80px'}
 ],{duration:420,easing:'cubic-bezier(.16,1,.3,1)'});
 detailAnimations.set(element,animation);
}
// Capture the clicked point before link and industry handlers run.
document.addEventListener('click',event=>{
 if(event.clientX||event.clientY)lastDivePoint={x:event.clientX,y:event.clientY,time:performance.now()};
 else lastDivePoint=null;
},true);
function addPageControls(id,back,next,label){
 const controls=document.createElement('div');controls.className='page-controls';
 controls.innerHTML=`<button class="secondary" data-page="${back}">← Back</button><button class="primary" data-page="${next}">${label} →</button>`;
 $(id).append(controls);
}
addPageControls('timeline','learn','explore','Explore this period’s data');
addPageControls('explore','timeline','now','Continue to the island');
addPageControls('profiles','explore','now','Continue to the destination map');
addPageControls('now','explore','data','Read about the data');
addPageControls('data','now','home','Return to the beginning');
 document.addEventListener('click',e=>{
  const target=e.target.closest('a[href^="#"],button[data-page]');
  if(!target||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const id=target.dataset.page||target.getAttribute('href').slice(1);
  if(pages.includes(id)){e.preventDefault();if(id==='learn')setLesson(0,{animate:false});navigate(id)}
 });
window.addEventListener('popstate',()=>navigate(location.hash.slice(1)||'home',{record:false}));
window.addEventListener('hashchange',()=>{const id=location.hash.slice(1)||'home';if(!pages.some(page=>page===id&&!$(page).hidden))navigate(id,{record:false})});
showPage(location.hash.slice(1)||'home',{focus:false});

function renderStorySteps(){
 if(storyObserver)storyObserver.disconnect();
 const series=industrySeries();
 if(!series.length){$('product-story-steps').innerHTML='';return;}
 const steps=[{code:'',label:`The ${industry.toLowerCase()} landscape`,eyebrow:`${series.length} PRODUCTS / ONE SHARED GRAPH`,copy:`Every product category recorded in ${industry.toLowerCase()} between 2013 and 2024 appears on this graph. Scroll to follow each product in turn; the rest of the industry stays in view.`,note:'Products are ordered by their highest recorded annual export value. A missing year is a gap, not zero exports.'}];
 series.forEach((s,i)=>{
  const first=s.rows[0],last=s.rows[s.rows.length-1],chosen=s.rows.find(d=>d.year===selectedYear);
  const sameSpan=first.year!==last.year;
  const change=sameSpan?(last.value-first.value)/first.value*100:null;
  const trend=change===null?`Only one year is recorded: ${first.year}.`:change>=0?`Recorded export value increased ${change.toFixed(1)}% between its first and last available years.`:`Recorded export value decreased ${Math.abs(change).toFixed(1)}% between its first and last available years.`;
  steps.push({code:s.code,label:s.name,eyebrow:`PRODUCT ${i+1} OF ${series.length} / HS ${s.code}`,copy:`${money(first.value)} in ${first.year}${sameSpan?' → '+money(last.value)+' in '+last.year:''}. ${trend} Its highest recorded annual export value was ${money(s.peak.value)} in ${s.peak.year}.`,note:(chosen?`In the selected year, ${selectedYear}: ${money(chosen.value)}; PCI ${chosen.pci.toFixed(2)}.`:`No record is available for this product in the selected year, ${selectedYear}.`)+` First-to-last comparisons use ${first.year}–${last.year}; products may have different coverage.`,pci:`PCI: ${first.pci.toFixed(2)} (${first.year})${sameSpan?' to '+last.pci.toFixed(2)+' ('+last.year+')':''}. PCI describes the product in world trade.`});
 });
 $('product-story-steps').innerHTML=steps.map((d,i)=>`<article class="story-step" data-step="${i}" data-code="${d.code}" ${i===0?'aria-current="step"':''}><p class="eyebrow">${esc(d.eyebrow)}</p><h3>${esc(d.label)}</h3><p>${esc(d.copy)}</p><p class="muted">${esc(d.note)}</p>${d.pci?`<p class="muted">${esc(d.pci)}</p>`:''}<button class="secondary" data-story-select="${i}">${i?'Highlight this product':'Show all products'}</button></article>`).join('');
 const nodes=[...$('product-story-steps').children];activeStoryStep=0;product='';activeStoryYear=null;
 $('story-chart-status').textContent=`${industry.toUpperCase()} / ALL ${series.length} PRODUCTS`;
 function activate(node){
  if(!node||$('panel-product').hidden||$('explore').hidden)return;
  const next=node.dataset.code;
  if(product===next&&activeStoryStep===+node.dataset.step)return;
  product=next;activeStoryStep=+node.dataset.step;
  nodes.forEach(n=>{if(n===node)n.setAttribute('aria-current','step');else n.removeAttribute('aria-current')});
  $('story-chart-status').textContent=product?`PRODUCT ${activeStoryStep} OF ${series.length} / HS ${product}`:`${industry.toUpperCase()} / ALL ${series.length} PRODUCTS`;
  renderProduct();
 }
 nodes.forEach(node=>node.querySelector('button').onclick=()=>activate(node));
 storyObserver=new IntersectionObserver(entries=>{
  const centre=innerHeight*(matchMedia('(max-width:800px)').matches?.62:.35);
  const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>Math.abs(a.boundingClientRect.top-centre)-Math.abs(b.boundingClientRect.top-centre));
  if(visible[0])activate(visible[0].target);
 },{rootMargin:matchMedia('(max-width:800px)').matches?'-48% 0px -8% 0px':'-20% 0px -45% 0px',threshold:0});
 nodes.forEach(node=>storyObserver.observe(node));
}

// Keep the chart's SVG nodes between story steps. Animate their geometry
// from the currently displayed position, including when a scroll interrupts it.
function paintProductChart(markup){
 const host=$('product-chart'),holder=document.createElement('div');holder.innerHTML=markup;
 const target=holder.firstElementChild,svg=host.querySelector('.multi-product-chart');
 cancelAnimationFrame(productChartFrame);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!svg||reduce){host.replaceChildren(target);return;}
 svg.setAttribute('aria-label',target.getAttribute('aria-label'));
 const tweens=[];
 const numericTween=(node,name,end)=>{
  const start=Number(node.getAttribute(name)),finish=Number(end);
  if(!Number.isFinite(start)||!Number.isFinite(finish)||start===finish){node.setAttribute(name,end);return;}
  tweens.push(t=>node.setAttribute(name,String(start+(finish-start)*t)));
 };
 const pathTween=(node,end)=>{
  const start=node.getAttribute('d')||end;
  if(start===end)return;
  const number=/-?\d*\.?\d+(?:e[-+]?\d+)?/gi;
  const a=(start.match(number)||[]).map(Number),b=(end.match(number)||[]).map(Number);
  const commandShape=p=>p.replace(number,'#');
  if(a.length===b.length&&commandShape(start)===commandShape(end)){
   tweens.push(t=>{let i=0;node.setAttribute('d',t===1?end:end.replace(number,()=>{const v=a[i]+(b[i]-a[i])*t;i++;return v.toFixed(2)}))});
  }else{
   // Different products can have different numbers of observations. Resample
   // only for the transition, then restore the exact target including gaps.
   const from=sampleProductPath(start,80),to=sampleProductPath(end,80);
   tweens.push(t=>node.setAttribute('d',t===1?end:to.map((p,i)=>(p.move?'M':'L')+(from[i].x+(p.x-from[i].x)*t).toFixed(2)+','+(from[i].y+(p.y-from[i].y)*t).toFixed(2)).join('')));
  }
 };
 const axis=svg.querySelector('.chart-axis'),nextAxis=target.querySelector('.chart-axis');
 if(axis.innerHTML!==nextAxis.innerHTML){
  axis.replaceChildren(...nextAxis.childNodes);
  axis.animate([{opacity:.25},{opacity:1}],{duration:680,easing:'ease-out'});
 }
 const previousBand=svg.querySelector(':scope > rect'),newBand=target.querySelector(':scope > rect');
 if(newBand){if(previousBand)previousBand.replaceWith(newBand);else svg.prepend(newBand)}else previousBand?.remove();
 const layer=svg.querySelector('.chart-series'),nextLayer=target.querySelector('.chart-series');
 const existing=new Map([...layer.children].map(n=>[n.dataset.code,n]));
 for(const next of [...nextLayer.children]){
  let node=existing.get(next.dataset.code);
  if(node){
   existing.delete(next.dataset.code);
   node.setAttribute('class',next.getAttribute('class'));
   node.setAttribute('style',next.getAttribute('style'));
   pathTween(node.querySelector('path'),next.querySelector('path').getAttribute('d'));
   const dots=node.querySelector('.isolated-observations'),newDots=next.querySelector('.isolated-observations');
   [...newDots.children].forEach((dot,i)=>{const previous=dots.children[i];if(previous){numericTween(previous,'cy',dot.getAttribute('cy'));numericTween(previous,'r',dot.getAttribute('r'))}else dots.append(dot.cloneNode(true))});
   while(dots.children.length>newDots.children.length)dots.lastElementChild.remove();
  }else{
   node=next;const path=node.querySelector('path'),end=path.getAttribute('d');
   path.setAttribute('d',end.replace(/([ML])(-?\d*\.?\d+),(-?\d*\.?\d+)/g,'$1$2,295'));
   pathTween(path,end);
   node.animate([{opacity:0},{opacity:node.classList.contains('is-muted')?.32:.5}],{duration:700,easing:'ease-out'});
  }
  layer.append(node);
 }
 existing.forEach(node=>node.remove());
 const focusLayer=svg.querySelector('.chart-focus'),nextFocus=target.querySelector('.focus-flow-line');
 let focus=focusLayer.querySelector('.focus-flow-line');
 if(nextFocus){
  if(focus){focus.style.opacity='1';focus.setAttribute('stroke',nextFocus.getAttribute('stroke'));pathTween(focus,nextFocus.getAttribute('d'))}
  else{
   focus=nextFocus;focusLayer.append(focus);
   focus.animate([{opacity:0},{opacity:1}],{duration:500,easing:'ease-out'});
  }
 }else if(focus)focus.style.opacity='0';
 const markers=svg.querySelector('.chart-markers'),nextMarkers=target.querySelector('.chart-markers');
 const oldMarkers=new Map([...markers.children].map(n=>[n.dataset.pointKey,n]));
 for(const next of [...nextMarkers.children]){
  let point=oldMarkers.get(next.dataset.pointKey);
  if(point){
   oldMarkers.delete(next.dataset.pointKey);
   numericTween(point,'cx',next.getAttribute('cx'));numericTween(point,'cy',next.getAttribute('cy'));numericTween(point,'r',next.getAttribute('r'));
   point.setAttribute('aria-label',next.getAttribute('aria-label'));point.querySelector('title').textContent=next.querySelector('title').textContent;
  }else{point=next;point.animate([{opacity:0},{opacity:0,offset:.55},{opacity:1}],{duration:760,easing:'ease-out'})}
  markers.append(point);
 }
 oldMarkers.forEach(point=>point.remove());
 if(!tweens.length)return;
 const began=performance.now(),duration=850;
 function frame(now){
  const progress=Math.min(1,(now-began)/duration);
  const eased=progress<.5?4*progress*progress*progress:1-Math.pow(-2*progress+2,3)/2;
  tweens.forEach(update=>update(eased));
  if(progress<1)productChartFrame=requestAnimationFrame(frame);
  else productChartFrame=0;
 }
 productChartFrame=requestAnimationFrame(frame);
}
function sampleProductPath(path,count){
 const parts=(path.match(/M[^M]*/g)||[]).map(part=>(part.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi)||[]).map(Number));
 const edges=[],boundaries=[];let total=0,first={x:0,y:0};
 parts.forEach((numbers,index)=>{
  const points=[];for(let i=0;i<numbers.length;i+=2)points.push({x:numbers[i],y:numbers[i+1]});
  if(!points.length)return;if(index===0)first=points[0];else boundaries.push(total);
  for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],length=Math.hypot(b.x-a.x,b.y-a.y);edges.push({a,b,start:total,length});total+=length;}
 });
 if(!total)return Array.from({length:count},(_,i)=>({...first,move:i===0}));
 const breaks=new Set([0,...boundaries.map(n=>Math.min(count-1,Math.ceil(n/total*(count-1))))]);
 return Array.from({length:count},(_,i)=>{
  const distance=total*i/(count-1),edge=edges.find(e=>e.start+e.length>=distance)||edges[edges.length-1],t=edge.length?(distance-edge.start)/edge.length:0;
  return{x:edge.a.x+(edge.b.x-edge.a.x)*t,y:edge.a.y+(edge.b.y-edge.a.y)*t,move:breaks.has(i)};
 });
}

// Teach the concepts in sequence, then keep the same explanations available
// beside the evidence rather than requiring visitors to remember acronyms.
const atlasGlossary='https://atlas.hks.harvard.edu/glossary/';
const keyConcepts={
 exports:{title:'Exports: follow what leaves the island',definition:'Goods exports record products shipped out to other markets. Looking at individual products helps us investigate the export mix and its changes over time.',example:'A shipment of spirits and a shipment of biological products are different entries in the export basket. We can follow their values and destinations separately.',limit:'The local charts exclude mainland U.S. shipments; the linked profiles include them. Goods exports leave out services and production sold locally.',source:'https://www.census.gov/foreign-trade/statistics/state/index.html'},
 accounts:{title:'National accounts: the broad economic picture',definition:'National accounts describe production, income, and spending. GDP is one measure of the value added in producing goods and services within an economy.',example:'Industry accounts can help us compare the value added by manufacturing and services. Trade records let us look more closely at individual exported products.',limit:'Export value and value added are different measures. A shipment can contain imported inputs; its full export price is not all newly created local value.',source:'https://www.bea.gov/resources/learning-center/what-to-know-gdp'},
 value:{title:'Export value: how many dollars of goods were shipped?',definition:'Export value is the recorded monetary value of the goods shipped during a period.',example:'If a product’s recorded exports change from $10 million to $12 million, its nominal export value has increased by 20%.',limit:'This does not prove that more units were made. Prices and transfer pricing can affect values. These charts use current dollars, without inflation adjustment.',source:'https://www.census.gov/foreign-trade/reference/definitions/index.html'},
 share:{title:'Export share: how much of the basket?',definition:'A product’s export share is its export value divided by the value of the whole export basket being studied.',example:'Hypothetical example: $30 of medicines in a $100 basket gives medicines a 30% share. If medicines fall to $24 while the basket falls to $60, their share rises to 40% even though their value falls.',limit:'Always check the denominator. A share of foreign exports is different from a share of all outbound shipments, and neither is a share of GDP.',source:atlasGlossary},
 rca:{title:'RCA: is a product unusually prominent?',definition:'Revealed Comparative Advantage compares a product’s share of an economy’s goods exports with that product’s share of world goods exports.',example:'Hypothetical example: medicines are 30% of Puerto Rico’s basket and 5% of the world basket. RCA = 30 ÷ 5 = 6. Their share is six times as large—not six times as many export dollars.',limit:'Above 1 means a larger share than the world benchmark; 1 means equal shares. RCA does not prove low costs, high profits, good jobs, or that a new investment will succeed. Coverage and product definitions must be comparable.',source:atlasGlossary},
 pci:{title:'PCI: the knowledge reflected in a product',definition:'The Product Complexity Index infers the productive knowledge associated with a product from the diversity and sophistication of the economies exporting it.',example:'In the supplied Atlas-derived HS92 data for 2024, serums and vaccines (3002) have PCI 1.28 and spirits (2208) have PCI −0.52. This compares broad product categories, not individual factories.',limit:'PCI is a global product measure. It is not export value, quality, profitability, a percentage, or a score for Puerto Rican workers. A negative score does not mean a product has no skills or value.',source:atlasGlossary},
 hs4:{title:'HS4: a common label for a product category',definition:'The Harmonized System classifies traded goods. Four-digit headings, often called HS4 categories, give us a manageable level of product detail.',example:'HS3004 covers medicaments in measured doses or packaged for retail sale. It groups many medicines together rather than identifying a brand or company.',limit:'Product definitions can change across HS revisions. Compare compatible versions; a change in code or reporting can look like an economic change.',source:'https://www.wcoomd.org/en/faq/harmonized_system_faq.aspx'},
 space:{title:'Product Space: clues about related products',definition:'The Product Space connects products that economies tend to export together. Those patterns can suggest related productive capabilities.',example:'Imagine an existing producer considering another product that may use related skills or equipment. A Product Space connection would be a reason to investigate that possibility, not proof that those capabilities are already available locally.',limit:'Relatedness is inferred from trade patterns. A nearby product is not automatically a viable opportunity; skills, costs, infrastructure, markets, and local benefits still need investigation.',source:atlasGlossary},
 diversification:{title:'Diversification: a wider export base',definition:'Diversification can mean exporting a wider variety of products or spreading export value more evenly across them. Those are related but different questions.',example:'An economy might export ten new categories in small amounts while one existing product still accounts for most export value. Its product count grew, but dependence on that leading product may remain.',limit:'Use both product counts and shares. Missing records, value thresholds, and broad HS4 categories affect what variety we can observe.',source:atlasGlossary},
 concentration:{title:'Concentration: reliance on a few products',definition:'An export basket is more concentrated when a small number of products account for a larger part of its value.',example:'Hypothetical example: if two products make up $90 of every $100 exported, the basket depends heavily on those two categories even if many other goods are also exported.',limit:'Concentration in HS4 categories does not tell us how many individual medicines, companies, or jobs exist within them.',source:atlasGlossary},
 scale:{title:'Logarithmic scale: make large and small values visible',definition:'A log scale gives equal space to equal ratios rather than equal dollar differences. This lets very different-sized exports share one graph.',example:'The vertical distance from $1 million to $10 million is the same as from $10 million to $100 million: both are tenfold increases.',limit:'A log scale cannot show zero or negative values. Missing export records remain gaps. Choose Linear to compare absolute dollar differences.',source:atlasGlossary}
};
$('concept-picker').innerHTML=Object.entries(keyConcepts).map(([id,c])=>`<option value="${id}">${esc(c.title)}</option>`).join('');
function showConcept(id){
 const c=keyConcepts[id]||keyConcepts.exports;
 $('concept-picker').value=keyConcepts[id]?id:'exports';
 $('concept-title').textContent=c.title;$('concept-definition').textContent=c.definition;
 $('concept-example').textContent=c.example;$('concept-limit').textContent=c.limit;$('concept-source').href=c.source;
}
document.addEventListener('click',event=>{const trigger=event.target.closest('[data-concept]');if(!trigger)return;showConcept(trigger.dataset.concept);if(!$('concept-dialog').open)$('concept-dialog').showModal()});
$('concept-picker').onchange=()=>showConcept($('concept-picker').value);
$('concept-close').onclick=()=>$('concept-dialog').close();
$('concept-learn-link').onclick=()=>{$('concept-dialog').close();setLesson(0)};
let lessonIndex=0;
function setLesson(index,{animate=true}={}){
 lessonIndex=Math.max(0,Math.min(5,index));
 document.querySelectorAll('[data-lesson-panel]').forEach(p=>p.hidden=+p.dataset.lessonPanel!==lessonIndex);
 document.querySelectorAll('[data-lesson]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.lesson===lessonIndex)));
 $('lesson-back').disabled=lessonIndex===0;$('lesson-next').textContent=lessonIndex===5?'Begin the timeline':'Continue';
 $('lesson-count').textContent=`${lessonIndex+1} of 6`;
 const panel=document.querySelector(`[data-lesson-panel="${lessonIndex}"]`);
 $('lesson-announcement').textContent=`Chapter ${lessonIndex+1} of 6: ${panel.querySelector('h3').textContent}`;
 if(animate&&!$('learn').hidden){window.scrollTo({top:0,left:0,behavior:'instant'});revealDetail(panel);const heading=panel.querySelector('h3');heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true})}
}
document.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>setLesson(+b.dataset.lesson));
$('lesson-back').onclick=()=>setLesson(lessonIndex-1);
$('lesson-next').onclick=()=>{if(lessonIndex===5)navigate('timeline');else setLesson(lessonIndex+1)};
function updateRcaExample(){
 const local=+$('rca-local').value,world=+$('rca-world').value,ratio=local/world;
 $('rca-local-value').value=local+'%';$('rca-world-value').value=world+'%';
 document.querySelectorAll('[data-pr-share]').forEach(n=>n.textContent=local);
 document.querySelectorAll('[data-world-share]').forEach(n=>n.textContent=world);
 $('rca-local-bar').style.width=local+'%';$('rca-world-bar').style.width=world+'%';
 $('rca-comparison-sentence').textContent=ratio>1?'Medicines take up a larger part of Puerto Rico’s basket.':ratio===1?'Medicines take up the same share in both baskets.':'Medicines take up a smaller part of Puerto Rico’s basket.';
 $('rca-calculation').textContent=`${local}% ÷ ${world}%`;$('rca-score').textContent=`RCA ${ratio.toFixed(2)}`;
 $('rca-explanation').textContent=ratio>1?`Medicines occupy ${ratio.toFixed(2)} times as large a share of Puerto Rico’s basket as of the world basket. In this example, Puerto Rico is specialized in this product.`:ratio===1?'The shares are equal: medicines are just as prominent in both export baskets.':`The share in Puerto Rico’s basket is ${ratio.toFixed(2)} times the world share. RCA below 1 means this product is less prominent than the world benchmark.`;
}
$('rca-local').oninput=updateRcaExample;$('rca-world').oninput=updateRcaExample;updateRcaExample();
$('pci-examples').innerHTML=['2208','3002'].map(code=>{
 const d=D.find(r=>r.year===2024&&r.code===code);
 return d?`<div class="pci-example"><span>HS ${d.code}</span><h4>${esc(d.name)}</h4><strong>PCI ${d.pci.toFixed(2)}</strong></div>`:'';
}).join('');
document.querySelectorAll('[data-pci-answer]').forEach(b=>b.onclick=()=>{
 const right=b.dataset.pciAnswer==='no';
 $('pci-quiz-feedback').textContent=right?'Exactly. PCI describes complexity in the global trade framework. Export value tells us the recorded dollars. We need both to ask different questions.':'Not quite. Higher PCI does not mean higher sales. A relatively small export can have a high PCI, and a large export can have a lower one.';
});
setLesson(0,{animate:false});
