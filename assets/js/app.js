/* خَطّ — store logic */
const PRODUCTS=[
  {id:'sneaker', name:'سنيكرز خطّ ٠١', meta:'أبيض / ليموني · ٣٩–٤٥', price:2450, img:'assets/img/p1.jpg', no:'01', sizes:['39','40','41','42','43','44','45']},
  {id:'hoodie',  name:'هودي أسفلت',    meta:'أسود · قطن ٤٥٠ جم',      price:1390, img:'assets/img/p2.jpg', no:'02', sizes:['S','M','L','XL']},
  {id:'cap',     name:'كاب شبكة',      meta:'أسود / ليموني',          price:490,  img:'assets/img/p3.jpg', no:'03', sizes:['مقاس واحد']},
  {id:'tote',    name:'توت مِشوار',    meta:'كانفس تقيل · ٤٢×٣٨',    price:690,  img:'assets/img/p4.jpg', no:'04', sizes:['مقاس واحد']}
];
const KEY='khatt_cart_v1';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const money=n=>`${n.toLocaleString('en-US')} ج.م`;

let cart=[];
try{ cart=JSON.parse(localStorage.getItem(KEY))||[]; }catch(e){ cart=[]; }
const save=()=>localStorage.setItem(KEY,JSON.stringify(cart));
const count=()=>cart.reduce((s,i)=>s+i.q,0);
const total=()=>cart.reduce((s,i)=>s+i.q*i.price,0);

function addToCart(id,qty=1,size='—'){
  const p=PRODUCTS.find(x=>x.id===id); if(!p) return;
  const line=cart.find(i=>i.id===id&&i.size===size);
  if(line) line.q+=qty; else cart.push({id,q:qty,size,name:p.name,price:p.price,img:p.img});
  save(); paint(); openCart(); toast('اتضاف للسلة');
}
function paint(){
  $$('[data-cart-count]').forEach(el=>{ el.textContent=count(); if(el.classList.contains('cartbtn__n')) el.classList.toggle('on',count()>0); });
  const body=$('#drawerBody'); if(!body) return;
  if(!cart.length){ body.innerHTML='<p class="drawer__empty">السلة فاضية.<br><a href="shop.html" style="text-decoration:underline">شوف الدروب</a></p>'; }
  else body.innerHTML=cart.map((i,ix)=>`
    <div class="ci">
      <img class="ci__img" src="${i.img}" alt="">
      <div class="ci__main">
        <p class="ci__name">${i.name}</p>
        <p class="ci__meta">مقاس ${i.size}</p>
        <div class="ci__row">
          <div class="qty"><button data-dec="${ix}" aria-label="تقليل">−</button><span>${i.q}</span><button data-inc="${ix}" aria-label="زيادة">+</button></div>
          <span class="ci__price">${money(i.q*i.price)}</span>
        </div>
        <button class="ci__rm" data-rm="${ix}">إزالة</button>
      </div>
    </div>`).join('');
  const t=$('#cartTotal'); if(t) t.textContent=money(total());
}
function openCart(){
  const d=$('#drawer'),o=$('#overlay'); if(!d) return;
  d.classList.add('open'); d.setAttribute('aria-hidden','false');
  if(o){ o.hidden=false; requestAnimationFrame(()=>o.classList.add('on')); }
  document.body.style.overflow='hidden';
}
function closeCart(){
  const d=$('#drawer'),o=$('#overlay'); if(!d) return;
  d.classList.remove('open'); d.setAttribute('aria-hidden','true');
  if(o){ o.classList.remove('on'); setTimeout(()=>o.hidden=true,400); }
  document.body.style.overflow='';
}
let tT;
function toast(m){ const t=$('#toast'); if(!t) return; t.textContent=m; t.classList.add('on'); clearTimeout(tT); tT=setTimeout(()=>t.classList.remove('on'),2200); }

function item(p){
  return `<article class="item reveal">
    <a class="item__media" href="product.html?p=${p.id}" aria-label="${p.name}">
      <span class="item__no">${p.no}</span>
      <img src="${p.img}" alt="${p.name}" loading="lazy">
    </a>
    <div class="item__body">
      <a href="product.html?p=${p.id}"><h3 class="item__name">${p.name}</h3></a>
      <p class="item__meta">${p.meta}</p>
      <div class="item__row">
        <span class="item__price">${money(p.price)}</span>
        <button class="item__add" data-add="${p.id}" aria-label="أضف ${p.name}">+</button>
      </div>
    </div>
  </article>`;
}
const rail=$('#rail'); if(rail) rail.innerHTML=PRODUCTS.map(item).join('');

document.addEventListener('click',e=>{
  const add=e.target.closest('[data-add]');
  if(add){ e.preventDefault(); addToCart(add.dataset.add); return; }
  if(e.target.closest('[data-cart-open]')){ e.preventDefault(); openCart(); return; }
  if(e.target.closest('[data-cart-close]')||e.target.id==='overlay'){ closeCart(); return; }
  const inc=e.target.closest('[data-inc]'),dec=e.target.closest('[data-dec]'),rm=e.target.closest('[data-rm]');
  if(inc){ cart[+inc.dataset.inc].q++; save(); paint(); }
  if(dec){ const i=+dec.dataset.dec; cart[i].q--; if(cart[i].q<1) cart.splice(i,1); save(); paint(); }
  if(rm){ cart.splice(+rm.dataset.rm,1); save(); paint(); }
});
document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeCart(); });

const burger=$('#burger'),menu=$('#menu');
if(burger&&menu){
  burger.addEventListener('click',()=>{
    const open=menu.classList.toggle('open');
    burger.setAttribute('aria-expanded',open); menu.setAttribute('aria-hidden',!open);
    document.body.style.overflow=open?'hidden':'';
  });
  $$('#menu a').forEach(a=>a.addEventListener('click',()=>{ menu.classList.remove('open'); burger.setAttribute('aria-expanded','false'); document.body.style.overflow=''; }));
}

/* scroll-velocity skew — the signature move */
let last=0, ticking=false;
const skewEls=()=>$$('[data-skew]');
function onScrollSkew(){
  const y=window.scrollY, v=Math.max(-1,Math.min(1,(y-last)/40));
  last=y;
  skewEls().forEach((el,i)=>{
    el.style.transform=`skewY(${(v*2.2*(i%2?-1:1)).toFixed(2)}deg) scale(1.06)`;
  });
  if(!ticking){ ticking=true; requestAnimationFrame(()=>{ ticking=false; }); }
}
addEventListener('scroll',()=>{ requestAnimationFrame(onScrollSkew); },{passive:true});

const io=new IntersectionObserver(es=>{ es.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } }); },{threshold:.1});
$$('.reveal').forEach(el=>io.observe(el));

const co=$('#checkoutBtn');
if(co) co.addEventListener('click',()=>{
  if(!cart.length){ toast('السلة فاضية'); return; }
  const ref='KH-'+Math.floor(10000+Math.random()*89999);
  $('#drawerBody').innerHTML=`<div style="padding:32px 4px;text-align:center">
    <div style="width:50px;height:50px;background:var(--acid);color:#0B0B0C;display:grid;place-items:center;margin:0 auto 16px;font-size:22px">✓</div>
    <h4 style="font-family:'Baloo Bhaijaan 2',sans-serif;font-size:22px;margin:0 0 8px">تم الطلب</h4>
    <p style="font-size:13px;color:var(--grey);line-height:1.9">رقم الطلب <span dir="ltr" style="color:var(--white);font-weight:700">${ref}</span><br>هيتشحن خلال ٤٨ ساعة.</p>
    <p style="font-size:10.5px;color:var(--grey);margin-top:16px;border-top:1px solid var(--line);padding-top:12px">نسخة تجريبية — مفيش دفع حقيقي ولا شحن.</p>
  </div>`;
  cart=[]; save(); paint(); toast('تم إنشاء الطلب (تجريبي)');
});
