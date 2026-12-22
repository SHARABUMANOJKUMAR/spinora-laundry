"use strict";
/* Spinora by Shaivika Groups — B2C + C2C + B2B laundry marketplace with localStorage pilot state. */
const LS_KEY = "shaivika_laundry_v1";

const SERVICES = [
  { id:"wash-fold", name:"Wash & Fold", unit:"kg", price:99, turnaround:"24 hours", desc:"Everyday clothes washed, dried and neatly folded.", features:["Free pickup & delivery above ₹499","Item-count tagged bags","24-hour turnaround"] },
  { id:"wash-iron", name:"Wash & Iron", unit:"kg", price:149, turnaround:"24–36 hours", desc:"Washed and steam-ironed, ready to wear.", features:["Steam iron finish","Hanger or fold packing","24–36 hour turnaround"] },
  { id:"dry-clean", name:"Dry Clean", unit:"piece", price:199, turnaround:"48 hours", desc:"Suits, sarees, jackets and delicate garments.", features:["Delicate garment care","Condition photo at pickup","48-hour turnaround"] },
  { id:"premium", name:"Premium Care", unit:"kg", price:249, turnaround:"36 hours", desc:"Wash, iron, stain care and premium packing.", features:["Stain treatment included","Premium packing","Priority processing"] },
];
const EXPRESS_MULTIPLIER = 1.5;
const DELIVERY_FEE = 60;           // two-way, per business plan
const FREE_DELIVERY_ABOVE = 499;
const PARTNER_SHARE = 0.70;        // ₹210 of ₹300 in the plan
const RIDER_PER_LEG = 30;          // ₹60 two-way split across legs
const AREAS = ["HSR Layout Sector 1","HSR Layout Sector 2","HSR Layout Sector 3","HSR Layout Sector 6","HSR Layout Sector 7","27th Main, HSR Layout","Agara, HSR Layout","Parangi Palaya, HSR Layout"];
const SLOTS = ["07:00–09:00","09:00–11:00","11:00–13:00","15:00–17:00","17:00–19:00","19:00–21:00"];

const B2B_TIERS = [ {min:100, off:.25, label:"25% volume discount (100+ kg)"}, {min:50, off:.20, label:"20% volume discount (50+ kg)"}, {min:20, off:.15, label:"15% volume discount (20+ kg)"} ];
const STATUS_FLOW = ["BOOKED","MATCHED","PICKED_UP","PROCESSING","READY","OUT_FOR_DELIVERY","DELIVERED"];
const STATUS_LABEL = { BOOKED:"Booked", MATCHED:"Matched to laundry", PICKED_UP:"Picked up", PROCESSING:"Washing & processing", READY:"Ready for delivery", OUT_FOR_DELIVERY:"Out for delivery", DELIVERED:"Delivered", REJECTED:"Rejected — rematching" };
const STEP_DEFS = [
  { key:"BOOKED", title:"Book", desc:"Order placed, pickup slot confirmed." },
  { key:"MATCHED", title:"Match", desc:"Nearest HSR Layout laundry partner assigned." },
  { key:"PICKED_UP", title:"Pick up", desc:"Rider collects your bag with OTP handover." },
  { key:"PROCESSING", title:"Process", desc:"Laundry confirms items and starts washing." },
  { key:"READY", title:"Return", desc:"Ready — rider brings your clothes back." },
  { key:"DELIVERED", title:"Close", desc:"You verify with OTP. Order closed." },
];

function seedState(){
  const now = Date.now();
  const partners = [
    { id:"LP1", name:"FreshKart Laundry — Sector 1", area:"HSR Layout Sector 1", rating:4.8, reviews:214, distanceKm:0.8, priceFactor:1.0, capacity:120, active:true, turnaround:"24h", b2bReady:true,
      reviewList:[{name:"Ananya R.",stars:5,text:"Shirts came back crisp, folded neatly. My regular now."},{name:"Vikram S.",stars:5,text:"Pickup on time, tracking updates at every step."}] },
    { id:"LP2", name:"WashNest Studio — 27th Main", area:"27th Main, HSR Layout", rating:4.7, reviews:167, distanceKm:1.4, priceFactor:1.05, capacity:90, active:true, turnaround:"24h", b2bReady:true,
      reviewList:[{name:"Meera K.",stars:5,text:"Dry clean saree handled with real care."},{name:"Rohit D.",stars:4,text:"Slightly premium price, quality justifies it."}] },
    { id:"LP3", name:"PressPoint Care — Sector 6", area:"HSR Layout Sector 6", rating:4.6, reviews:98, distanceKm:2.1, priceFactor:0.95, capacity:70, active:true, turnaround:"36h", b2bReady:false,
      reviewList:[{name:"Sana P.",stars:5,text:"Best budget option near Sector 6."},{name:"Arun V.",stars:4,text:"Good wash, delivery took a few extra hours once."}] },
    { id:"LP4", name:"AquaClean Laundromat — Agara", area:"Agara, HSR Layout", rating:4.5, reviews:61, distanceKm:2.6, priceFactor:0.9, capacity:60, active:false, turnaround:"48h", b2bReady:false,
      reviewList:[{name:"Divya N.",stars:4,text:"Decent wash at the lowest price."}] },
  ];
  const businesses = [
    { id:"BIZ1", name:"GreenLeaf PG & Hostels", type:"PG / Hostel", contact:"Kavitha Menon", phone:"98XXXXXX44", area:"HSR Layout Sector 2", gst:"29AAECG1234F1Z5", schedule:"Weekly — Mon & Thu", monthlyKg:180, partnerId:"LP1", contractStatus:"ACTIVE", createdAt: now-20*864e5 },
    { id:"BIZ2", name:"Café Aroma — 27th Main", type:"Restaurant", contact:"Nikhil Rao", phone:"98XXXXXX07", area:"27th Main, HSR Layout", gst:"29AAJCA5678K1Z2", schedule:"Daily", monthlyKg:90, partnerId:"LP2", contractStatus:"PENDING", createdAt: now-3*864e5 },
  ];
  const riders = [
    { id:"DP1", name:"Ravi Kumar", area:"HSR Layout Sectors 1–3", active:true },
    { id:"DP2", name:"Imran Shaikh", area:"HSR Layout Sectors 6–7", active:true },
    { id:"DP3", name:"Deepak Nair", area:"Agara & 27th Main", active:true },
  ];
  function mk(n, patch){
    const base = { id:"LOD-"+(2400+n), createdAt: now - n*36e5, customer:"Priya Sharma", phone:"98XXXXXX21", address:"HSR Layout Sector 2, Bengaluru", area:"HSR Layout Sector 2", serviceId:"wash-fold", qty:3, express:false, slotDate: todayStr(), slot:"09:00–11:00", pickupOtp:"4821", deliveryOtp:"7395", partnerId:"LP1", riderId:"DP1", status:"BOOKED", weight:null, items:null, readyBy:null, rating:null, model:"B2C", businessId:null, recurring:null, history:[{s:"BOOKED", t:now-n*36e5}] };
    return Object.assign(base, patch||{});
  }
  const orders = [
    mk(1,{ customer:"Priya Sharma", status:"BOOKED", partnerId:null, riderId:null, pickupOtp:"4821", deliveryOtp:"7395" }),
    mk(2,{ customer:"Arjun Mehta", serviceId:"wash-iron", qty:4, status:"MATCHED", partnerId:"LP1", riderId:"DP1", pickupOtp:"6150", deliveryOtp:"2084", address:"27th Main, HSR Layout", area:"27th Main, HSR Layout" }),
    mk(3,{ customer:"Sneha Reddy", serviceId:"dry-clean", qty:3, status:"PROCESSING", partnerId:"LP2", riderId:"DP3", weight:2.4, items:3, pickupOtp:"9273", deliveryOtp:"5540", address:"HSR Layout Sector 6, Bengaluru", area:"HSR Layout Sector 6" }),
    mk(4,{ customer:"Kiran Patil", serviceId:"wash-fold", qty:5, status:"READY", partnerId:"LP1", riderId:"DP2", weight:5.1, items:18, readyBy:"Today 18:00", pickupOtp:"3318", deliveryOtp:"8662", address:"HSR Layout Sector 7, Bengaluru", area:"HSR Layout Sector 7" }),
    mk(5,{ customer:"Divya Nair", serviceId:"premium", qty:2, status:"DELIVERED", partnerId:"LP2", riderId:"DP1", weight:2.0, items:9, rating:5, pickupOtp:"1047", deliveryOtp:"9903", address:"Agara, HSR Layout, Bengaluru", area:"Agara, HSR Layout" }),
    mk(6,{ customer:"Rahul Verma", serviceId:"wash-fold", qty:3, status:"PICKED_UP", partnerId:"LP3", riderId:"DP2", pickupOtp:"7751", deliveryOtp:"4420", address:"HSR Layout Sector 3, Bengaluru", area:"HSR Layout Sector 3" }),
    mk(7,{ customer:"Sneha Reddy", serviceId:"wash-iron", qty:4, status:"MATCHED", partnerId:"LP2", riderId:"DP1", model:"C2C", pickupOtp:"5519", deliveryOtp:"3307", address:"27th Main, HSR Layout", area:"27th Main, HSR Layout" }),
    mk(8,{ customer:"GreenLeaf PG & Hostels", serviceId:"wash-fold", qty:45, status:"PROCESSING", partnerId:"LP1", riderId:"DP2", model:"B2B", businessId:"BIZ1", recurring:"Weekly — Mon & Thu", weight:44.6, items:132, pickupOtp:"9012", deliveryOtp:"6648", address:"HSR Layout Sector 2, Bengaluru", area:"HSR Layout Sector 2" }),
    mk(9,{ customer:"GreenLeaf PG & Hostels", serviceId:"wash-fold", qty:38, status:"DELIVERED", partnerId:"LP1", riderId:"DP1", model:"B2B", businessId:"BIZ1", recurring:"Weekly — Mon & Thu", weight:37.8, items:110, rating:5, pickupOtp:"2284", deliveryOtp:"7719", address:"HSR Layout Sector 2, Bengaluru", area:"HSR Layout Sector 2" }),
  ];
  orders.forEach(o=>{ const idx = STATUS_FLOW.indexOf(o.status); o.history = STATUS_FLOW.slice(0, idx+1).map((s,i)=>({s, t:o.createdAt + i*18e5})); o.total = priceOrder(o).total; });
  const complaints = [
    { id:"CMP-101", orderId:"LOD-2405", customer:"Divya Nair", text:"One shirt came back with a light crease line. Resolved with free re-press.", status:"RESOLVED", createdAt: now-864e5 },
    { id:"CMP-102", orderId:"LOD-2404", customer:"Kiran Patil", text:"Pickup rider reached 20 minutes late.", status:"OPEN", createdAt: now-36e5 },
  ];
  return { partners, riders, orders, complaints, businesses, seq: 2410 };
}

function ensureShape(s){
  const seed = seedState();
  if(!s.businesses) s.businesses = seed.businesses;
  (s.partners||[]).forEach(p=>{ const sp = seed.partners.find(x=>x.id===p.id); if(sp){ ["reviews","distanceKm","priceFactor","b2bReady","reviewList"].forEach(k=>{ if(p[k]===undefined) p[k]=sp[k]; }); } });
  (s.orders||[]).forEach(o=>{ if(!o.model) o.model="B2C"; if(o.businessId===undefined) o.businessId=null; if(o.recurring===undefined) o.recurring=null; });
  return s;
}
function loadState(){
  try { const raw = localStorage.getItem(LS_KEY); if(raw){ const s = JSON.parse(raw); if(s && s.orders) return ensureShape(s); } } catch(e){}
  const s = seedState(); saveState(s); return s;
}
function saveState(s){ try{ localStorage.setItem(LS_KEY, JSON.stringify(s)); }catch(e){} }
let DB = loadState();

/* ---------- helpers ---------- */
const $ = (sel, el) => (el||document).querySelector(sel);
const $$ = (sel, el) => Array.from((el||document).querySelectorAll(sel));
const esc = s => String(s==null?"":s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
function todayStr(){ const d=new Date(); return d.toISOString().slice(0,10); }
function tomorrowStr(){ const d=new Date(Date.now()+864e5); return d.toISOString().slice(0,10); }
function fmtDate(ds){ try{ return new Date(ds+"T00:00:00").toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"}); }catch(e){ return ds; } }
function fmtTime(ts){ try{ return new Date(ts).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}); }catch(e){ return ""; } }
function serviceOf(id){ return SERVICES.find(s=>s.id===id) || SERVICES[0]; }
function partnerOf(id){ try{ return DB.partners.find(p=>p.id===id); }catch(e){ return undefined; } }
function riderOf(id){ return DB.riders.find(r=>r.id===id); }
function b2bDiscount(qty){ const t = B2B_TIERS.find(x=>qty>=x.min); return t || {off:0,label:""}; }
function unitPriceFor(o){
  const svc = serviceOf(o.serviceId);
  let p = svc.price;
  if(o.model==="C2C" && o.partnerId){ const pt = partnerOf(o.partnerId); if(pt && pt.priceFactor) p = Math.round(p * pt.priceFactor); }
  return p;
}
function priceOrder(o){
  const svc = serviceOf(o.serviceId);
  const unitPrice = unitPriceFor(o);
  let base = unitPrice * o.qty;
  if(o.express) base = Math.round(base * EXPRESS_MULTIPLIER);
  let discount = 0, discountLabel = "";
  if(o.model==="B2B"){ const d = b2bDiscount(o.qty); discount = Math.round(base * d.off); discountLabel = d.label; base -= discount; }
  const freeAbove = o.model==="B2B" ? 999 : FREE_DELIVERY_ABOVE;
  const fee = o.model==="B2B" ? 120 : DELIVERY_FEE;
  const delivery = base >= freeAbove ? 0 : fee;
  const couponAmt = Math.min(o.couponAmt||0, base + delivery);
  return { base, delivery, total: base + delivery - couponAmt, unit: svc.unit, unitPrice, discount, discountLabel, freeAbove, couponAmt };
}
const MODEL_LABEL = { B2C:"B2C • Spinora service", C2C:"C2C • Chosen partner", B2B:"B2B • Business" };
const COUPONS = { SPINORA50:{label:"₹50 off first order (min ₹299)", amt:o=> (priceOrder({...o,couponAmt:0}).base>=299?50:0)}, FRESH10:{label:"10% off (max ₹120)", amt:o=> Math.min(120, Math.round(priceOrder({...o,couponAmt:0}).base*0.10))} };
const PACKS = [
  { id:"starter", name:"Starter Pack", kg:12, price:999, note:"For singles & PG rooms" },
  { id:"family", name:"Family Pack", kg:25, price:1899, note:"For couples & small families" },
  { id:"pro", name:"Pro Pack", kg:50, price:3499, note:"For families & shared flats" },
];
function modelBadge(o){ return o && o.model ? `<span class="badge model-${o.model}">${esc(MODEL_LABEL[o.model]||o.model)}</span>` : ""; }
function businessOf(id){ return (DB.businesses||[]).find(b=>b.id===id); }
function favPartnerId(){ try{ return localStorage.getItem("spinora_fav_partner")||""; }catch(e){ return ""; } }
function setFavPartner(id){ try{ localStorage.setItem("spinora_fav_partner", id||""); }catch(e){} }
function starsHtml(rating){ const full = Math.round(rating); return `<span class="stars" aria-label="Rated ${rating} of 5">${[1,2,3,4,5].map(n=>`<span class="${n<=full?"on":""}">★</span>`).join("")}</span>`; }
function economics(o){
  const p = priceOrder(o);
  const partnerPayout = Math.round(p.base * PARTNER_SHARE);
  const riderPayout = DELIVERY_FEE; // platform covers two-way logistics
  const platform = p.total - partnerPayout - riderPayout;
  return { ...p, partnerPayout, riderPayout, platform };
}
function newOtp(){ return String(Math.floor(1000 + Math.random()*9000)); }
function setStatus(order, status){
  order.status = status;
  order.history = order.history || [];
  order.history.push({ s: status, t: Date.now() });
  saveState(DB);
}
function matchPartner(area){
  const act = DB.partners.filter(p=>p.active);
  return act.find(p=>p.area===area) || act[0] || null;
}
function assignRider(area){
  const act = DB.riders.filter(r=>r.active);
  return act[Math.floor(Math.random()*act.length)] || null;
}
function toast(msg, kind){
  const wrap = $("#toastWrap"); if(!wrap) return;
  const el = document.createElement("div");
  el.className = "toast" + (kind ? " "+kind : "");
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(()=>{ el.remove(); }, 4200);
}
function badge(status){ return `<span class="badge st-${status}">${esc(STATUS_LABEL[status]||status)}</span>`; }
function orderMeta(o){
  const svc = serviceOf(o.serviceId); const p = priceOrder(o);
  return `<div class="meta-grid">
    <span>Service<br><b>${esc(svc.name)}</b></span>
    <span>Quantity<br><b>${o.qty} ${svc.unit}${o.express?" • Express":""}</b></span>
    <span>Pickup<br><b>${fmtDate(o.slotDate)} • ${esc(o.slot)}</b></span>
    <span>Total<br><b>${inr(p.total)}</b></span>
    <span>Customer<br><b>${esc(o.customer)}</b></span>
    <span>Address<br><b>${esc(o.address)}</b></span>
    ${o.partnerId?`<span>Laundry<br><b>${esc(partnerOf(o.partnerId)?.name||"—")}</b></span>`:""}
    ${o.riderId?`<span>Rider<br><b>${esc(riderOf(o.riderId)?.name||"—")}</b></span>`:""}
    ${o.weight?`<span>Received<br><b>${o.weight} kg • ${o.items||"—"} items</b></span>`:""}
    ${o.readyBy?`<span>Ready by<br><b>${esc(o.readyBy)}</b></span>`:""}
  </div>`;
}
const ICONS = {
  check:'<svg viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  truck:'<svg viewBox="0 0 24 24" fill="none"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="7" cy="18" r="1.8" fill="currentColor"/><circle cx="17" cy="18" r="1.8" fill="currentColor"/></svg>',
  wash:'<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="3" width="16" height="18" rx="3" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="13" r="4.4" stroke="currentColor" stroke-width="1.8"/><path d="M8.6 13c1.2-1.4 2.2.8 3.4-.4s2.2.8 3.4-.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="8" cy="6.4" r="1" fill="currentColor"/></svg>',
  shield:'<svg viewBox="0 0 24 24" fill="none"><path d="M12 3l7 3v6c0 4.4-3 7.4-7 9-4-1.6-7-4.6-7-9V6z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 12l2.2 2.2L15.5 10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  pin:'<svg viewBox="0 0 24 24" fill="none"><path d="M12 21s-7-5.6-7-11a7 7 0 1114 0c0 5.4-7 11-7 11z" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="10" r="2.6" stroke="currentColor" stroke-width="1.8"/></svg>',
  clock:'<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v5l3.2 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  tag:'<svg viewBox="0 0 24 24" fill="none"><path d="M3 12V4h8l9 9-8 8z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="8" cy="9" r="1.6" fill="currentColor"/></svg>',
  star:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8z"/></svg>',
  bolt:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h6l-1 8 9-12h-6z"/></svg>',
  box:'<svg viewBox="0 0 24 24" fill="none"><path d="M4 8l8-4 8 4v8l-8 4-8-4z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M4 8l8 4 8-4M12 12v8" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  empty:'<svg viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8"/><path d="M16.5 16.5L21 21" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
};

/* ---------- shared view bits ---------- */
function demoStrip(){
  return `<div class="demo-strip rv">
    <div><b>Try the full marketplace flow</b><p>Book as a customer, accept it in the Laundry Partner dashboard, run pickup &amp; delivery, then watch tracking update — one connected system.</p></div>
    <a class="btn btn-ghost" href="#/book">Start: Book a pickup</a>
  </div>`;
}
function servicesFlipCards(){
  return `<div class="grid grid-4">${SERVICES.map((s,i)=>`
    <div class="flip-scene scroll3d rv d${i%3}" data-flip>
      <div class="flip-inner">
        <div class="flip-face flip-front">
          ${s.id==="wash-fold"?'<span class="pop-badge">Most booked</span>':""}
          <div class="icon-badge">${ICONS.wash}</div>
          <h3>${esc(s.name)}</h3>
          <div class="price-tag">${inr(s.price)}<small> / ${s.unit}</small></div>
          <p>${esc(s.desc)}</p>
          <p style="margin-top:8px"><b style="color:var(--ink)">${esc(s.turnaround)}</b> turnaround</p>
          <span class="flip-hint">Tap to flip — see what's included ${ICONS.check}</span>
        </div>
        <div class="flip-face flip-back">
          <h3>${esc(s.name)} — included</h3>
          <ul class="feature-list">${s.features.map(f=>`<li>${ICONS.check}<span>${esc(f)}</span></li>`).join("")}</ul>
          <div class="flip-btn"><a class="btn btn-ghost btn-sm" href="#/book?service=${s.id}">Book ${esc(s.name)} — ${inr(s.price)}/${s.unit}</a></div>
        </div>
      </div>
    </div>`).join("")}</div>`;
}
function pricingCards(){
  return `<div class="grid grid-4">${SERVICES.map((s,i)=>`
    <div class="card price-card tilt scroll3d rv d${i%3} ${s.id==="wash-fold"?"featured":""}">
      ${s.id==="wash-fold"?'<span class="pop-badge">Most booked</span>':""}
      <h3>${esc(s.name)}</h3>
      <div class="price-tag">${inr(s.price)}<small> / ${s.unit}</small></div>
      <p>${esc(s.desc)}</p>
      <ul class="feature-list">${s.features.map(f=>`<li>${ICONS.check}<span>${esc(f)}</span></li>`).join("")}</ul>
      <a class="btn ${s.id==="wash-fold"?"btn-primary glow-btn":"btn-ghost"} btn-sm" href="#/book?service=${s.id}">Book ${esc(s.name)}</a>
      <span class="tilt-glare"></span>
    </div>`).join("")}</div>
  <div class="card rv" style="margin-top:20px">
    <h3>Transparent order economics — no hidden charges</h3>
    <p>On a typical ${inr(300)} order: laundry partner earns ${inr(210)}, two-way delivery costs ${inr(60)}, payment &amp; support about ${inr(15)}, platform contribution ${inr(15)}. Delivery is ${inr(DELIVERY_FEE)} two-way and <b>free above ${inr(FREE_DELIVERY_ABOVE)}</b>. Express adds 50% for priority turnaround.</p>
  </div>`;
}
function faqItems(){
  const faqs = [
    ["How does pickup and delivery work?","Book a slot, our rider collects your clothes with an OTP handover, a verified HSR Layout laundry partner washes them, and the rider returns them. You verify delivery with a second OTP. One booking, one order ID, full tracking."],
    ["What are the prices?","Wash & Fold ₹99/kg, Wash & Iron ₹149/kg, Dry Clean ₹199/piece, Premium Care ₹249/kg. Two-way delivery is ₹60 and free on orders above ₹499. Express turnaround adds 50%."],
    ["Which areas do you serve?","Our Bengaluru pilot covers HSR Layout — Sectors 1, 2, 3, 6, 7, 27th Main, Agara and Parangi Palaya. We expand cluster by cluster after the pilot."],
    ["How do I know my clothes are safe?","Every bag gets a tagged order ID, item count and weight record at pickup, condition notes for delicate items, and OTP-confirmed handovers at both ends. Partners follow service-level commitments."],
    ["How do laundry partners join?","Laundry partners receive nearby orders on their dashboard, confirm received weight and items, update ready time and get settled per order. Open the Laundry Partner dashboard to see the live workflow."],
    ["What if something goes wrong?","Raise it from your order tracking page or the admin complaints desk. Refunds and re-service follow the published policy, with a full audit trail on every order."],
  ];
  return faqs.map(([q,a],i)=>`<div class="faq-item rv"><button class="faq-q" data-faq="${i}" aria-expanded="false">${esc(q)}<span class="faq-chev">${ICONS.check}</span></button><div class="faq-a">${esc(a)}</div></div>`).join("");
}

/* ---------- HOME (BEUNOW-structure clone, Spinora content) ---------- */
function modelsSection(){
  const rows = [
    ["20–49 kg / order","15% off","Wash & Fold ₹84/kg"],
    ["50–99 kg / order","20% off","Wash & Fold ₹79/kg"],
    ["100+ kg / order","25% off","Wash & Fold ₹74/kg"],
  ];
  return `<section class="section" id="models">
    <div class="wrap">
      <span class="eyebrow rv"><span class="dot"></span> Three ways to wash with Spinora</span>
      <h2 class="rv" style="font-size:clamp(1.7rem,3vw,2.3rem);margin-top:14px">One platform. B2C, C2C and B2B — pick your model.</h2>
      <p class="lead rv">Book the Spinora way, choose your own laundry partner, or run laundry for your whole business. Same OTP-safe handovers and live tracking in all three.</p>
      <div class="grid grid-3" style="margin-top:26px">
        <div class="card model-card tilt rv">
          <span class="badge model-B2C">B2C • Spinora service</span>
          <h3 style="margin-top:12px">We handle everything</h3>
          <p>Book on Spinora and we auto-match a verified partner near you. Platform pricing, platform support, platform accountability — the easiest way to get laundry done.</p>
          <ul class="feature-list">
            <li>${ICONS.check}<span>Auto-matched verified laundry</span></li>
            <li>${ICONS.check}<span>Standard prices from ${inr(99)}/kg</span></li>
            <li>${ICONS.check}<span>Spinora support &amp; refunds</span></li>
          </ul>
          <a class="btn btn-primary btn-sm" href="#/book?model=b2c">Book B2C pickup</a><span class="tilt-glare"></span>
        </div>
        <div class="card model-card tilt rv d1">
          <span class="badge model-C2C">C2C • Choose your partner</span>
          <h3 style="margin-top:12px">Your laundry, your choice</h3>
          <p>Pick a specific neighbourhood laundry by rating, distance, price and real customer reviews. Save a favourite and rebook in one tap — a direct customer-to-partner relationship.</p>
          <ul class="feature-list">
            <li>${ICONS.check}<span>Compare ratings, distance &amp; partner prices</span></li>
            <li>${ICONS.check}<span>Read and write partner reviews</span></li>
            <li>${ICONS.check}<span>Favourite partner, repeat booking</span></li>
          </ul>
          <a class="btn btn-dark btn-sm" href="#/book?model=c2c">Choose my laundry</a><span class="tilt-glare"></span>
        </div>
        <div class="card model-card tilt rv d2">
          <span class="badge model-B2B">B2B • For business</span>
          <h3 style="margin-top:12px">Laundry for your business</h3>
          <p>Hotels, PGs, salons, restaurants and corporates get bulk pricing, scheduled recurring pickups and one monthly invoice — with a dashboard for totals and contracts.</p>
          <ul class="feature-list">
            <li>${ICONS.check}<span>Up to 25% volume discount</span></li>
            <li>${ICONS.check}<span>Daily / weekly recurring pickups</span></li>
            <li>${ICONS.check}<span>Monthly consolidated billing</span></li>
          </ul>
          <a class="btn btn-teal btn-sm" href="#/business">Open B2B dashboard</a><span class="tilt-glare"></span>
        </div>
      </div>
      <div class="grid" style="grid-template-columns:1.2fr .8fr;margin-top:22px" id="b2bGrid">
        <div class="card rv">
          <h3>B2B bulk pricing — published, no sales call</h3>
          <div class="table-scroll" style="border:0;padding:0"><table>
            <thead><tr><th>Monthly volume</th><th>Discount</th><th>Effective rate</th></tr></thead>
            <tbody>${rows.map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</tbody>
          </table></div>
          <p style="margin-top:10px">Free two-way delivery on B2B orders above ${inr(999)}. Contract rates lock for 6 months; partners accept B2B contracts from their dashboard.</p>
        </div>
        <div class="card rv d1" style="background:linear-gradient(150deg,var(--violet2),#4c1d95);color:#fff;border:0">
          <h3 style="color:#fff">Run a laundry? Grow with B2B contracts</h3>
          <p style="color:#e9d5ff">Accept hotel, PG and salon contracts, fill your machines on weekdays and earn 70% of every order value with transparent settlements.</p>
          <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-ghost btn-sm" href="#/partner">Partner onboarding</a><a class="btn btn-outline btn-sm" href="#/business">Business sign-up</a></div>
        </div>
      </div>
    </div>
  </section>
  <style>@media(max-width:820px){#b2bGrid{grid-template-columns:1fr!important}}</style>`;
}
function showcaseSection(){
  return `<section class="showcase" id="showcase" aria-label="Spinora autopilot showcase">
    <div class="showcase-sticky">
      <div class="wrap showcase-grid">
        <div>
          <span class="eyebrow"><span class="dot"></span> Spinora autopilot</span>
          <h2 style="font-size:clamp(1.9rem,3.6vw,2.8rem);margin-top:14px;color:#fff">Put laundry on autopilot</h2>
          <p class="lead" style="color:#cbd5e1">Book once. Spinora runs the pickup, the wash, the quality check and the return — you just watch it move.</p>
          <div class="show-steps">
            <div class="show-step" data-show="0"><b>1. Pickup confirmed</b><span>Rider collects with OTP at your slot.</span></div>
            <div class="show-step" data-show="1"><b>2. Washing &amp; care</b><span>Partner confirms weight, items and ready time.</span></div>
            <div class="show-step" data-show="2"><b>3. Fresh at your door</b><span>OTP-verified return in 24 hours.</span></div>
          </div>
          <div class="progress-track" style="background:rgba(255,255,255,.15);margin-top:18px"><div class="progress-fill" id="showProgress" style="width:12%"></div></div>
          <div class="route-map" aria-hidden="true">
            <svg viewBox="0 0 340 86" preserveAspectRatio="none">
              <path class="route-line" d="M18 66 C90 18 150 78 205 40 S300 22 324 34" fill="none"/>
              <circle cx="18" cy="66" r="7" class="route-dot d1"/><circle cx="205" cy="40" r="7" class="route-dot d2"/><circle cx="324" cy="34" r="7" class="route-dot d3"/>
            </svg>
            <div class="route-labels"><span>Pickup</span><span>Partner wash</span><span>Fresh home</span></div>
          </div>
          <div style="margin-top:22px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-primary glow-btn" href="#/book">Book Your Pickup</a><a class="btn btn-outline" href="#/track">Track an order</a></div>
        </div>
        <div class="phone-mock" aria-hidden="true">
          <div class="phone-notch"></div>
          <div class="phone-screen">
            <div class="phone-head">${ICONS.wash}<div><b>Spinora</b><span>Order LOD-2404</span></div><span class="badge st-PROCESSING">Washing</span></div>
            <div class="drum3d" aria-hidden="true"><div class="drum-face"></div></div>
            <div class="drum-label">Spinora drum • scroll to spin</div>
            <div class="phone-row"><span>Pickup</span><b>Done • OTP verified</b></div>
            <div class="phone-row"><span>Received</span><b>5.1 kg • 18 items</b></div>
            <div class="phone-row"><span>Ready by</span><b>Today 18:00</b></div>
            <div class="phone-row"><span>Delivery</span><b>OTP at your door</b></div>
            <div class="phone-bar"><div id="phoneBarFill"></div></div>
            <div class="phone-cta">Fresh, folded, on its way</div>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

function strategySection(){
  return `<section class="section" id="how-we-win">
    <div class="wrap">
      <span class="eyebrow rv"><span class="dot"></span> How we win</span>
      <h2 class="rv" style="font-size:clamp(1.7rem,3vw,2.3rem);margin-top:14px">Built like the platforms India already trusts</h2>
      <p class="lead rv">Spinora borrows the proven playbooks of India's top marketplaces and applies them to laundry — honestly, cluster by cluster. This is our model and roadmap, not borrowed numbers.</p>
      <div class="grid grid-4" style="margin-top:26px">
        <div class="card tilt rv"><div class="icon-badge">${ICONS.pin}</div><h3>Nearest-partner matching</h3><p>Like ride-hailing, we match the nearest verified laundry and show distance and pickup ETA before you book. Live tracking, OTP handovers, two-way ratings and express peak pricing keep quality high.</p><span class="tilt-glare"></span></div>
        <div class="card tilt rv d1"><div class="icon-badge">${ICONS.bolt}</div><h3>Neighbourhood hubs, fast slots</h3><p>Like quick commerce, partner laundries act as area hubs. Same-day express slots, free delivery above ${inr(FREE_DELIVERY_ABOVE)} and monthly subscription packs make laundry a habit, not a chore.</p><span class="tilt-glare"></span></div>
        <div class="card tilt rv d2"><div class="icon-badge">${ICONS.tag}</div><h3>Compare before you book</h3><p>Like ticket platforms, you compare partners by rating, price and distance, pick your slot like a seat, and apply offers before paying. No hidden charges, ever.</p><span class="tilt-glare"></span></div>
        <div class="card tilt rv d3"><div class="icon-badge">${ICONS.truck}</div><h3>Marketplace commission</h3><p>Like bus marketplaces, Spinora earns a transparent commission while local partners serve customers. Apartment and PG agents earn per order for bringing their community on board.</p><span class="tilt-glare"></span></div>
      </div>
      <div class="card rv" style="margin-top:22px">
        <h3>Roadmap — cluster by cluster</h3>
        <div class="roadmap">
          <span><b>Now</b> HSR Layout pilot — B2C, C2C &amp; B2B live</span>
          <span><b>Next</b> Koramangala &amp; Bellandur hubs</span>
          <span><b>Then</b> Bengaluru-wide partner network</span>
          <span><b>Goal</b> India's most trusted laundry marketplace</span>
        </div>
      </div>
      <h3 class="rv" style="margin:30px 0 14px;font-size:1.35rem">Monthly subscription packs</h3>
      <div class="grid grid-3">
        ${PACKS.map((pk,i)=>`<div class="card price-card tilt rv d${i%3} ${pk.id==="family"?"featured":""}">
          ${pk.id==="family"?'<span class="pop-badge">Most popular</span>':""}
          <h3>${esc(pk.name)}</h3>
          <div class="price-tag">${inr(pk.price)}<small> / month</small></div>
          <p>${pk.kg} kg of Wash &amp; Fold (${inr(Math.round(pk.price/pk.kg))}/kg) • ${esc(pk.note)}</p>
          <ul class="feature-list"><li>${ICONS.check}<span>Free pickup &amp; delivery</span></li><li>${ICONS.check}<span>Priority slots</span></li><li>${ICONS.check}<span>Pause anytime</span></li></ul>
          <a class="btn ${pk.id==="family"?"btn-primary glow-btn":"btn-ghost"} btn-sm" href="#/book?pack=${pk.id}">Start ${esc(pk.name)}</a><span class="tilt-glare"></span>
        </div>`).join("")}
      </div>
      <div class="grid grid-2" style="margin-top:22px">
        <div class="card rv"><h3>Offers</h3>
          <div class="offer-row"><span class="offer-code">SPINORA50</span><span>₹50 off your first order above ₹299</span></div>
          <div class="offer-row"><span class="offer-code">FRESH10</span><span>10% off, up to ₹120</span></div>
          <p style="color:var(--muted);margin-top:10px">Apply at booking — the discount shows in your estimate instantly.</p>
        </div>
        <div class="card rv d1"><h3>Agent &amp; referral network</h3>
          <p>Apartment, PG and hostel agents earn <b>₹30 on every completed order</b> from their community. Share your agent code at booking and Spinora credits the agent on delivery.</p>
          <div class="action-row"><a class="btn btn-dark btn-sm" href="#/book">Book with an agent code</a><a class="btn btn-ghost btn-sm" href="#/partner">Partner onboarding</a></div>
        </div>
      </div>
    </div>
  </section>`;
}

function spatialPartnersSection(){
  const svc = serviceOf("wash-fold");
  const cards = DB.partners.filter(p=>p.active).map(p=>{
    const price = Math.round(svc.price * (p.priceFactor||1));
    const rev = (p.reviewList||[])[0];
    return `<article class="spatial-card" data-spatial-card>
      <div class="order-head" style="margin:0"><h3>${esc(p.name)}</h3>${favPartnerId()===p.id?'<span class="badge model-C2C">Favourite</span>':""}</div>
      <div class="glass-pill-row"><span class="glass-pill">${starsHtml(p.rating)} <b>${p.rating}</b> (${p.reviews||0})</span><span class="glass-pill">${inr(price)}/kg</span>${/same|12h|express/i.test(p.turnaround)?'<span class="glass-pill express">Express</span>':""}</div>
      <div class="partner-meta">${p.distanceKm} km away • ${esc(p.turnaround)} turnaround • pickup ETA ~${Math.round(15+p.distanceKm*8)} min</div>
      ${rev?`<p class="partner-review">“${esc(rev.text)}” — ${esc(rev.name)}</p>`:`<p>Verified HSR Layout laundry with OTP handovers and live tracking.</p>`}
      <div class="action-row"><a class="btn btn-dark btn-sm" href="#/book?model=c2c&partner=${p.id}">Book with this partner</a></div>
    </article>`;
  }).join("");
  return `<section class="section-tight" id="partners-3d">
    <div class="wrap">
      <span class="eyebrow rv"><span class="dot"></span> Spatial partner browsing</span>
      <h2 class="rv" style="font-size:clamp(1.7rem,3vw,2.3rem);margin-top:14px">Browse laundries in 3D</h2>
      <p class="lead rv">Swipe or scroll sideways — partners turn toward you as they reach the centre, like picking a shopfront in your neighbourhood. Tap one to book directly (C2C).</p>
      <div class="spatial-carousel" id="spatialCarousel" aria-label="Laundry partners carousel">
        <div class="spatial-track">${cards}</div>
      </div>
      <div class="spatial-controls">
        <button type="button" class="spatial-nav-btn" id="spatialPrev" aria-label="Previous partner">‹</button>
        <button type="button" class="spatial-nav-btn" id="spatialNext" aria-label="Next partner">›</button>
        <span class="spatial-hint">Centre card is in focus. Prices are each partner's own Wash &amp; Fold rate.</span>
      </div>
    </div>
  </section>`;
}
function viewHome(){
  const delivered = DB.orders.filter(o=>o.status==="DELIVERED").length + 1240;
  const activePartners = DB.partners.filter(p=>p.active).length;
  return `
  <nav class="spatial-dots" aria-label="Page sections">
    <button type="button" data-scrollto="top" data-label="Home" aria-label="Go to Home"></button>
    <button type="button" data-scrollto="how" data-label="How it works" aria-label="Go to How it works"></button>
    <button type="button" data-scrollto="showcase" data-label="Autopilot" aria-label="Go to Autopilot showcase"></button>
    <button type="button" data-scrollto="services" data-label="Services" aria-label="Go to Services"></button>
    <button type="button" data-scrollto="models" data-label="B2C C2C B2B" aria-label="Go to Models"></button>
    <button type="button" data-scrollto="partners-3d" data-label="Partners 3D" aria-label="Go to Partners"></button>
    <button type="button" data-scrollto="how-we-win" data-label="How we win" aria-label="Go to How we win"></button>
    <button type="button" data-scrollto="faq-home" data-label="FAQ" aria-label="Go to FAQ"></button>
  </nav>
  <section class="hero" id="top">
    <div class="parallax-blob blob-a parallax-layer" data-speed="0.12"></div>
    <div class="parallax-blob blob-b parallax-layer" data-speed="0.2"></div>
    <div class="parallax-blob blob-c parallax-layer" data-speed="0.07"></div>
    <div class="wrap hero-grid">
      <div>
        <span class="eyebrow"><span class="dot"></span> Your laundry, handled. Always fresh.</span>
        <h1 style="margin-top:16px">Laundry, handled <span class="circled">even when you're away.</span></h1>
        <p class="lead">Book a pickup, we match a verified neighbourhood laundry, our rider collects and returns your clothes — tracked end to end with OTP handovers. No shop visits. No coordination. No guesswork.</p>
        <div class="hero-ctas">
          <a class="btn btn-primary glow-btn" href="#/book">Book Your Pickup</a>
          <a class="btn btn-ghost" href="#/" data-scrollto="how">See How It Works</a>
        </div>
        <div class="trust-ticks">
          <span>${ICONS.check} No app download needed</span>
          <span>${ICONS.check} Prices from ₹99/kg</span>
          <span>${ICONS.check} OTP-verified handovers</span>
        </div>
        <form class="glass-book" id="quickBook" aria-label="Quick booking">
          <div class="glass-book-field"><label for="qbService">Service</label>
            <select id="qbService">${SERVICES.map(s=>`<option value="${s.id}">${esc(s.name)} — ${inr(s.price)}/${s.unit}</option>`).join("")}</select></div>
          <div class="glass-book-field"><label for="qbArea">Area</label>
            <select id="qbArea">${AREAS.map(a=>`<option>${esc(a)}</option>`).join("")}</select></div>
          <button class="btn btn-primary glow-btn" type="submit">Book pickup</button>
        </form>
        <div class="hero-stats">
          <div class="stat"><b>${delivered.toLocaleString("en-IN")}+</b><span>orders delivered in pilot network</span></div>
          <div class="stat"><b>${activePartners}</b><span>verified HSR laundry partners</span></div>
          <div class="stat"><b>24h</b><span>standard turnaround</span></div>
        </div>
      </div>
      <div class="hub-wrap" aria-hidden="true">
        <div class="hub-scene" id="hubScene">
          <div class="hub-ring ring-2"></div>
          <div class="hub-ring ring-1"></div>
          <div class="orbit-ring3d"></div>
          <div class="hub-core">${ICONS.wash}<b>Spinora Hub</b><span>Book • Wash • Track • Deliver</span></div>
          <div class="orbit-card oc-1"><span class="ic">${ICONS.truck}</span><div><span class="live">Active</span><b>Pickup</b><span>Doorstep collection</span></div></div>
          <div class="orbit-card oc-2"><span class="ic">${ICONS.wash}</span><div><span class="live">Active</span><b>Wash &amp; Care</b><span>Partner laundries</span></div></div>
          <div class="orbit-card oc-3"><span class="ic">${ICONS.pin}</span><div><span class="live">Active</span><b>Live Tracking</b><span>Every update, live</span></div></div>
          <div class="orbit-card oc-4"><span class="ic">${ICONS.shield}</span><div><span class="live">Active</span><b>OTP Handover</b><span>Verified both ends</span></div></div>
          <div class="orbit-card oc-5"><span class="ic">${ICONS.tag}</span><div><span class="live">Active</span><b>₹99/kg</b><span>Transparent pricing</span></div></div>
        </div>
      </div>
    </div>
  </section>

  <div class="marquee" aria-hidden="true"><div class="marquee-track">
    ${Array(2).fill(["Wash & Fold ₹99/kg","Free delivery above ₹499","24-hour turnaround","OTP-verified handovers","B2B bulk plans up to 25% off","HSR Layout pilot live"].map(t=>`<span>${ICONS.bolt}${esc(t)}</span>`).join("")).join("")}
  </div></div>

  <section class="section-tight">
    <div class="wrap">
      <div class="grid grid-3">
        <div class="card tilt rv"><div class="icon-badge">${ICONS.wash}</div><h3>Laundry handled</h3><p>Verified partners wash, iron and pack to a committed ready time — every bag tagged and counted.</p><span class="tilt-glare"></span></div>
        <div class="card tilt rv d1"><div class="icon-badge">${ICONS.clock}</div><h3>Time returned</h3><p>No shop trips, no follow-up calls. Your weekend comes back — laundry runs in the background.</p><span class="tilt-glare"></span></div>
        <div class="card tilt rv d2"><div class="icon-badge">${ICONS.pin}</div><h3>Always trackable</h3><p>One order ID from pickup to OTP-verified return, with live status at every step.</p><span class="tilt-glare"></span></div>
      </div>
    </div>
  </section>

  <section class="section" id="how">
    <div class="wrap">
      <span class="eyebrow rv"><span class="dot"></span> How it works</span>
      <h2 class="rv" style="font-size:clamp(1.7rem,3vw,2.3rem);margin-top:14px">Book. We handle. You track.</h2>
      <p class="lead rv">Tell us what you need in plain language — Spinora plans the pickup, the wash and the return, and you stay in control the whole way.</p>
      <div class="grid grid-3" style="margin-top:26px">
        <div class="card step-card tilt rv"><div class="step-num">1</div><h3>Book in a minute</h3><p>Pick a service, a slot and your model — B2C, C2C or B2B. See the full price before you confirm.</p><span class="tilt-glare"></span></div>
        <div class="card step-card tilt rv d1"><div class="step-num">2</div><h3>We handle the rest</h3><p>Rider pickup with OTP, partner washing with weight and item confirmation, quality check and packing.</p><span class="tilt-glare"></span></div>
        <div class="card step-card tilt rv d2"><div class="step-num">3</div><h3>You stay in control</h3><p>Live tracking, ready-time updates, ratings and reviews — and an OTP only you can close the order with.</p><span class="tilt-glare"></span></div>
      </div>
      <div class="grid grid-3" style="margin-top:20px">
        ${STEP_DEFS.map((s,i)=>`<div class="card step-card tilt scroll3d rv d${i%3}"><div class="step-num">${i+1}</div><h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p><span class="tilt-glare"></span></div>`).join("")}
      </div>
    </div>
  </section>

  <section class="section-tight">
    <div class="wrap">
      <span class="eyebrow rv"><span class="dot"></span> One team. Every garment.</span>
      <h2 class="rv" style="font-size:clamp(1.7rem,3vw,2.3rem);margin-top:14px">Specialists for every step of your laundry</h2>
      <p class="lead rv">Pickup riders, wash partners, care checks and support — one Spinora team working across your whole order.</p>
      <div class="grid grid-3" style="margin-top:26px">
        <div class="card tilt rv"><div class="icon-badge">${ICONS.truck}</div><h3>Pickup &amp; Delivery</h3><p>Doorstep collection and return with OTP handovers and per-leg accountability.</p><span class="tilt-glare"></span></div>
        <div class="card tilt rv d1"><div class="icon-badge">${ICONS.wash}</div><h3>Wash Partners</h3><p>Verified neighbourhood laundries with ratings, committed ready times and quality standards.</p><span class="tilt-glare"></span></div>
        <div class="card tilt rv d2"><div class="icon-badge">${ICONS.shield}</div><h3>Care &amp; Quality</h3><p>Tagged bags, item counts, condition notes and a complaints desk on every order.</p><span class="tilt-glare"></span></div>
        <div class="card tilt rv"><div class="icon-badge">${ICONS.pin}</div><h3>Live Tracking</h3><p>Every status change visible the moment it happens — no “where are my clothes?” calls.</p><span class="tilt-glare"></span></div>
        <div class="card tilt rv d1"><div class="icon-badge">${ICONS.star}</div><h3>Ratings &amp; Reviews</h3><p>Real customer reviews help you choose your C2C partner with confidence.</p><span class="tilt-glare"></span></div>
        <div class="card tilt rv d2"><div class="icon-badge">${ICONS.bolt}</div><h3>B2B Desk</h3><p>Bulk schedules, contract rates and monthly invoices for hotels, PGs, salons and corporates.</p><span class="tilt-glare"></span></div>
      </div>
      <div style="margin-top:22px"><a class="btn btn-dark" href="#/pricing">Explore all services &amp; pricing</a></div>
    </div>
  </section>

  <section class="section-tight">
    <div class="wrap">
      <div class="ba-wrap rv">
        <span class="eyebrow"><span class="dot"></span> Drag the handle</span>
        <h2 style="margin-top:12px">From laundry pile to fresh &amp; folded</h2>
        <p class="lead" style="margin-bottom:18px">Slide to see the difference a booked pickup makes — no more weekend laundry runs.</p>
        <div class="ba-stage" id="baStage">
          <div class="ba-layer ba-dirty"><span class="ba-tag left">BEFORE</span>${ICONS.box}<div class="ba-big">The laundry pile wins</div><p>Shop visits, separate pickup calls, unclear prices and no idea when clothes come back.</p></div>
          <div class="ba-layer ba-fresh" id="baFresh"><span class="ba-tag right">AFTER</span>${ICONS.wash}<div class="ba-big">Fresh, folded, delivered</div><p>One booking, tagged bags, live tracking and an OTP-verified doorstep return in 24 hours.</p></div>
          <div class="ba-handle" id="baHandle"><div class="ba-knob" id="baKnob" role="slider" tabindex="0" aria-label="Before after slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><svg viewBox="0 0 24 24" fill="none"><path d="M8 7l-4 5 4 5M16 7l4 5-4 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div>
        </div>
        <div class="ba-controls">
          <button class="btn btn-ghost btn-sm" id="baBefore">Show before</button>
          <input type="range" id="baRange" min="0" max="100" value="50" aria-label="Before after position">
          <button class="btn btn-primary btn-sm" id="baAfter">Show after</button>
        </div>
      </div>
    </div>
  </section>

  ${showcaseSection()}

  <section class="section" id="services">
    <div class="wrap">
      <span class="eyebrow rv"><span class="dot"></span> Services &amp; prices</span>
      <h2 class="rv" style="font-size:clamp(1.7rem,3vw,2.3rem);margin-top:14px">Real prices, upfront. Flip a card to see what's included.</h2>
      <div style="margin-top:26px">${servicesFlipCards()}</div>
      <p class="rv" style="margin-top:16px;color:var(--muted)">Two-way delivery ${inr(DELIVERY_FEE)} • <b>Free above ${inr(FREE_DELIVERY_ABOVE)}</b> • Express turnaround +50%. <a href="#/pricing">See full pricing →</a></p>
    </div>
  </section>

  ${modelsSection()}

  ${spatialPartnersSection()}

  <section class="section dark-band particle-band">
    <canvas id="particleCanvas" aria-hidden="true"></canvas>
    <div class="wrap band-content">
      <div class="particle-head">
        <div>
          <span class="eyebrow rv"><span class="dot"></span> Always-fresh engine</span>
          <h2 class="rv" style="font-size:clamp(1.7rem,3vw,2.3rem);margin-top:14px">Freshness at the core</h2>
          <p class="lead rv">Laundry is personal belongings. We build accountability into every handover — try the FRESH pulse.</p>
        </div>
        <div class="particle-controls">
          <button class="btn btn-primary btn-sm glow-btn" id="pulseBtn" type="button">FRESH pulse</button>
          <button class="btn btn-outline btn-sm" id="pulsePause" type="button" aria-pressed="false">Pause</button>
        </div>
      </div>
      <div class="grid grid-4" style="margin-top:26px">
        <div class="dark-card rv"><div class="icon-badge">${ICONS.tag}</div><h3>Tagged &amp; counted</h3><p>Unique order ID, tagged bags, item count and weight recorded at pickup.</p></div>
        <div class="dark-card rv d1"><div class="icon-badge">${ICONS.shield}</div><h3>OTP handovers</h3><p>Pickup and delivery both close with OTP — no silent drop-offs.</p></div>
        <div class="dark-card rv d2"><div class="icon-badge">${ICONS.clock}</div><h3>Committed ready times</h3><p>Partners commit turnaround times and update them live on your order.</p></div>
        <div class="dark-card rv d3"><div class="icon-badge">${ICONS.star}</div><h3>Rated partners</h3><p>Only verified HSR Layout laundries with quality standards and reviews.</p></div>
      </div>
      <div style="margin-top:30px">${demoStrip()}</div>
    </div>
  </section>

  <section class="section-tight">
    <div class="wrap">
      <span class="eyebrow rv"><span class="dot"></span> Works with your everyday tools</span>
      <h2 class="rv" style="font-size:clamp(1.6rem,2.8vw,2.1rem);margin-top:14px">Pay and stay updated, your way</h2>
      <div class="tools-band rv">
        <span class="tool-chip">${ICONS.bolt} UPI &amp; cash on delivery</span>
        <span class="tool-chip">${ICONS.check} WhatsApp-style status updates</span>
        <span class="tool-chip">${ICONS.shield} OTP handovers</span>
        <span class="tool-chip">${ICONS.pin} Live order tracking</span>
        <span class="tool-chip">${ICONS.tag} Monthly B2B invoices</span>
        <span class="tool-chip">${ICONS.star} Partner ratings &amp; reviews</span>
      </div>
      <div class="grid grid-3" style="margin-top:22px">
        <div class="card rv"><div class="icon-badge">${ICONS.shield}</div><h3>Clear guardrails</h3><p>Published prices, OTP checkpoints and a complaints desk — your clothes and money stay protected.</p></div>
        <div class="card rv d1"><div class="icon-badge">${ICONS.wash}</div><h3>End-to-end care</h3><p>From slot booking to ready-time updates, Spinora runs the full workflow with partner standards.</p></div>
        <div class="card rv d2"><div class="icon-badge">${ICONS.tag}</div><h3>Transparent scope</h3><p>Exact prices before you book, B2B rates in the open, and honest timelines — zero guesswork.</p></div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="grid grid-2">
        <div class="card tilt rv"><div class="icon-badge">${ICONS.wash}</div><h3>Run a laundry in HSR Layout?</h3><p>Get nearby orders and B2B contracts on your dashboard, confirm weight and items, set ready times and earn 70% of the service value on every order.</p><div style="margin-top:16px"><a class="btn btn-primary btn-sm" href="#/partner">Open Partner Dashboard</a></div><span class="tilt-glare"></span></div>
        <div class="card tilt rv d1"><div class="icon-badge">${ICONS.truck}</div><h3>Ride with us</h3><p>Pickup and delivery tasks with OTP handovers, clear routes and per-leg earnings settled transparently.</p><div style="margin-top:16px"><a class="btn btn-dark btn-sm" href="#/delivery">Open Delivery View</a></div><span class="tilt-glare"></span></div>
      </div>
    </div>
  </section>

  ${strategySection()}

  <section class="section-tight" id="faq-home">
    <div class="wrap" style="max-width:820px">
      <span class="eyebrow rv"><span class="dot"></span> Questions</span>
      <h2 class="rv" style="font-size:clamp(1.6rem,2.6vw,2.1rem);margin:14px 0 20px">Frequently asked</h2>
      ${faqItems()}
      <div class="final-cta rv">
        <h3>Ready for fresh clothes without the effort?</h3>
        <p>Book in under a minute. Pay on delivery — UPI or cash. B2B? Monthly billing available.</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:16px">
          <a class="btn btn-ghost" href="#/book">Book Your Pickup</a>
          <a class="btn btn-outline" href="#/business">B2B pricing</a>
        </div>
      </div>
    </div>
  </section>`;
}

function viewPricing(){
  return `<section class="section"><div class="wrap">
    <div class="page-head" style="padding-top:0"><span class="eyebrow"><span class="dot"></span> Pricing</span>
    <h1 style="margin-top:14px">Transparent pricing, no sales call needed</h1>
    <p class="lead">Every price is public. Book directly — no quotes, no waiting.</p></div>
    <div style="margin-top:22px">${pricingCards()}</div>
  </div></section>`;
}
function viewFaq(){
  return `<section class="section"><div class="wrap" style="max-width:820px">
    <span class="eyebrow"><span class="dot"></span> FAQ</span>
    <h1 style="margin:14px 0 20px">Questions, answered</h1>${faqItems()}
  </div></section>`;
}

/* ---------- BOOK ---------- */
let bookDraft = null;
function partnerPickCards(){
  const fav = favPartnerId();
  return DB.partners.filter(p=>p.active).map(p=>{
    const price = Math.round(serviceOf(bookDraft.serviceId).price * (p.priceFactor||1));
    const rev = (p.reviewList||[])[0];
    return `<div class="partner-pick scroll3d ${bookDraft.partnerId===p.id?"selected":""}" data-partner="${p.id}" role="button" tabindex="0" aria-pressed="${bookDraft.partnerId===p.id}">
      <div class="order-head" style="margin:0"><b>${esc(p.name)}</b>${fav===p.id?'<span class="badge model-C2C">Favourite</span>':""}</div>
      <div class="partner-meta">${starsHtml(p.rating)} <b>${p.rating}</b> (${p.reviews||0} reviews) • ${p.distanceKm} km away • ${esc(p.turnaround)} turnaround</div>
      <div class="partner-meta">${esc(serviceOf(bookDraft.serviceId).name)}: <b class="p">${inr(price)} / ${serviceOf(bookDraft.serviceId).unit}</b> at this partner</div>
      ${rev?`<p class="partner-review">“${esc(rev.text)}” — ${esc(rev.name)}</p>`:""}
      <button type="button" class="fav-btn" data-fav="${p.id}" aria-label="Save ${esc(p.name)} as favourite">${fav===p.id?"★ Favourite saved":"☆ Save as favourite"}</button>
    </div>`;
  }).join("");
}
function viewBook(params){
  const svcId = params.get("service") || "wash-fold";
  const modelParam = (params.get("model")||"b2c").toLowerCase();
  const model = ["b2c","c2c","b2b"].includes(modelParam) ? modelParam.toUpperCase() : "B2C";
  const fav = favPartnerId();
  const partnerParam = params.get("partner");
  const pack = PACKS.find(pk=>pk.id===params.get("pack")) || null;
  bookDraft = { model, serviceId: serviceOf(svcId).id, qty: pack?pack.kg:(model==="B2B"?30:3), express:false, slotDate: todayStr(), slot: SLOTS[1], pack, couponCode:"", couponAmt:0,
    partnerId: partnerParam && partnerOf(partnerParam) ? partnerParam : (model==="C2C" && fav && partnerOf(fav) ? fav : (DB.partners.find(p=>p.active)||{}).id),
    recurring:"Weekly — Mon & Thu" };
  const biz = (DB.businesses||[])[0];
  return `<section class="section"><div class="wrap">
    <div class="page-head" style="padding-top:0"><span class="eyebrow"><span class="dot"></span> Book a pickup</span>
    <h1 style="margin-top:14px">Fresh clothes in four quick steps</h1>
    <p class="lead">HSR Layout pilot • Pay on delivery (UPI or cash) • Free delivery above ${inr(FREE_DELIVERY_ABOVE)}</p></div>
    <div class="model-switch rv" role="tablist" aria-label="Booking model">
      <button type="button" class="model-opt ${model==="B2C"?"selected":""}" data-model="B2C" role="tab" aria-selected="${model==="B2C"}"><b>B2C</b><span>Spinora service — we auto-match</span></button>
      <button type="button" class="model-opt ${model==="C2C"?"selected":""}" data-model="C2C" role="tab" aria-selected="${model==="C2C"}"><b>C2C</b><span>Choose your laundry partner</span></button>
      <button type="button" class="model-opt ${model==="B2B"?"selected":""}" data-model="B2B" role="tab" aria-selected="${model==="B2B"}"><b>B2B</b><span>Business bulk &amp; recurring</span></button>
    </div>
    <div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:22px" id="bookGrid">
      <form class="form-card" id="bookForm" novalidate>
        <div id="c2cBlock" ${model==="C2C"?"":"hidden"}>
          <div class="field"><label>Choose your laundry partner</label>
            <div class="partner-pick-grid" id="partnerPick">${partnerPickCards()}</div>
            <p class="hint" style="margin-top:8px">Prices shown are each partner's own rate for the selected service. Your order goes directly to the partner you pick.</p>
          </div>
        </div>
        <div id="b2bBlock" ${model==="B2B"?"":"hidden"}>
          <div class="field" id="f-bizname"><label for="bizName">Business name</label><input id="bizName" placeholder="e.g. GreenLeaf PG &amp; Hostels" value="${esc(biz?biz.name:"")}"><div class="error">Please enter your business name.</div></div>
          <div class="grid grid-2" style="gap:12px">
            <div class="field"><label for="bizType">Business type</label><select id="bizType">${["Hotel","PG / Hostel","Salon","Restaurant","Hospital","Corporate","Other"].map(t=>`<option ${biz&&biz.type===t?"selected":""}>${t}</option>`).join("")}</select></div>
            <div class="field"><label for="bizSchedule">Recurring schedule</label><select id="bizSchedule">${["One-time bulk order","Daily","Weekly — Mon & Thu","Twice a week","Weekly — Saturday"].map(t=>`<option ${bookDraft.recurring===t?"selected":""}>${t}</option>`).join("")}</select></div>
          </div>
          <div class="field"><label for="bizGst">GSTIN <span class="hint">(optional — for monthly invoice)</span></label><input id="bizGst" placeholder="e.g. 29AAECG1234F1Z5" value="${esc(biz?biz.gst||"":"")}"></div>
          <p class="hint" style="margin:-6px 0 14px">B2B orders are billed monthly on one consolidated invoice. Volume discount applies automatically: 15% at 20+ kg, 20% at 50+ kg, 25% at 100+ kg.</p>
        </div>
        <div class="field"><label>1. Choose a service</label>
          <div class="service-pick" id="servicePick">
            ${SERVICES.map(s=>`<button type="button" class="pick-card ${s.id===bookDraft.serviceId?"selected":""}" data-service="${s.id}"><b>${esc(s.name)}</b><span>${esc(s.turnaround)} turnaround</span><br><span class="p">${inr(s.price)} / ${s.unit}</span></button>`).join("")}
          </div>
        </div>
        <div class="field"><label>2. How much laundry?</label>
          <div class="qty-row"><button type="button" class="qty-btn" id="qtyMinus" aria-label="Decrease quantity">−</button>
          <div class="qty-val" id="qtyVal">${bookDraft.qty} kg</div>
          <button type="button" class="qty-btn" id="qtyPlus" aria-label="Increase quantity">+</button>
          <span class="hint" id="qtyHint"></span></div>
          <div class="slot-row" id="bulkRow" style="margin-top:10px" ${model==="B2B"?"":"hidden"}>${[20,30,50,100].map(n=>`<button type="button" class="slot-btn ${bookDraft.qty===n?"selected":""}" data-bulk="${n}">${n} kg</button>`).join("")}</div>
        </div>
        <div class="field"><div class="switch-row"><input type="checkbox" id="expressChk"><label for="expressChk" style="margin:0">Express turnaround <span class="hint">— priority processing, +50%</span></label></div></div>
        <div class="field"><label>3. Pickup day &amp; slot</label>
          <div class="slot-row" id="dayRow">
            <button type="button" class="slot-btn selected" data-day="${todayStr()}">Today • ${fmtDate(todayStr())}</button>
            <button type="button" class="slot-btn" data-day="${tomorrowStr()}">Tomorrow • ${fmtDate(tomorrowStr())}</button>
          </div>
          <div class="slot-row" id="slotRow" style="margin-top:10px">${SLOTS.map(s=>`<button type="button" class="slot-btn ${s===bookDraft.slot?"selected":""}" data-slot="${s}">${s}</button>`).join("")}</div>
        </div>
        <div class="field" id="f-name"><label for="custName">4. Your name</label><input id="custName" autocomplete="name" placeholder="e.g. Priya Sharma"><div class="error">Please enter your name.</div></div>
        <div class="field" id="f-phone"><label for="custPhone">Mobile number</label><input id="custPhone" inputmode="tel" autocomplete="tel" placeholder="10-digit mobile"><div class="error">Enter a valid 10-digit mobile number.</div></div>
        <div class="field" id="f-area"><label for="custArea">Area (HSR Layout pilot)</label>
          <select id="custArea">${AREAS.map(a=>`<option>${esc(a)}</option>`).join("")}</select></div>
        <div class="field" id="f-address"><label for="custAddress">Pickup address</label><textarea id="custAddress" rows="2" placeholder="Flat / house, street, landmark"></textarea><div class="error">Please enter your pickup address.</div></div>
        <div class="field"><label for="custNotes">Care notes <span class="hint">(optional)</span></label><textarea id="custNotes" rows="2" placeholder="e.g. one white shirt — stain care please"></textarea></div>
        <div class="grid grid-2" style="gap:12px">
          <div class="field"><label for="couponCode">Coupon <span class="hint">(try SPINORA50)</span></label><div class="inline-form" style="margin:0"><div class="field"><input id="couponCode" placeholder="Coupon code"></div><button type="button" class="btn btn-ghost btn-sm" id="couponApply">Apply</button></div><p class="hint" id="couponMsg" style="margin-top:6px"></p></div>
          <div class="field"><label for="agentCode">Agent / referral code <span class="hint">(optional)</span></label><input id="agentCode" placeholder="e.g. PG-HSR-12"></div>
        </div>
        <button class="btn btn-primary glow-btn" type="submit" style="width:100%" id="bookSubmit">${model==="B2B"?"Place B2B Order — Monthly Billing":"Place Order — Pay on Delivery"}</button>
        <p style="color:var(--muted);font-size:.85rem;text-align:center;margin:12px 0 0">You get an order ID and pickup OTP instantly. No advance payment.</p>
      </form>
      <aside>
        <div class="form-card" style="position:sticky;top:92px">
          <h3>Your estimate <span class="badge model-${model}" id="estModel">${esc(MODEL_LABEL[model])}</span></h3>
          <div class="estimate-box" id="estimateBox"></div>
          <div class="trust-list">
            <span>${ICONS.shield} OTP-verified pickup &amp; delivery</span>
            <span>${ICONS.tag} Tagged bag + item count</span>
            <span>${ICONS.clock} Live status tracking</span>
          </div>
          <div class="shimmer-line" style="margin-top:18px"></div>
          <p style="color:var(--muted);font-size:.87rem;margin-top:12px" id="estNote">Matched instantly to a verified laundry near you in HSR Layout.</p>
        </div>
      </aside>
    </div>
    <div class="book-sticky-bar" id="bookStickyBar">
      <div class="bsb-total"><small id="stickySub">Pay on delivery</small><b id="stickyTotal">—</b></div>
      <button class="btn btn-primary" type="submit" form="bookForm" id="stickySubmit">${model==="B2B"?"Place B2B Order":"Place Order"}</button>
    </div>
  </div></section>`;
}
function renderEstimate(){
  const box = $("#estimateBox"); if(!box) return;
  const p = priceOrder(bookDraft); const svc = serviceOf(bookDraft.serviceId);
  const partner = bookDraft.model==="C2C" ? partnerOf(bookDraft.partnerId) : null;
  box.innerHTML = `
    <div class="row"><span>${esc(svc.name)} × ${bookDraft.qty} ${svc.unit}${partner?` @ ${esc(partner.name.split(" — ")[0])}`:""}</span><b>${inr(p.unitPrice*bookDraft.qty)}</b></div>
    ${bookDraft.express?`<div class="row"><span>Express (+50%)</span><b>${inr(Math.round(p.unitPrice*bookDraft.qty*0.5))}</b></div>`:""}
    ${p.discount?`<div class="row"><span>${esc(p.discountLabel)}</span><b style="color:var(--teal)">− ${inr(p.discount)}</b></div>`:""}
    ${p.couponAmt?`<div class="row"><span>Coupon ${esc(bookDraft.couponCode||"")}</span><b style="color:var(--teal)">− ${inr(p.couponAmt)}</b></div>`:""}
    ${bookDraft.pack?`<div class="row"><span>${esc(bookDraft.pack.name)} — monthly pack</span><b>${inr(bookDraft.pack.price)}</b></div>`:""}
    <div class="row"><span>Two-way delivery</span><b>${p.delivery===0?"FREE":inr(p.delivery)}</b></div>
    <div class="row total"><span>${bookDraft.model==="B2B"?"Added to monthly invoice":"Pay on delivery"}</span><span>${inr(p.total)}</span></div>
    ${p.delivery>0?`<p style="margin:8px 0 0;color:var(--muted);font-size:.83rem">Add ${inr(p.freeAbove-p.base)} more for free delivery.</p>`:`<p style="margin:8px 0 0;color:var(--teal);font-weight:700;font-size:.83rem">Free delivery unlocked.</p>`}`;
  const st = $("#stickyTotal"); if(st) st.textContent = inr(p.total);
  const ss = $("#stickySub"); if(ss) ss.textContent = bookDraft.model==="B2B" ? "Monthly invoice" : (p.delivery===0 ? "Free delivery • Pay on delivery" : "Pay on delivery");
  const qv = $("#qtyVal"); if(qv) qv.textContent = bookDraft.qty + " " + svc.unit;
  const qh = $("#qtyHint"); if(qh) qh.textContent = bookDraft.model==="B2B" ? `${b2bDiscount(bookDraft.qty).label||"Add 20+ kg for volume discount"}` : (svc.unit==="kg" ? `About ${bookDraft.qty*4}–${bookDraft.qty*5} everyday clothes` : `${bookDraft.qty} garment${bookDraft.qty>1?"s":""} for specialist care`);
  const em = $("#estModel"); if(em){ em.className = "badge model-"+bookDraft.model; em.textContent = MODEL_LABEL[bookDraft.model]; }
  const note = $("#estNote");
  if(note){ if(bookDraft.model==="C2C" && partner) note.textContent = `Your order goes directly to ${partner.name} (${partner.distanceKm} km • pickup ETA ~${Math.round(15+partner.distanceKm*8)} min). Spinora still runs pickup, tracking and OTP handovers.`;
    else if(bookDraft.model==="B2B") note.textContent = "B2B order: matched to a contract-ready partner, added to your monthly consolidated invoice.";
    else { const near = matchPartner($("#custArea")?$("#custArea").value:""); note.textContent = near ? `Nearest partner: ${near.name} • ${near.distanceKm} km away • pickup ETA ~${Math.round(15+near.distanceKm*8)} min.` : "Matched instantly to a verified laundry near you in HSR Layout."; } }
}
function setBookModel(model){
  bookDraft.model = model;
  $$(".model-opt").forEach(b=>{ const on=b.dataset.model===model; b.classList.toggle("selected",on); b.setAttribute("aria-selected",on?"true":"false"); });
  const c2c=$("#c2cBlock"), b2b=$("#b2bBlock"), bulk=$("#bulkRow"), submit=$("#bookSubmit");
  if(c2c) c2c.hidden = model!=="C2C";
  if(b2b) b2b.hidden = model!=="B2B";
  if(bulk) bulk.hidden = model!=="B2B";
  if(submit) submit.textContent = model==="B2B" ? "Place B2B Order — Monthly Billing" : "Place Order — Pay on Delivery";
  const sb=$("#stickySubmit"); if(sb) sb.textContent = model==="B2B" ? "Place B2B Order" : "Place Order";
  if(model==="B2B" && bookDraft.qty<20) bookDraft.qty=30;
  if(model!=="B2B" && bookDraft.qty>30) bookDraft.qty=3;
  if(model==="C2C"){ const pp=$("#partnerPick"); if(pp) pp.innerHTML = partnerPickCards(); bindPartnerPick(); }
  renderEstimate();
}
function bindPartnerPick(){
  $$("#partnerPick .partner-pick").forEach(card=>{
    const pick=()=>{ bookDraft.partnerId=card.dataset.partner; $$("#partnerPick .partner-pick").forEach(x=>{ x.classList.toggle("selected",x===card); x.setAttribute("aria-pressed",x===card?"true":"false"); }); renderEstimate(); };
    card.addEventListener("click", e=>{ if(e.target.closest("[data-fav]")) return; pick(); });
    card.addEventListener("keydown", e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); pick(); } });
  });
  $$("#partnerPick [data-fav]").forEach(b=>b.addEventListener("click", e=>{
    e.stopPropagation();
    const id=b.dataset.fav; const nowFav = favPartnerId()===id ? "" : id;
    setFavPartner(nowFav); bookDraft.partnerId=id;
    toast(nowFav? "Favourite partner saved — rebook in one tap next time." : "Favourite removed.","success");
    const pp=$("#partnerPick"); if(pp){ pp.innerHTML=partnerPickCards(); bindPartnerPick(); }
    if(!REDUCED) updateScroll3d();
    renderEstimate();
  }));
}
function initBook(){
  renderEstimate();
  $$(".model-opt").forEach(b=>b.addEventListener("click",()=>setBookModel(b.dataset.model)));
  bindPartnerPick();
  $$("#servicePick .pick-card").forEach(b=>b.addEventListener("click",()=>{ bookDraft.serviceId=b.dataset.service; $$("#servicePick .pick-card").forEach(x=>x.classList.toggle("selected",x===b)); if(bookDraft.model==="C2C"){ const pp=$("#partnerPick"); if(pp){ pp.innerHTML=partnerPickCards(); bindPartnerPick(); } } renderEstimate(); }));
  const maxQty = ()=> bookDraft.model==="B2B" ? 300 : 30;
  $("#qtyMinus").addEventListener("click",()=>{ bookDraft.qty=Math.max(1,bookDraft.qty-1); renderEstimate(); });
  $("#qtyPlus").addEventListener("click",()=>{ bookDraft.qty=Math.min(maxQty(),bookDraft.qty+1); renderEstimate(); });
  $$("#bulkRow [data-bulk]").forEach(b=>b.addEventListener("click",()=>{ bookDraft.qty=Number(b.dataset.bulk); $$("#bulkRow .slot-btn").forEach(x=>x.classList.toggle("selected",x===b)); renderEstimate(); }));
  $("#expressChk").addEventListener("change",e=>{ bookDraft.express=e.target.checked; renderEstimate(); });
  $$("#dayRow .slot-btn").forEach(b=>b.addEventListener("click",()=>{ bookDraft.slotDate=b.dataset.day; $$("#dayRow .slot-btn").forEach(x=>x.classList.toggle("selected",x===b)); }));
  $$("#slotRow .slot-btn").forEach(b=>b.addEventListener("click",()=>{ bookDraft.slot=b.dataset.slot; $$("#slotRow .slot-btn").forEach(x=>x.classList.toggle("selected",x===b)); }));
  const sched=$("#bizSchedule"); if(sched) sched.addEventListener("change",()=>{ bookDraft.recurring=sched.value; });
  const ca=$("#couponApply"); if(ca) ca.addEventListener("click",()=>{
    const code=$("#couponCode").value.trim().toUpperCase(); const msg=$("#couponMsg");
    const c=COUPONS[code];
    if(!c){ bookDraft.couponCode=""; bookDraft.couponAmt=0; if(msg) msg.textContent="That coupon is not valid."; renderEstimate(); return; }
    const amt=c.amt(bookDraft);
    if(!amt){ bookDraft.couponCode=""; bookDraft.couponAmt=0; if(msg) msg.textContent="Coupon conditions not met for this order yet."; renderEstimate(); return; }
    bookDraft.couponCode=code; bookDraft.couponAmt=amt; if(msg) msg.textContent="Applied: "+c.label;
    toast("Coupon "+code+" applied.","success"); renderEstimate();
  });
  const areaSel=$("#custArea"); if(areaSel) areaSel.addEventListener("change",renderEstimate);
  $("#bookForm").addEventListener("submit", e=>{
    e.preventDefault();
    const name=$("#custName").value.trim(), phone=$("#custPhone").value.replace(/\D/g,""), address=$("#custAddress").value.trim();
    let ok=true;
    const mark=(id,bad)=>{ const el=$("#"+id); if(el) el.classList.toggle("invalid",bad); if(bad) ok=false; };
    mark("f-name", name.length<2); mark("f-phone", phone.length!==10); mark("f-address", address.length<8);
    let business=null;
    if(bookDraft.model==="B2B"){
      const bizName=$("#bizName").value.trim();
      mark("f-bizname", bizName.length<2);
      if(ok){
        business = (DB.businesses||[]).find(b=>b.name.toLowerCase()===bizName.toLowerCase());
        if(!business){
          business = { id:"BIZ"+Date.now().toString().slice(-5), name:bizName, type:$("#bizType").value, contact:name, phone, area:$("#custArea").value, gst:$("#bizGst").value.trim(), schedule:bookDraft.recurring, monthlyKg:bookDraft.qty, partnerId:null, contractStatus:"PENDING", createdAt:Date.now() };
          DB.businesses.unshift(business);
        } else { business.schedule = bookDraft.recurring; }
      }
    }
    if(!ok){ toast("Please fix the highlighted fields.","error"); return; }
    const area = $("#custArea").value;
    let partner=null;
    if(bookDraft.model==="C2C"){ partner = partnerOf(bookDraft.partnerId) || matchPartner(area); }
    else if(bookDraft.model==="B2B"){ partner = DB.partners.find(p=>p.active&&p.b2bReady&&p.area===area) || DB.partners.find(p=>p.active&&p.b2bReady) || matchPartner(area); if(business && partner && !business.partnerId) business.partnerId = partner.id; }
    else partner = matchPartner(area);
    const rider = assignRider();
    const order = {
      id:"LOD-"+(DB.seq++), createdAt:Date.now(), customer: bookDraft.model==="B2B"&&business?business.name:name, phone, address, area,
      serviceId:bookDraft.serviceId, qty:bookDraft.qty, express:bookDraft.express,
      slotDate:bookDraft.slotDate, slot:bookDraft.slot, notes:$("#custNotes").value.trim(),
      pickupOtp:newOtp(), deliveryOtp:newOtp(),
      partnerId: partner?partner.id:null, riderId: rider?rider.id:null,
      status:"BOOKED", weight:null, items:null, readyBy:null, rating:null,
      model:bookDraft.model, businessId: business?business.id:null, recurring: bookDraft.model==="B2B"?bookDraft.recurring:null,
      couponCode: bookDraft.couponCode||null, couponAmt: bookDraft.couponAmt||0, agentCode: ($("#agentCode")?$("#agentCode").value.trim():"")||null, pack: bookDraft.pack?bookDraft.pack.id:null,
      history:[{s:"BOOKED",t:Date.now()}],
    };
    order.total = priceOrder(order).total;
    DB.orders.unshift(order); saveState(DB);
    location.hash = "#/track?order="+order.id+"&placed=1";
    toast("Order "+order.id+" placed successfully.","success");
  });
}


/* ---------- BUSINESS (B2B) ---------- */
let bizSel = null;
function businessOrders(bizId){ return DB.orders.filter(o=>o.businessId===bizId); }
function viewBusiness(){
  const businesses = DB.businesses || [];
  if(!bizSel || !businessOf(bizSel)) bizSel = businesses.length ? businesses[0].id : null;
  const biz = bizSel ? businessOf(bizSel) : null;
  const orders = biz ? businessOrders(biz.id) : [];
  const monthOrders = orders; // pilot: all orders count as current cycle
  const monthTotal = monthOrders.reduce((s,o)=>s+priceOrder(o).total,0);
  const monthKg = monthOrders.reduce((s,o)=>s+(o.weight||o.qty),0);
  const saved = monthOrders.reduce((s,o)=>s+(priceOrder(o).discount||0),0);
  const partner = biz ? partnerOf(biz.partnerId) : null;
  const invoiceNo = biz ? "INV-2026-12-"+biz.id.replace("BIZ","") : "";
  return `<section class="section"><div class="wrap">
    <div class="dash-hero rv"><span class="eyebrow"><span class="dot"></span> Spinora for Business — B2B</span>
      <h1 style="margin-top:12px;font-size:clamp(1.7rem,3vw,2.3rem)">${biz?esc(biz.name):"Business laundry, on autopilot"}</h1>
      <p>Bulk pricing up to 25% off • Scheduled recurring pickups • One monthly invoice • Contract partners</p></div>
    <div class="toolbar">
      <div class="field"><label for="bizSel">Business account</label>
      <select id="bizSel">${businesses.map(b=>`<option value="${b.id}" ${biz&&b.id===biz.id?"selected":""}>${esc(b.name)} — ${esc(b.type)}</option>`).join("")}</select></div>
      <a class="btn btn-primary" href="#/book?model=b2b">Place bulk order</a>
      <span style="color:var(--muted)">Hotels, PGs, salons, restaurants, hospitals &amp; corporates.</span>
    </div>
    ${biz?`
    <div class="stat-grid">
      <div class="stat-card rv"><b>${monthOrders.length}</b><span>Orders this cycle</span></div>
      <div class="stat-card rv d1"><b>${monthKg.toFixed(0)} kg</b><span>Laundry processed</span></div>
      <div class="stat-card rv d2"><b>${inr(monthTotal)}</b><span>Monthly invoice total</span></div>
      <div class="stat-card rv d3"><b>${inr(saved)}</b><span>Saved with volume discount</span></div>
    </div>
    <div class="grid grid-2" style="margin-bottom:22px">
      <div class="card rv"><h3>Contract</h3>
        <div class="meta-grid">
          <span>Status<br><b>${esc(biz.contractStatus)}</b></span>
          <span>Schedule<br><b>${esc(biz.schedule)}</b></span>
          <span>Partner<br><b>${partner?esc(partner.name):"Matching…"}</b></span>
          <span>Rate<br><b>Wash &amp; Fold ${inr(Math.round(99*(1-b2bDiscount(Math.max(20,biz.monthlyKg||20)).off)))}/kg</b></span>
          <span>Area<br><b>${esc(biz.area)}</b></span>
          <span>GSTIN<br><b>${esc(biz.gst||"—")}</b></span>
        </div>
        <p style="color:var(--muted)">${biz.contractStatus==="ACTIVE"?"Your contract partner runs your recurring pickups. Rates lock for 6 months.":"Your contract request is with our partner network — a B2B-ready partner accepts it from their dashboard."}</p>
      </div>
      <div class="card rv d1"><h3>Monthly consolidated invoice</h3>
        <p style="color:var(--muted)">Invoice <b style="color:var(--ink)">${esc(invoiceNo)}</b> • ${esc(biz.name)} • ${monthOrders.length} orders</p>
        <div class="estimate-box">
          ${monthOrders.slice(0,4).map(o=>`<div class="row"><span>${esc(o.id)} • ${esc(serviceOf(o.serviceId).name)} ${o.qty} ${serviceOf(o.serviceId).unit}</span><b>${inr(priceOrder(o).total)}</b></div>`).join("")}
          ${monthOrders.length>4?`<div class="row"><span>+ ${monthOrders.length-4} more orders</span><b></b></div>`:""}
          <div class="row total"><span>Invoice total (pay monthly)</span><span>${inr(monthTotal)}</span></div>
        </div>
        <div class="action-row"><button class="btn btn-ghost btn-sm" id="invoiceBtn">Download invoice view</button><a class="btn btn-teal btn-sm" href="#/book?model=b2b">Add bulk order</a></div>
      </div>
    </div>
    <h2 style="margin:8px 0 14px">Order history</h2>
    ${orders.length? orders.map(o=>`<div class="order-card rv"><div class="order-head"><span class="order-id">${esc(o.id)}</span><span style="display:flex;gap:8px;flex-wrap:wrap">${modelBadge(o)}${badge(o.status)}</span></div>${orderMeta(o)}<div class="action-row"><a class="btn btn-ghost btn-sm" href="#/track?order=${o.id}">Track order</a></div></div>`).join("")
      : `<div class="card empty-state"><h3>No orders yet</h3><p>Place your first bulk order to start the monthly cycle.</p><div style="margin-top:12px"><a class="btn btn-primary btn-sm" href="#/book?model=b2b">Place bulk order</a></div></div>`}
    `:`<div class="card empty-state"><h3>No business account yet</h3><p>Register by placing a B2B order — your dashboard, contract and monthly invoice appear here.</p><div style="margin-top:12px"><a class="btn btn-primary btn-sm" href="#/book?model=b2b">Register &amp; order</a></div></div>`}
    <div class="card rv" style="margin-top:24px"><h3>Register a new business</h3>
      <form id="bizRegForm" class="inline-form">
        <div class="field"><label>Business name</label><input name="name" required placeholder="e.g. Hotel Sunrise"></div>
        <div class="field"><label>Type</label><select name="type">${["Hotel","PG / Hostel","Salon","Restaurant","Hospital","Corporate","Other"].map(t=>`<option>${t}</option>`).join("")}</select></div>
        <div class="field"><label>Area</label><select name="area">${AREAS.map(a=>`<option>${esc(a)}</option>`).join("")}</select></div>
        <div class="field"><label>Schedule</label><select name="schedule">${["Daily","Weekly — Mon & Thu","Twice a week","Weekly — Saturday"].map(t=>`<option>${t}</option>`).join("")}</select></div>
        <button class="btn btn-primary btn-sm" type="submit">Register business</button>
      </form>
      <p style="color:var(--muted);margin-top:10px">Registration creates a contract request. B2B-ready laundry partners accept it from their dashboard.</p>
    </div>
  </div></section>`;
}
function initBusiness(){
  const sel=$("#bizSel"); if(sel) sel.addEventListener("change",()=>{ bizSel=sel.value; render(); });
  const inv=$("#invoiceBtn"); if(inv) inv.addEventListener("click",()=>{ window.print(); });
  const f=$("#bizRegForm"); if(f) f.addEventListener("submit",e=>{
    e.preventDefault();
    const name=f.querySelector("[name=name]").value.trim(); if(name.length<2){ toast("Enter the business name.","error"); return; }
    const biz={ id:"BIZ"+Date.now().toString().slice(-5), name, type:f.querySelector("[name=type]").value, contact:"", phone:"", area:f.querySelector("[name=area]").value, gst:"", schedule:f.querySelector("[name=schedule]").value, monthlyKg:50, partnerId:null, contractStatus:"PENDING", createdAt:Date.now() };
    DB.businesses.unshift(biz); bizSel=biz.id; saveState(DB);
    toast(biz.name+" registered. Contract request sent to B2B partners.","success"); render();
  });
}

