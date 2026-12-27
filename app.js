const $=s=>document.querySelector(s),KEY='mgstock',PK='mgpin';
let data=JSON.parse(localStorage.getItem(KEY)||'[]'),cat='phone',tab='stock';
const F={phone:[['name','ยี่ห้อ / รุ่น'],['imei','IMEI / ซีเรียล'],['spec','ความจุ / สี'],['cond','สภาพ / ตำหนิ'],['batt','แบต %','number']],
game:[['type','ประเภท',['ไอดีเกม','ไอเทม','M']],['game','ชื่อเกม / เซิร์ฟ'],['name','รายละเอียดสินค้า'],['qty','จำนวน (M หรือชิ้น)','number'],['login','ข้อมูลไอดี (ล็อกอิน / อีเมลผูก)','area']]};
const COMMON=[['cost','ทุนรวม (บาท)','number'],['price','ราคาขายรวม (บาท)','number'],['seller','ซื้อมาจาก'],['buyer','ขายให้'],['date','วันที่ซื้อ','date'],['note','บันทึกเพิ่มเติม','area']];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=n=>(+n||0).toLocaleString('th-TH',{maximumFractionDigits:2});
const today=()=>new Date().toLocaleDateString('sv');
const save=d=>{try{localStorage.setItem(KEY,JSON.stringify(d));data=d;return true}catch{alert('พื้นที่เต็ม บันทึกไม่ได้ ลองลบรูปหรือรายการเก่า');return false}};
const hash=s=>{let h=5381;for(const c of 'cat'+s)h=(h*33^c.charCodeAt(0))>>>0;return String(h)};
function show(id){for(const s of ['login','stock'])$('#'+s).hidden=s!==id;scrollTo(0,0)}
function login(){const n=!localStorage.getItem(PK);$('#lf').reset();$('#p1').placeholder=n?'ตั้งรหัสใหม่ (อย่างน้อย 4 ตัว)':'ใส่รหัสเข้าสู่ระบบ';$('#p2').hidden=!n;$('#lb').textContent=n?'ตั้งรหัสและเข้าใช้งาน':'เข้าสู่ระบบ';show('login')}
$('#lf').onsubmit=e=>{e.preventDefault();const a=$('#p1').value,old=localStorage.getItem(PK);
if(!old){if(a!==$('#p2').value)return alert('รหัสสองช่องไม่ตรงกัน');localStorage.setItem(PK,hash(a))}else if(hash(a)!==old)return alert('รหัสไม่ถูกต้อง');pick(cat);show('stock')};
function pick(c){cat=c;document.querySelectorAll('.pick').forEach(b=>{b.classList.toggle('on',b.dataset.cat===c);b.setAttribute('aria-pressed',b.dataset.cat===c)});setTab('stock')}
document.querySelectorAll('.pick').forEach(b=>b.onclick=()=>pick(b.dataset.cat));
$('#out').onclick=login;
$('#chg').onclick=()=>{if(hash(prompt('รหัสเดิม')||'')!==localStorage.getItem(PK))return alert('รหัสเดิมไม่ถูกต้อง');localStorage.removeItem(PK);login()};
function setTab(t){tab=t;$('#q').value='';$('#st').value='';document.querySelectorAll('#tabs button').forEach(b=>b.className=b.dataset.t===t?'on':'');render()}
$('#tabs').onclick=e=>{if(e.target.dataset.t)setTab(e.target.dataset.t)};
function card(x){const sold=tab!=='buy'&&x.sold,btn=`<button class="alt" data-a="edit" data-id="${x.id}">แก้ไข</button><button class="del" data-a="del" data-id="${x.id}">ลบ</button>`;
if(x.exp)return `<div class="item"><div><b>${esc(x.name)}</b><small>${esc(x.date)}</small><b>฿${num(x.cost)}</b><div class="row">${btn}</div></div></div>`;
return `<div class="item">${x.photo?`<img src="${esc(x.photo)}" alt="">`:''}<div><b>${esc(x.name||x.game||'ไม่มีชื่อ')}</b>
<small>${esc((cat==='phone'?[x.imei,x.spec,x.cond,x.batt&&'แบต '+x.batt+'%']:[x.type,x.game,x.qty&&'จำนวน '+num(x.qty),x.login]).concat(x.note).filter(Boolean).join('\n'))}</small>
<b>ทุน ฿${num(x.cost)} / ${x.sold?'ขายได้':'ตั้งขาย'} ฿${num(x.price)}</b>
<small>${tab==='sale'?'ขายเมื่อ '+esc(x.sold)+(x.buyer?' ให้ '+esc(x.buyer):'')+' กำไร ฿'+num(x.price-x.cost):'ซื้อเมื่อ '+esc(x.date)+(x.seller?' จาก '+esc(x.seller):'')}</small>
<span class="tag">${x.sold?'ขายแล้ว':'อยู่ในสต๊อก'}</span><div class="row">${sold?'':x.sold?'':`<button data-a="sell" data-id="${x.id}">ขาย</button>`}${btn}</div></div></div>`}
function render(){const mine=data.filter(x=>x.cat===cat),all=mine.filter(x=>!x.exp),ex=mine.filter(x=>x.exp),inn=all.filter(x=>!x.sold),sold=all.filter(x=>x.sold);
const total=(a,f)=>a.reduce((s,x)=>s+f(x),0),profit=total(sold,x=>(+x.price||0)-(+x.cost||0)),spent=total(ex,x=>+x.cost||0);
const box=(l,v,n)=>`<div>${l}<b>${v}</b>${n}</div>`;
$('#sum').innerHTML=box('คงเหลือ',inn.length+(cat==='phone'?' เครื่อง':' รายการ'),'ยังไม่ขาย')+box('ต้นทุนคงเหลือ','฿'+num(total(inn,x=>+x.cost||0)),'ของในสต๊อก')+box('ยอดขายสะสม','฿'+num(total(sold,x=>+x.price||0)),'ที่บันทึกแล้ว')+box('กำไรจากการขาย','฿'+num(profit),spent?'หักค่าใช้จ่ายแล้ว ฿'+num(profit-spent):'ยังไม่หักค่าใช้จ่าย');
const q=$('#q').value.toLowerCase(),st=$('#st').value;$('#st').hidden=tab!=='stock';
let list=tab==='exp'?ex:tab==='sale'?sold:tab==='buy'?all:all.filter(x=>!st||(st==='sold')===!!x.sold);
list=list.filter(x=>Object.entries(x).some(([k,v])=>k!=='photo'&&String(v).toLowerCase().includes(q))).sort((a,b)=>{const k=tab==='sale'?'sold':'date';return String(b[k]).localeCompare(String(a[k]))||b.id-a.id});
$('#add').hidden=tab==='sale';$('#add').textContent=tab==='exp'?'+ เพิ่มค่าใช้จ่าย':cat==='phone'?'+ เพิ่มมือถือ':'+ เพิ่มสินค้าเกม';
$('#count').textContent={stock:'รายการสต๊อก',buy:'ประวัติซื้อ',sale:'ประวัติขาย',exp:'ค่าใช้จ่าย'}[tab]+' ('+list.length+')';
$('#list').innerHTML=list.map(card).join('')||'<p style="margin-top:12px">ยังไม่มีรายการ</p>'}
function expense(x){open(x?'แก้ไขค่าใช้จ่าย':'เพิ่มค่าใช้จ่าย',field(['name','รายการ'],x?.name)+field(['cost','จำนวนเงิน (บาท)','number'],x?.cost)+field(['date','วันที่','date'],x?.date||today()),d=>{
if(!d.name||d.cost==='')return alert('กรอกรายการและจำนวนเงิน');const n={id:Date.now(),...x,...d,cat,exp:true};
if(save(x?data.map(y=>y===x?n:y):[...data,n])){$('#dlg').close();render()}})}
$('#q').oninput=$('#st').onchange=render;
const field=([k,l,t],v='')=>`<label>${l}${Array.isArray(t)?`<select name="${k}">${t.map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}</select>`:t==='area'?`<textarea name="${k}">${esc(v)}</textarea>`:`<input name="${k}" type="${t||'text'}" ${t==='number'?'step="any" min="0"':''} value="${esc(v)}">`}</label>`;
function open(title,html,done){const f=$('#f');f.innerHTML=`<h2>${title}</h2>${html}<button>บันทึก</button><button type="button" class="alt" id="x">ยกเลิก</button>`;
$('#x').onclick=()=>$('#dlg').close();f.onsubmit=e=>{e.preventDefault();done(Object.fromEntries(new FormData(f)),f)};$('#dlg').showModal()}
const shrink=file=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,600/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);ok(c.toDataURL('image/jpeg',.7))};i.onerror=no;i.src=URL.createObjectURL(file)});
function edit(x){const isNew=!x;x=x||{id:Date.now(),cat,date:today()};
open(isNew?'เพิ่มสินค้า':'แก้ไขสินค้า',[...F[cat],...COMMON].map(d=>field(d,x[d[0]])).join('')+'<label>รูปสินค้า<input type="file" id="ph" accept="image/*"></label>',async d=>{
delete d.undefined;const n={...x,...d},p=$('#ph').files[0];if(p)try{n.photo=await shrink(p)}catch{return alert('เปิดรูปนี้ไม่ได้')}
if(save(isNew?[...data,n]:data.map(y=>y.id===x.id?n:y))){$('#dlg').close();render()}})}
function sell(x){const q=+x.qty||1;
open('ขายสินค้า',(q>1?field(['n','จำนวนที่ขาย (มี '+num(q)+')','number'],q):'')+field(['price','ราคาที่ขายได้ (บาท)','number'],x.price)+field(['buyer','ขายให้'],x.buyer)+field(['sold','วันที่ขาย','date'],today()),d=>{
const n=q>1?+d.n:q;if(!(n>0&&n<=q)||d.price===''||!d.sold)return alert('กรอกจำนวน ราคา และวันที่ให้ถูกต้อง');delete d.n;let next;
if(n<q){const c=Math.round((+x.cost||0)*n/q*100)/100,left=+(q-n).toFixed(4);
next=data.map(y=>y.id===x.id?{...x,qty:left,cost:+((+x.cost||0)-c).toFixed(2),price:x.price?+(x.price*left/q).toFixed(2):''}:y).concat({...x,...d,id:Date.now(),qty:n,cost:c})}
else next=data.map(y=>y.id===x.id?{...x,...d}:y);
if(save(next)){$('#dlg').close();render()}})}
$('#add').onclick=()=>tab==='exp'?expense():edit();
$('#list').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=data.find(y=>y.id==b.dataset.id);
if(b.dataset.a==='edit')(x.exp?expense:edit)(x);else if(b.dataset.a==='sell')sell(x);else if(confirm('ลบรายการนี้?')&&save(data.filter(y=>y!==x)))render()};
$('#exp').onclick=()=>{const backup=JSON.stringify(data);if(window.AndroidStock){window.AndroidStock.saveBackup(backup,'stock-backup-'+today()+'.json');return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([backup],{type:'application/json'}));a.download='stock-backup-'+today()+'.json';a.click()};
$('#imp').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!Array.isArray(d)||!d.every(x=>x&&Number.isFinite(x.id)&&F[x.cat]))throw 0;
if(confirm('แทนที่ข้อมูลปัจจุบันด้วยไฟล์สำรอง?')&&save(d))alert('กู้คืนแล้ว')}catch{alert('ไฟล์สำรองไม่ถูกต้อง')}e.target.value=''};
let ip;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e});
$('#inst').onclick=()=>{if(ip){ip.prompt();ip=null}else alert('Android (Chrome): เมนู ⋮ > ติดตั้งแอป\niPhone (Safari): ปุ่มแชร์ > เพิ่มไปยังหน้าจอโฮม')};
if(matchMedia('(display-mode: standalone)').matches||window.AndroidStock||location.protocol==='file:')$('#inst').hidden=true;
if(location.protocol!=='file:'&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
login();
