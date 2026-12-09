const projects=window.SITE.projects;const id=new URLSearchParams(location.search).get('project')||'fin-agent';const project=projects.find(p=>p.id===id);const $=s=>document.querySelector(s);
if(!project){$('#case-title').textContent='没有找到这个项目';$('#case-intro').textContent='请通过左上角返回作品首页。';$('.case-toolbar').hidden=true;$('.case-next').hidden=true;}else{
document.body.dataset.project=project.id;document.documentElement.classList.add('case-reader');
// Use the original toolbar position as the sticky threshold; no per-frame scroll work.
const toolbar=$('.case-toolbar');const marker=document.createElement('span');
marker.className='case-toolbar-marker';marker.setAttribute('aria-hidden','true');toolbar.before(marker);
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(([entry])=>toolbar.classList.toggle('is-stuck',entry.boundingClientRect.top<0));
 observer.observe(marker);
}else{toolbar.classList.add('is-stuck');}

document.title=project.subtitle+' — 曾文军';$('#case-category').textContent=project.category;$('#case-title').textContent=project.name;$('#case-intro').textContent=project.intro;$('#case-description').textContent=project.description;$('#case-scope').textContent=project.scope;$('#case-year').textContent=project.year;$('#page-count').textContent=project.pages.length+' 页';
const dialog=$('#image-dialog'),zoom=$('#zoom-image'),zoomContent=$('.zoom-content');let lastTrigger=null;
project.pages.forEach((p,i)=>{
 const figure=document.createElement('figure');figure.className='case-slide';figure.id='page-'+(i+1);
 const button=document.createElement('button');button.type='button';button.setAttribute('aria-label','放大：'+p.title);
 const img=document.createElement('img');const display=window.CASE_IMAGES?.[p.image];
 img.alt=p.title;img.loading=i===0?'eager':'lazy';img.decoding='async';img.fetchPriority=i===0?'high':'auto';
 img.width=display?.width||p.width||3840;img.height=display?.height||p.height||((project.id==='fin-agent'&&i===15)?4162:2160);
 button.style.setProperty('--slide-ratio',String(img.width/img.height));img.style.aspectRatio=img.width+' / '+img.height;
 if(display){img.sizes='100vw';img.srcset=display.srcSet.split(", ").filter(entry=>parseInt(entry.split(" ").pop(),10)<=1920).join(", ") || display.srcSet;img.src=display.src;}else{img.src=p.image;}
 button.append(img);
 button.addEventListener('click',()=>{lastTrigger=button;zoom.src=display?.fullSrc||p.image;zoom.alt=p.title;$('#zoom-title').textContent=p.title;zoomContent.classList.remove('expanded');$('#zoom-size').textContent='放大阅读';dialog.showModal();document.body.style.overflow='hidden';});
 const caption=document.createElement('figcaption');const title=document.createElement('span');title.textContent=p.title;const count=document.createElement('span');count.textContent=String(i+1).padStart(2,'0')+' / '+project.pages.length;caption.append(title,count);caption.className='sr-only';figure.append(button,caption);
 if(p.notes){const section=document.createElement('section');section.className='note-entry';section.id='note-'+(i+1);const heading=document.createElement('h3');heading.textContent=String(i+1).padStart(2,'0')+' · '+p.title;const note=document.createElement('p');note.textContent=p.notes;section.append(heading,note);$('#notes-content').append(section);}
 $('#case-pages').append(figure);const option=document.createElement('option');option.value=figure.id;option.textContent=(i+1)+' · '+p.title;$('#page-picker').append(option);
});
const anchorNav=$('#case-anchor-nav'),anchorLinks=$('#case-anchor-links'),navToggle=$('#case-nav-toggle'),navControl=$('.case-nav-control');
let pinned=false,preview=false,currentPage='';
const setPanel=(show)=>{
 preview=show;const open=pinned||show;
 navControl.classList.toggle('is-preview',show);
 navToggle.setAttribute('aria-expanded',String(open));
 anchorNav.setAttribute('aria-hidden',String(!open));anchorNav.inert=!open;
};
navControl.addEventListener('mouseenter',()=>setPanel(true));
navControl.addEventListener('mouseleave',()=>setPanel(false));
navControl.addEventListener('focusin',()=>setPanel(true));
navControl.addEventListener('focusout',event=>{if(!navControl.contains(event.relatedTarget))setPanel(false);});
setPanel(false);
$('#anchor-page-count').textContent=String(project.pages.length).padStart(2,'0');
const setCurrentPage=(pageId)=>{
 if(currentPage===pageId)return;currentPage=pageId;
 $('#page-picker').value=pageId;
 anchorLinks.querySelectorAll('a').forEach(link=>{
  const active=link.hash==='#'+pageId;
  if(active){link.setAttribute('aria-current','location');
   const top=link.offsetTop-anchorLinks.offsetTop;
   if((pinned||preview)&&(top<anchorLinks.scrollTop||top+link.offsetHeight>anchorLinks.scrollTop+anchorLinks.clientHeight)) anchorLinks.scrollTop=Math.max(0,top-anchorLinks.clientHeight/2);
  }else link.removeAttribute('aria-current');
 });
};
project.pages.forEach((page,index)=>{
 const link=document.createElement('a');link.href='#page-'+(index+1);
 const number=document.createElement('span');number.textContent=String(index+1).padStart(2,'0');
 const label=document.createElement('span');label.textContent=page.title;
 link.append(number,label);anchorLinks.append(link);
 link.addEventListener('click',event=>{
  event.preventDefault();const pageId=link.hash.slice(1);
  if(!pinned)setPanel(false);
  document.getElementById(pageId).scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  history.replaceState(null,'','#'+pageId);setCurrentPage(pageId);
 });
});
const pinPanel=(value)=>{
 const readingPage=document.getElementById(currentPage);
 const wasReading=readingPage&&readingPage.getBoundingClientRect().top<innerHeight;
 pinned=value;document.body.classList.toggle('case-nav-pinned',pinned);
 navToggle.setAttribute('aria-pressed',String(pinned));navToggle.setAttribute('aria-label',pinned?'收起项目目录':'固定项目目录');
 setPanel(false);
 document.querySelectorAll('.case-slide img').forEach(img=>img.sizes=pinned?'(max-width: 700px) 100vw, calc(100vw - 360px)':'100vw');
 requestAnimationFrame(()=>{measurePages();if(wasReading){if(pinned&&innerWidth<=700)navControl.scrollIntoView({block:'start',behavior:'instant'});else readingPage.scrollIntoView({block:'start',behavior:'instant'});}syncCurrentPage();});
};
navToggle.addEventListener('click',()=>pinPanel(!pinned));
document.addEventListener('keydown',event=>{if(event.key==='Escape'){if(pinned)pinPanel(false);setPanel(false);}});
let anchorFrame=0,pageOffsets=[];
const measurePages=()=>{const y=window.scrollY;pageOffsets=Array.from(document.querySelectorAll('.case-slide'),slide=>({id:slide.id,top:slide.getBoundingClientRect().top+y}));};
const syncCurrentPage=()=>{
 if(anchorFrame)return;
 anchorFrame=requestAnimationFrame(()=>{
  anchorFrame=0;const threshold=window.scrollY+parseFloat(getComputedStyle(document.body).getPropertyValue('--case-toolbar-height'))+window.innerHeight*.22;
  let current='page-1';pageOffsets.forEach(slide=>{if(slide.top<=threshold)current=slide.id;});
  setCurrentPage(current);
 });
};
new ResizeObserver(()=>{measurePages();syncCurrentPage();}).observe($('#case-pages'));
window.addEventListener('scroll',syncCurrentPage,{passive:true});
window.addEventListener('resize',()=>{measurePages();syncCurrentPage();},{passive:true});
measurePages();
setCurrentPage('page-1');
$('#page-picker').addEventListener('change',e=>{const target=document.getElementById(e.target.value);target.scrollIntoView({behavior:'instant'});history.replaceState(null,'','#'+target.id);setCurrentPage(target.id);});
const hasNotes=project.pages.some(p=>p.notes);$('#notes-toggle').hidden=!hasNotes;

// Track the real toolbar height, including its wrapped mobile layout.
const syncToolbarHeight=()=>document.body.style.setProperty('--case-toolbar-height',Math.ceil(toolbar.getBoundingClientRect().height)+'px');
syncToolbarHeight();
if('ResizeObserver' in window){new ResizeObserver(syncToolbarHeight).observe(toolbar);}
else{window.addEventListener('resize',syncToolbarHeight,{passive:true});}

const notesDialog=$('#notes-dialog');
$('#notes-toggle').addEventListener('click',()=>{notesDialog.showModal();document.body.style.overflow='hidden';const current=$('#page-picker').value.replace('page-','note-');const entry=document.getElementById(current);$('#notes-content').scrollTop=entry?entry.offsetTop:0;});
$('#notes-close').addEventListener('click',()=>notesDialog.close());
notesDialog.addEventListener('close',()=>{document.body.style.overflow='';$('#notes-toggle').focus({preventScroll:true});});
$('#zoom-close').addEventListener('click',()=>dialog.close());$('#zoom-size').addEventListener('click',()=>{const expanded=zoomContent.classList.toggle('expanded');$('#zoom-size').textContent=expanded?'适应窗口':'放大阅读';zoomContent.scrollTop=0;zoomContent.scrollLeft=0;});dialog.addEventListener('close',()=>{document.body.style.overflow='';zoom.removeAttribute('src');lastTrigger?.focus({preventScroll:true});});
const next=projects[(projects.indexOf(project)+1)%projects.length];$('#next-project').href='case.html?project='+next.id;$('#next-project').textContent=next.name;
const initial=location.hash&&document.getElementById(location.hash.slice(1));if(initial){
 $('#page-picker').value=initial.id;
 const alignInitialPage=()=>requestAnimationFrame(()=>{syncToolbarHeight();$('#page-picker').dispatchEvent(new Event('change'));});
 if(document.readyState==='complete'){alignInitialPage();}else{window.addEventListener('load',alignInitialPage,{once:true});}
}
}
