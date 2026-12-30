'use strict';
const n=id=>document.getElementById(id);
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function applyHeroSearch(value){const q=n('query');q.value=value;q.dispatchEvent(new Event('input'));document.getElementById('medicines').scrollIntoView({behavior:reduced?'instant':'smooth'});setTimeout(()=>q.focus({preventScroll:true}),reduced?0:500)}
n('heroSearchForm').addEventListener('submit',e=>{e.preventDefault();applyHeroSearch(n('heroQuery').value)});
document.querySelectorAll('[data-popular]').forEach(b=>b.addEventListener('click',()=>{n('heroQuery').value=b.dataset.popular;applyHeroSearch(b.dataset.popular)}));
n('floatingBrowse').onclick=()=>applyHeroSearch('');
document.querySelectorAll('[data-status]').forEach(b=>b.addEventListener('click',()=>{n('availability').value=b.dataset.status;n('availability').dispatchEvent(new Event('change'));b.focus()}));
function refreshStats(e){let d=e.detail;for(const key of ['all','in','low','out'])n('stat'+key[0].toUpperCase()+key.slice(1)).textContent=d[key];n('heroStockCount').textContent=d.all;for(const k of ['in','low','out'])n('miniBar'+k[0].toUpperCase()+k.slice(1)).style.width=(d.all?d[k]/d.all*100:0)+'%';document.querySelectorAll('[data-status]').forEach(b=>{b.classList.toggle('active',b.dataset.status===d.availability);b.setAttribute('aria-pressed',String(b.dataset.status===d.availability))})}
document.addEventListener('nova-stock',refreshStats);
// Refresh from app.js after listener attaches, preserving the current filter state.
n('availability').dispatchEvent(new Event('change'));
const reveals=[...document.querySelectorAll('.quick-strip,.section-top,.stock-overview,.inventory,.credential-card,.visit-section,.faq')];
if(!reduced&&'IntersectionObserver'in window){const io=new IntersectionObserver((entries)=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('reveal-show');io.unobserve(e.target)}})},{threshold:.08});reveals.forEach((el,i)=>{el.classList.add('reveal-ready');el.style.setProperty('--delay',Math.min(i%3,2)*65+'ms');io.observe(el)})}
function progress(){const end=document.documentElement.scrollHeight-innerHeight;n('scrollProgress').style.transform='scaleX('+(end>0?scrollY/end:0)+')'}window.addEventListener('scroll',progress,{passive:true});window.addEventListener('resize',progress);progress();
if('IntersectionObserver'in window){const nav=new IntersectionObserver(entries=>{const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(visible){document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+visible.target.id))}},{rootMargin:'-25% 0px -55% 0px'});document.querySelectorAll('#home,#medicines,#credentials,#visit').forEach(el=>nav.observe(el))}
