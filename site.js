'use strict';
const $=id=>document.getElementById(id);
const el=(tag,text,className)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=String(text);if(className)e.className=className;return e;};
const source=window.TMS_CATALOG||{};
const text=v=>typeof v==='string'?v:'';
const norm=v=>text(v).toLowerCase().trim();
const publishedProducts=(Array.isArray(source.products)?source.products:[]).filter(p=>p&&p.published===true&&p.verified===true&&text(p.id)&&text(p.name));
const exampleProducts=(Array.isArray(source.examples)?source.examples:[]).filter(p=>p&&text(p.id)&&text(p.name)&&!publishedProducts.some(v=>v.id===p.id)).map(p=>({...p,demo:true,available:false}));
const visibleProducts=[...publishedProducts,...exampleProducts];
const byId=new Map(visibleProducts.map(p=>[p.id,p]));
const approvedIds=new Set(publishedProducts.map(p=>p.id));
function safeUrl(v){if(!text(v))return null;try{const u=new URL(v,document.baseURI);return (['https:','http:'].includes(u.protocol)||(u.protocol==='file:'&&location.protocol==='file:'))&&!u.username&&!u.password?u.href:null}catch{return null}}
const publishedDocs=(Array.isArray(source.documents)?source.documents:[]).filter(d=>d&&d.published===true&&d.verified===true&&approvedIds.has(d.productId)&&['COA','SDS'].includes(d.type)&&text(d.lot)&&safeUrl(d.url));
const views=[...document.querySelectorAll('.view')], nav=$('navigation'), menu=$('menu'), approval=$('approval'), cart=$('cart-dialog');
const search=$('catalog-search'), area=$('category'), stock=$('in-stock'), sort=$('catalog-sort');
for(const name of [...new Set(visibleProducts.map(p=>text(p.area)).filter(Boolean))].sort()){if(![...area.options].some(o=>o.value===name))area.add(new Option(name,name))}
function link(label,href,className){const a=el('a',label,className);a.href=href;return a}
// Latest means latest dated, verified, published COA for this product. Undated
// records never silently override a dated certificate.
function latestCoa(p){return publishedDocs.filter(d=>d.productId===p.id&&d.type==='COA').sort((a,b)=>(Date.parse(b.issueDate)||0)-(Date.parse(a.issueDate)||0))[0]||null}
function productImage(p,kind='vial'){
  const w=el('div',undefined,'product-image gallery-photo');
  const d=kind==='coa'?latestCoa(p):null;
  const url=kind==='vial'?safeUrl(p.image):d?safeUrl(d.image||(/\.(png|jpe?g|webp|gif)(?:[?#]|$)/i.test(d.url)?d.url:'')):null;
  if(url){const i=el('img');i.src=url;i.alt=kind==='vial'?p.name+' vial':p.name+' certificate of analysis';i.loading='lazy';w.append(i)}
  else{
    const art=el('div',undefined,'placeholder-art '+(kind==='vial'?'vial-art':'coa-art'));
    art.setAttribute('role','img');art.setAttribute('aria-label',kind==='vial'?'Illustrative Trident research vial':'Illustrative laboratory document, not a certificate');w.append(art);
    w.append(el('span',kind==='vial'?'Vial image placeholder':d?'COA image unavailable':'COA placeholder · not a certificate','image-watermark'));
  }
  return w
}
function gallery(p, initial=0){
  const shell=el('div',undefined,'product-gallery'), frame=el('div',undefined,'gallery-frame'), controls=el('div',undefined,'gallery-controls');
  let index=initial===1?1:0;
  const buttons=['Vial','COA'].map((label,i)=>{const b=el('button',label);b.type='button';b.setAttribute('aria-label','Show '+label+' image for '+p.name);b.addEventListener('click',()=>show(i));controls.append(b);return b});
  const prev=el('button','‹','gallery-arrow previous'),next=el('button','›','gallery-arrow next');
  for(const [b,label] of [[prev,'Previous image'],[next,'Next image']]){b.type='button';b.setAttribute('aria-label',label+' for '+p.name);b.addEventListener('click',()=>show(1-index))}
  const caption=el('span',undefined,'gallery-caption');caption.setAttribute('aria-live','polite');
  function show(i){index=i;frame.replaceChildren(productImage(p,i===0?'vial':'coa'),prev,next);buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));caption.textContent=(i+1)+' / 2'}
  shell.append(frame,controls,caption);show(index);return shell
}
function productCard(p){const card=el('article',undefined,'product-card');card.append(gallery(p));const body=el('div',undefined,'product-card-content');if(p.demo)body.append(el('span','Example product','demo-tag'));const a=link(p.name,'#product/'+encodeURIComponent(p.id),'product-name');const heading=el('h3');heading.append(a);body.append(heading,el('p',[text(p.format),text(p.area)].filter(Boolean).join(' · ')),link('View specifications →','#product/'+encodeURIComponent(p.id),'back-link'));card.append(body);return card}
// Curated homepage preview selection; no sales rankings are inferred.
const featuredIds=['example-01','example-02','example-03','example-10','example-21'];
function renderFeatured(){
  const section=$('most-popular'),grid=$('featured-grid');
  if(!section||!grid)return;
  const products=[...new Set(featuredIds)].map(id=>byId.get(id)).filter(Boolean);
  grid.replaceChildren(...products.map(productCard));
  section.hidden=products.length===0;
}
renderFeatured();
function updateCatalog(){const q=norm(search.value),a=area.value;let rows=visibleProducts.filter(p=>(!q||[p.name,p.id,p.identifier,p.area,p.format].map(norm).some(v=>v.includes(q)))&&(!a||p.area===a)&&(!stock.checked||p.available===true));const key=sort.value==='area'?'area':'name';rows.sort((a,b)=>text(a[key]).localeCompare(text(b[key]))*(sort.value==='name-desc'?-1:1));$('catalog-grid').replaceChildren(...rows.map(productCard));$('catalog-count').textContent=rows.length+' material'+(rows.length===1?'':'s')+(rows.some(p=>p.demo)?' · '+rows.filter(p=>p.demo).length+' examples':'');$('catalog-state').hidden=rows.length>0;$('catalog-title').textContent=visibleProducts.length?'No matching materials':'Catalog coming soon';$('catalog-message').textContent=visibleProducts.length?'Try another search or clear the filters.':'Verified product listings and documents will be available after catalog approval.'}
search.addEventListener('input',updateCatalog);area.addEventListener('change',updateCatalog);stock.addEventListener('change',updateCatalog);sort.addEventListener('change',updateCatalog);
$('clear-filters').addEventListener('click',()=>{search.value='';area.value='';stock.checked=false;sort.value='name';updateCatalog()});
document.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>{if([...area.options].some(o=>o.value===b.dataset.category))area.value=b.dataset.category;search.value='';stock.checked=false;updateCatalog();location.hash='catalog'}));
function documentLink(d){const a=link('View '+d.type+' ↗',safeUrl(d.url),'back-link');a.target='_blank';a.rel='noopener noreferrer';return a}
function updateDocuments(){
  const q=norm($('document-query').value),type=$('document-type').value;
  const rows=publishedDocs.filter(d=>(!type||d.type===type)&&(!q||norm(d.lot).includes(q)||norm(byId.get(d.productId).name).includes(q)));
  const verifiedRows=rows.map(d=>{const r=el('tr');const p=byId.get(d.productId);const first=el('td');first.append(link(p.name,'#product/'+encodeURIComponent(p.id),'back-link'));r.append(first,el('td',d.lot),el('td',d.type),el('td',text(d.issueDate)||'Not specified'));const last=el('td');last.append(documentLink(d));r.append(last);return r});
  const examples=exampleProducts.filter(p=>(!type||type==='COA')&&(!q||norm(p.name).includes(q)||norm(p.identifier).includes(q)));
  const exampleRows=examples.map(p=>{const r=el('tr');const first=el('td');first.append(link(p.name,'#product/'+encodeURIComponent(p.id)+'/coa','back-link'));r.append(first,el('td','Not assigned'),el('td','COA placeholder'),el('td','Not issued'));const last=el('td');last.append(link('View placeholder →','#product/'+encodeURIComponent(p.id)+'/coa','back-link'));r.append(last);return r});
  $('document-rows').replaceChildren(...verifiedRows,...exampleRows);
  $('document-count').textContent=rows.length+' verified · '+examples.length+' placeholders';
  $('document-empty').hidden=rows.length+examples.length>0;
  $('document-empty').querySelector('h3').textContent=publishedDocs.length||exampleProducts.length?'No matching documents':'Document library not yet populated';
  $('document-message').textContent=publishedDocs.length||exampleProducts.length?'Try a different material, lot number or document type.':'No verified certificates or safety data sheets are published in this preview.'
}
$('document-form').addEventListener('submit',e=>{e.preventDefault();updateDocuments()});$('document-type').addEventListener('change',updateDocuments);$('document-form').addEventListener('reset',()=>queueMicrotask(updateDocuments));
function renderProduct(id,initial=0){const p=byId.get(id),detail=$('product-detail');detail.replaceChildren();$('product-unavailable').hidden=!!p;detail.hidden=!p;if(!p)return;
const top=el('div',undefined,'product-detail-top'),copy=el('div');if(p.demo)copy.append(el('span','Example product · not available','demo-tag'));copy.append(el('p',text(p.area)||'Research material','eyebrow'),el('h1',p.name),el('p',[text(p.identifier),text(p.format)].filter(Boolean).join(' · '),'product-meta'),el('p',text(p.description)||'See the documented specifications and available lot records below.'),el('p','For laboratory research only. Ordering is not available in this preview.','info-banner'));const access=el('button','Request researcher access','btn primary');access.addEventListener('click',openApproval);copy.append(access);top.append(gallery(p,initial),copy);detail.append(top);
const tabs=el('div',undefined,'product-tabs'),body=el('div',undefined,'panel');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Material information');body.setAttribute('role','tabpanel');const options=['Specifications','Certificates','Safety documents'];const buttons=options.map((label,i)=>{const b=el('button',label);b.type='button';b.id='product-tab-'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls','product-tab-content');b.addEventListener('click',()=>selectTab(i));tabs.append(b);return b});body.id='product-tab-content';
function selectTab(i){buttons.forEach((b,j)=>{b.setAttribute('aria-selected',String(i===j));b.tabIndex=i===j?0:-1});body.setAttribute('aria-labelledby',buttons[i].id);body.replaceChildren();if(i===0){const list=el('dl',undefined,'spec-list');const specs=[['Compound',p.name],['Identifier',p.identifier],['Research area',p.area],['Format',p.format],['Molecular weight',p.molecularWeight],['Storage information',p.storage]];for(const [key,value] of specs){list.append(el('dt',key),el('dd',text(value)||'Not documented'))}body.append(list)}else{const kind=i===1?'COA':'SDS',docs=publishedDocs.filter(d=>d.productId===id&&d.type===kind);if(!docs.length){body.append(el('p','No verified '+kind+' documents are currently published for this material.'));if(kind==='COA'&&p.demo)body.append(el('p','The gallery shows a document image placeholder only. No certificate has been issued or uploaded.','info-banner'));return}const list=el('div',undefined,'doc-list');for(const d of docs){const row=el('div',undefined,'doc-item');row.append(el('p',d.type+' · Lot '+d.lot+(d.issueDate?' · '+d.issueDate:'')),documentLink(d));list.append(row)}body.append(list)}}
tabs.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const current=buttons.indexOf(document.activeElement);const next=(current+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;selectTab(next);buttons[next].focus()});detail.append(tabs,body);selectTab(initial===1?1:0)}

/* Research Library: authored guides, comparison frameworks and catalog-linked reference records. */
const learnData=window.TMS_LEARN||{};
const learnKinds=[['comparison','Comparative research'],['guide','Laboratory guides'],['material','Molecular reference index']];
const learnEntries=[
  ...(learnData.comparisons||[]).map(a=>({...a,kind:'comparison'})),
  ...(learnData.guides||[]).map(a=>({...a,kind:'guide'})),
  ...visibleProducts.map(p=>({id:'material-'+p.id,title:p.name,kind:'material',productId:p.id,terms:[p.name],summary:learnData.notes?.[p.name]||'Review the identity and analytical documentation associated with this material.',sections:[
    {heading:'Identity review',body:learnData.notes?.[p.name]||'Match the original literature and analytical documentation to the exact material identifier.'},
    {heading:'Evidence to document',body:'Record the structure or sequence, specific molecular form, reference identifiers and the origin of each stated attribute. Confirm that analytical results correspond to the material and lot being assessed.'},
    {heading:'Research literature',body:'Use the linked literature search to locate original studies. Review methods, controls, measured results and limitations before interpreting a finding.'}
  ],refs:[]}))
];
const learnById=new Map(learnEntries.map(a=>[a.id,a]));
const learnSearch=$('learn-search'),learnGroups=$('learn-groups'),learnFilters=[...document.querySelectorAll('[data-learn-filter]')];
let learnFilter='all';
function learnCard(a){
  const card=el('article',undefined,'learn-card');
  const label=a.kind==='comparison'?'Comparison':a.kind==='guide'?'Guide':'Reference';
  card.append(el('span',label,'learn-type'),el('h3',a.title),el('p',a.summary),link(a.kind==='material'?'Open reference →':'Read article →','#learn/'+encodeURIComponent(a.id),'back-link'));
  return card;
}
function updateLearn(){
  if(!learnGroups||!learnSearch)return;
  const q=norm(learnSearch.value);
  const matches=learnEntries.filter(a=>(learnFilter==='all'||a.kind===learnFilter)&&(!q||[a.title,a.summary,...(a.terms||[])].map(norm).some(t=>t.includes(q))));
  const sections=[];
  for(const [kind,label] of learnKinds){
    const rows=matches.filter(a=>a.kind===kind);
    if(!rows.length)continue;
    const section=el('div',undefined,'learn-group'),header=el('div',undefined,'learn-heading'),grid=el('div',undefined,'learn-card-grid');
    header.append(el('h2',label),el('span',rows.length+' '+(rows.length===1?'entry':'entries'),'learn-count'));
    grid.append(...rows.map(learnCard));section.append(header,grid);sections.push(section);
  }
  learnGroups.replaceChildren(...sections);
  $('learn-results').textContent=matches.length+' '+(matches.length===1?'reference':'references');
  $('learn-empty').hidden=matches.length>0;
}
function learnExternal(label,url){
  const href=safeUrl(url);if(!href)return null;
  const a=link(label+' ↗',href,'back-link');a.target='_blank';a.rel='noopener noreferrer';return a;
}
function renderLearn(slug){
  if(!$('learn-directory'))return;
  const isArticle=!!slug;
  $('learn-hero').hidden=isArticle;$('learn-directory').hidden=isArticle;$('learn-article').hidden=!isArticle;
  if(!isArticle){updateLearn();return}
  const detail=$('learn-detail'),entry=learnById.get(slug);detail.replaceChildren();
  if(!entry){detail.append(el('div','This reference could not be found. Return to the Research Library.','learn-empty'));return}
  const paper=el('article',undefined,'learn-paper'),sidebar=el('aside',undefined,'panel learn-sidebar');
  const kind=entry.kind==='material'?'Molecular reference':entry.kind==='guide'?'Laboratory guide':'Comparative research';
  paper.append(el('p',kind,'eyebrow'),el('h1',entry.title),el('p',entry.summary,'intro'));
  if(entry.kind==='material')paper.append(el('p','Literature-search reference only. Structural specifications and lot-specific results have not been verified by this website.','info-banner'));
  for(const section of entry.sections||[])paper.append(el('h2',section.heading),el('p',section.body));
  paper.append(el('p','For laboratory research education only. No dosing, administration or clinical recommendations.','info-banner'));
  sidebar.append(el('h3','Reference sources'));
  for(const ref of entry.refs||[]){const a=learnExternal(ref.label,ref.url);if(a)sidebar.append(a)}
  for(const term of entry.terms||[]){
    const a=learnExternal('PubMed search: '+term,'https://pubmed.ncbi.nlm.nih.gov/?term='+encodeURIComponent(term));if(a)sidebar.append(a);
  }
  sidebar.append(el('p','External literature links are starting points for independent review, not endorsements or claims of verified specifications.','mini'));
  if(entry.productId)sidebar.append(link('View material record','#product/'+encodeURIComponent(entry.productId),'btn outline'));
  sidebar.append(link('COA library','#coa','btn outline'));
  detail.append(paper,sidebar);
}
if(learnSearch)learnSearch.addEventListener('input',updateLearn);
learnFilters.forEach(b=>b.addEventListener('click',()=>{
  learnFilter=b.dataset.learnFilter;
  learnFilters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));
  updateLearn();
}));

const announcementBar=$('announcement-bar'),announcementToggle=$('announcement-toggle');
function syncAnnouncement(){
  if(announcementBar)announcementBar.hidden=!!($('account')&&!$('account').hidden)||!!cart.open;
}
if(announcementBar&&announcementToggle){
  announcementToggle.addEventListener('click',()=>{
    const paused=announcementBar.classList.toggle('is-paused');
    announcementToggle.textContent=paused?'Resume':'Pause';
    announcementToggle.setAttribute('aria-label',paused?'Resume scrolling announcements':'Pause scrolling announcements');
  });
}
cart.addEventListener('close',syncAnnouncement);
function route(){let raw=location.hash.slice(1)||'home';const slash=raw.indexOf('/');const base=slash<0?raw:raw.slice(0,slash);const active=views.some(v=>v.id===base)?base:'home';views.forEach(v=>v.hidden=v.id!==active);syncAnnouncement();nav.querySelectorAll('a').forEach(a=>{const selected=a.hash==='#'+active||(active==='product'&&a.hash==='#catalog');a.classList.toggle('active',selected);if(selected)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});nav.classList.remove('open');menu.setAttribute('aria-expanded','false');if(active==='product'){let id='';const parts=raw.slice(slash+1).split('/');try{id=decodeURIComponent(parts[0])}catch{}renderProduct(id,parts[1]==='coa'?1:0)}if(active==='catalog')updateCatalog();if(active==='coa')updateDocuments();if(active==='learn'){let slug='';try{slug=slash<0?'':decodeURIComponent(raw.slice(slash+1))}catch{}renderLearn(slug)}window.scrollTo({top:0,left:0,behavior:'instant'})}
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();const main=$('main');main.tabIndex=-1;main.focus();main.scrollIntoView({block:'start',behavior:'instant'})});window.addEventListener('hashchange',route);menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});
function openApproval(){$('approval-form').reset();$('approval-status').textContent='';approval.showModal()}
document.querySelectorAll('[data-approval]').forEach(b=>b.addEventListener('click',openApproval));approval.querySelector('.close').addEventListener('click',()=>approval.close());$('approval-form').addEventListener('submit',e=>{e.preventDefault();e.target.reset();$('approval-status').textContent='Preview complete. Nothing was submitted, stored or approved.'});
document.querySelectorAll('[data-cart]').forEach(b=>b.addEventListener('click',()=>{cart.showModal();syncAnnouncement()}));cart.querySelector('.close').addEventListener('click',()=>cart.close());$('cart-shop').addEventListener('click',()=>cart.close());
document.querySelectorAll('[data-guide]').forEach(b=>b.addEventListener('click',()=>{$('guide-panel').hidden=false;document.querySelectorAll('.guide').forEach(g=>g.hidden=g.id!==b.dataset.guide);$('guide-panel').scrollIntoView({block:'nearest'});$('guide-close').focus()}));$('guide-close').addEventListener('click',()=>{$('guide-panel').hidden=true;document.querySelector('[data-guide]').focus()});
$('contact-form').addEventListener('submit',e=>{e.preventDefault();e.target.reset();$('contact-status').textContent='Inquiry preview complete. No message was sent or saved.'});
route();
