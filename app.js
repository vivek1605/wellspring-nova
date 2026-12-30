'use strict';
const $=id=>document.getElementById(id);
const fmtDate=s=>new Date(s).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'});
const today=()=>new Date().toISOString();
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const categories=['All medicines','General medicine','Vitamins & wellness','Prescription','First aid','Personal care'];
const initial=[
['Paracetamol 500 mg','Paracetamol','Sample Pharma','General medicine','10 tablets',42,25,14,22,false],
['Cetirizine 10 mg','Cetirizine','Sample Pharma','General medicine','10 tablets',18,35,20,30,false],
['Vitamin C 500 mg','Ascorbic acid','Sample Wellness','Vitamins & wellness','15 tablets',24,55,38,50,false],
['Amoxicillin 500 mg','Amoxicillin','Sample Labs','Prescription','10 capsules',6,120,75,110,true],
['ORS sachet','Oral rehydration salts','Sample Care','General medicine','1 sachet',65,22,13,20,false],
['Pantoprazole 40 mg','Pantoprazole','Sample Labs','Prescription','10 tablets',0,95,60,85,true],
['Sterile gauze pads','Sterile cotton gauze','Sample Care','First aid','10 pieces',15,80,49,72,false],
['Vitamin D3 1000 IU','Cholecalciferol','Sample Wellness','Vitamins & wellness','30 tablets',12,160,100,145,false],
['Antiseptic solution','Povidone iodine','Sample Care','First aid','100 ml',22,115,78,105,false],
['Digital thermometer','Digital thermometer','Sample Care','First aid','1 unit',5,250,175,225,false],
['Multivitamin tablets','Multivitamin blend','Sample Wellness','Vitamins & wellness','30 tablets',9,180,110,165,false],
['Gentle hand sanitizer','Alcohol hand sanitizer','Sample Care','Personal care','100 ml',30,65,40,58,false],
['Adhesive bandages','Adhesive wound dressing','Sample Care','First aid','10 strips',0,55,32,49,false],
['Calcium + Vitamin D','Calcium carbonate & vitamin D','Sample Wellness','Vitamins & wellness','15 tablets',14,110,76,99,false],
['Petroleum jelly','Petrolatum','Sample Care','Personal care','50 g',19,80,52,72,false],
['Saline nasal spray','Sodium chloride','Sample Care','General medicine','20 ml',3,120,80,110,false]
].map((a,i)=>({id:'m'+i,name:a[0],salt:a[1],manufacturer:a[2],category:a[3],pack:a[4],qty:a[5],mrp:a[6],ptr:a[7],ptc:a[8],rx:a[9]}));
function load(){try{let d=JSON.parse(localStorage.getItem('wellspring-nova-v1'));if(d&&Array.isArray(d.items)&&typeof d.date==='string')return d}catch(e){}return {items:initial,date:'2026-12-30T06:30:00+05:30',hospital:false}}
let store=load(), draft=[], draftHospital=false, editId=null, page=1, cat=categories[0], query='', availability='all';const pageSize=6;
const state=m=>m.qty<=0?'out':m.qty<=8?'low':'in';
const statusTxt={in:'In stock',low:'Low stock',out:'Out of stock'};
const money=x=>x===''||x===null||x===undefined?'—':'₹'+Number(x).toFixed(2);
const icon=m=>m.category==='First aid'?'✚':m.category==='Vitamins & wellness'?'✳':m.category==='Personal care'?'◉':'▰';
const iconStyle=m=>m.category==='Prescription'?'prescription':m.category==='Vitamins & wellness'?'wellness':m.category==='Personal care'?'care':'';
function dates(){const date=new Date(store.date),due=new Date(date.getTime()+7*86400000),overdue=Date.now()>due.getTime();$('heroDate').textContent=fmtDate(date);$('stockDate').textContent=fmtDate(date);$('nextDate').textContent=(overdue?'Update overdue · ':'Next due ')+fmtDate(due);$('dateLabel').textContent=overdue?'Weekly update due':'Last updated';$('updatedCard').classList.toggle('overdue',overdue);$('quickCount').textContent=store.items.length}
function catButtons(){$('categories').innerHTML=categories.map(c=>'<button type="button" class="'+(cat===c?'selected':'')+'" data-cat="'+esc(c)+'" aria-pressed="'+(cat===c)+'">'+esc(c)+'</button>').join('')}
function render(){dates();catButtons();document.dispatchEvent(new CustomEvent('nova-stock',{detail:{all:store.items.length,in:store.items.filter(m=>state(m)==='in').length,low:store.items.filter(m=>state(m)==='low').length,out:store.items.filter(m=>state(m)==='out').length,availability}}));const filtered=store.items.filter(m=>(cat===categories[0]||m.category===cat)&&(availability==='all'||state(m)===availability)&&(!query||[m.name,m.salt,m.manufacturer].join(' ').toLowerCase().includes(query)));const pages=Math.max(1,Math.ceil(filtered.length/pageSize));page=Math.max(1,Math.min(page,pages));const start=(page-1)*pageSize, visible=filtered.slice(start,start+pageSize);
$('tableHead').innerHTML='<tr><th>Medicine / Generic</th><th>Manufacturer</th><th>Pack size</th><th>Quantity</th><th>Availability</th><th>MRP</th>'+(store.hospital?'<th>PTR</th><th>PTC</th>':'')+'<th><span class="sr-only">Details</span></th></tr>';
$('stockRows').innerHTML=visible.map(m=>'<tr><td><div class="medicine-name"><span class="med-icon '+iconStyle(m)+'">'+icon(m)+'</span><div><strong>'+esc(m.name)+(m.rx?' <small style="display:inline;color:#8b6b8b">Rx</small>':'')+'</strong><small>'+esc(m.salt)+'</small></div></div></td><td>'+esc(m.manufacturer)+'</td><td>'+esc(m.pack)+'</td><td class="qty">'+m.qty+'</td><td><span class="status '+state(m)+'">'+statusTxt[state(m)]+'</span></td><td>'+money(m.mrp)+'</td>'+(store.hospital?'<td>'+money(m.ptr)+'</td><td>'+money(m.ptc)+'</td>':'')+'<td><button class="view-button" data-view="'+esc(m.id)+'" aria-label="View '+esc(m.name)+' details">View</button></td></tr>').join('');
$('empty').hidden=filtered.length>0;$('results').textContent=filtered.length?'Showing '+(start+1)+'–'+Math.min(start+pageSize,filtered.length)+' of '+filtered.length+' medicines':'0 medicines';$('pageLabel').textContent=page+' / '+pages;$('prevPage').disabled=page<=1;$('nextPage').disabled=page>=pages;}
function showToast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('show'),3000)}
function openDialog(id){$(id).showModal();document.body.style.overflow='hidden'}
function closeDialog(id){$(id).close();document.body.style.overflow=''}
document.querySelectorAll('dialog').forEach(d=>{d.addEventListener('close',()=>document.body.style.overflow='');d.addEventListener('click',e=>{if(e.target===d)closeDialog(d.id)})});
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>closeDialog(b.dataset.close)));
$('query').addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();$('clearQuery').hidden=!e.target.value;page=1;render()});
$('clearQuery').addEventListener('click',()=>{$('query').value='';$('query').dispatchEvent(new Event('input'));$('query').focus()});
$('availability').addEventListener('change',e=>{availability=e.target.value;page=1;render()});
$('categories').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(b){cat=b.dataset.cat;page=1;render()}});
$('prevPage').onclick=()=>{page--;render()};$('nextPage').onclick=()=>{page++;render()};
$('resetFilters').onclick=()=>{query='';$('query').value='';$('clearQuery').hidden=true;availability='all';$('availability').value='all';cat=categories[0];page=1;render()};
$('stockRows').addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(!b)return;const m=store.items.find(x=>x.id===b.dataset.view);if(!m)return;$('medicineTitle').textContent=m.name;const fields=[['Generic / salt',m.salt],['Manufacturer',m.manufacturer],['Category',m.category],['Pack size',m.pack],['Quantity in snapshot',m.qty],['Availability',statusTxt[state(m)]],['MRP',money(m.mrp)],['Prescription',m.rx?'Required':'Confirm with pharmacist']];if(store.hospital)fields.push(['Purchase price (PTR)',money(m.ptr)],['Selling price (PTC)',money(m.ptc)]);$('medicineBody').innerHTML='<dl class="medicine-details">'+fields.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><p class="medicine-modal-note">Sample record · Updated '+esc(fmtDate(store.date))+'. The information is illustrative and is not a recommendation to take this medicine.</p>';openDialog('medicineDialog')});
const csvHeaders=['name','salt','manufacturer','category','pack','qty','mrp','ptr','ptc','rx'];
function csv(meds){return csvHeaders.join(',')+'\n'+meds.map(m=>csvHeaders.map(k=>'"'+String(m[k]??'').replace(/"/g,'""')+'"').join(',')).join('\n')}
function download(str,name){const u=URL.createObjectURL(new Blob([str],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('exportStock').onclick=()=>{const fields=store.hospital?csvHeaders:csvHeaders.filter(x=>!['ptr','ptc'].includes(x));const data=fields.join(',')+'\n'+store.items.map(m=>fields.map(k=>'"'+String(m[k]??'').replace(/"/g,'""')+'"').join(',')).join('\n');download(data,'wellspring-weekly-stock.csv');showToast('Stock CSV downloaded')};
['qrNav','qrQuick','qrVisit'].forEach(id=>$(id).onclick=()=>openDialog('qrDialog'));
$('copyLink').onclick=async()=>{try{await navigator.clipboard.writeText($('posterUrl').textContent);showToast('Website link copied')}catch(e){showToast('Copy the website URL shown on the poster.')}};
$('printQR').onclick=()=>window.print();
$('menuToggle').onclick=()=>{const nav=$('nav'),on=nav.classList.toggle('open');$('menuToggle').setAttribute('aria-expanded',String(on))};
document.querySelectorAll('#nav a').forEach(a=>a.addEventListener('click',()=>{$('nav').classList.remove('open');$('menuToggle').setAttribute('aria-expanded','false');document.querySelectorAll('#nav a').forEach(x=>x.classList.toggle('active',x===a))}));
function renderDraft(){ $('draftCount').textContent=draft.length;$('adminDate').textContent=fmtDate(store.date);$('hospitalMode').checked=draftHospital;$('adminRows').innerHTML=draft.map(m=>'<tr><td>'+esc(m.name)+'</td><td>'+esc(m.salt)+'</td><td>'+m.qty+'</td><td>'+esc(m.pack)+'</td><td><button class="admin-action" data-edit="'+esc(m.id)+'">Edit</button><button class="admin-action delete" data-delete="'+esc(m.id)+'">Remove</button></td></tr>').join('')||'<tr><td colspan="5">No draft medicines. Add a medicine or import a CSV.</td></tr>'}
function adminMsg(msg){$('adminStatus').textContent=msg}
$('adminOpen').onclick=()=>{draft=JSON.parse(JSON.stringify(store.items));draftHospital=store.hospital;editId=null;$('editForm').hidden=true;adminMsg('');renderDraft();openDialog('adminDialog')};
$('hospitalMode').onchange=e=>{draftHospital=e.target.checked};
$('downloadTemplate').onclick=()=>download(csv([initial[0]]),'wellspring-stock-template.csv');
function startEdit(m){editId=m?m.id:null;$('editTitle').textContent=m?'Edit medicine':'Add medicine';$('editForm').hidden=false;const f=$('medicineForm');f.reset();if(m){for(const key of csvHeaders){if(key==='rx')f.elements[key].checked=!!m[key];else f.elements[key].value=m[key]??''}}$('editForm').scrollIntoView({behavior:'smooth',block:'nearest'});f.elements.name.focus()}
$('addMedicine').onclick=()=>startEdit(null);
$('cancelEdit').onclick=()=>{$('editForm').hidden=true;editId=null};
$('adminRows').onclick=e=>{const edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');if(edit)startEdit(draft.find(m=>m.id===edit.dataset.edit));if(del){draft=draft.filter(m=>m.id!==del.dataset.delete);if(editId===del.dataset.delete){$('editForm').hidden=true;editId=null}renderDraft();adminMsg('Medicine removed from draft. Publish to update preview.')}};
$('medicineForm').onsubmit=e=>{e.preventDefault();const f=e.target;let m={id:editId??('m'+Date.now()+Math.random().toString(36).slice(2,6))};for(let k of csvHeaders){let el=f.elements[k];m[k]=k==='rx'?el.checked:k==='qty'?Number(el.value):['mrp','ptr','ptc'].includes(k)?(el.value===''?'':Number(el.value)):el.value.trim()}if(editId)draft=draft.map(x=>x.id===editId?m:x);else draft.push(m);$('editForm').hidden=true;editId=null;renderDraft();adminMsg('Draft saved. Publish after verifying the weekly stock.')};
function parseCSV(s){let rows=[],row=[],field='',quote=false;for(let i=0;i<s.length;i++){let c=s[i];if(c==='"'){if(quote&&s[i+1]==='"'){field+='"';i++}else quote=!quote}else if(c===','&&!quote){row.push(field);field=''}else if((c==='\n'||c==='\r')&&!quote){if(c==='\r'&&s[i+1]==='\n')i++;row.push(field);if(row.some(x=>x!==''))rows.push(row);row=[];field=''}else field+=c}if(quote)throw Error('Unclosed quotation mark in CSV.');row.push(field);if(row.some(x=>x!==''))rows.push(row);return rows}
$('csvInput').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const rows=parseCSV((await f.text()).replace(/^\uFEFF/,''));const headers=rows.shift()?.map(x=>x.trim().toLowerCase())||[];for(let k of ['name','salt','manufacturer','category','pack','qty'])if(!headers.includes(k))throw Error('Missing column: '+k);if(rows.length===0)throw Error('The CSV has no medicine rows.');if(rows.length>6000)throw Error('Demo limit: 6000 medicine rows.');const imported=rows.map((r,i)=>{const m={id:'import-'+Date.now()+'-'+i};csvHeaders.forEach(k=>m[k]=(r[headers.indexOf(k)]||'').trim());for(let k of ['name','salt','manufacturer','category','pack'])if(!m[k])throw Error('Missing '+k+' on row '+(i+2));if(!categories.includes(m.category)||m.category===categories[0])throw Error('Unknown category on row '+(i+2));m.qty=Number(m.qty);if(!Number.isInteger(m.qty)||m.qty<0||m.qty>999999)throw Error('Invalid quantity on row '+(i+2));for(let k of ['mrp','ptr','ptc']){if(m[k]!==''){m[k]=Number(m[k]);if(!Number.isFinite(m[k])||m[k]<0)throw Error('Invalid price on row '+(i+2))}}m.rx=['true','yes','1'].includes(m.rx.toLowerCase());return m});draft=imported;editId=null;$('editForm').hidden=true;renderDraft();adminMsg(imported.length+' medicines imported. Review and publish the draft.')}catch(err){adminMsg('Import failed: '+err.message)}e.target.value=''};
$('publishStock').onclick=()=>{if(!$('editForm').hidden){adminMsg('Save or cancel the open edit before publishing.');return}const next={items:draft,date:today(),hospital:draftHospital};try{localStorage.setItem('wellspring-nova-v1',JSON.stringify(next))}catch(e){adminMsg('Unable to save locally. Browser storage is full or unavailable.');return}store=next;page=1;render();closeDialog('adminDialog');showToast('Weekly stock published in this browser.');document.querySelector('#medicines').scrollIntoView({behavior:'smooth'})};
render();
