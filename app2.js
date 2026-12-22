/* ---------- TRACK ---------- */
function timelineHtml(o){
  const idx = STATUS_FLOW.indexOf(o.status);
  const stepIdx = o.status==="OUT_FOR_DELIVERY" ? 4 : Math.min(idx,5);
  return `<div class="timeline">${STEP_DEFS.map((s,i)=>{
    const cls = i<stepIdx||o.status==="DELIVERED" ? "done" : (i===stepIdx ? "now":"");
    const hist = (o.history||[]).filter(h=>h.s===s.key || (s.key==="READY"&&h.s==="OUT_FOR_DELIVERY")).pop();
    return `<div class="tl-step scroll3d ${cls}"><div class="tl-dot">${cls==="done"?ICONS.check:ICONS.clock}</div><div><b>${esc(s.title)}${cls==="now"?" — in progress":""}</b><span>${esc(s.desc)}${hist?" • "+fmtTime(hist.t):""}</span></div></div>`;
  }).join("")}</div>`;
}
function viewTrack(params){
  const oid = params.get("order");
  const placed = params.get("placed");
  const order = oid ? DB.orders.find(o=>o.id.toLowerCase()===oid.toLowerCase()) : null;
  let html = `<section class="section"><div class="wrap" style="max-width:860px">
    <span class="eyebrow"><span class="dot"></span> Track order</span>
    <h1 style="margin:14px 0 8px;font-size:clamp(1.8rem,3.2vw,2.4rem)">Where are my clothes?</h1>
    <form id="trackForm" class="inline-form" style="margin:16px 0 22px">
      <div class="field"><label for="trackId">Order ID</label><input id="trackId" placeholder="e.g. LOD-2401" value="${esc(oid||"")}"></div>
      <button class="btn btn-primary" type="submit">Track</button>
    </form>`;
  if(placed && order){
    html += `<div class="card success-hero" style="margin-bottom:20px"><div class="big-check">${ICONS.check}</div>
      <h2>Order placed — ${esc(order.id)}</h2>
      <p style="color:var(--muted)">Matched to <b>${esc(partnerOf(order.partnerId)?.name||"a nearby partner")}</b>. Rider <b>${esc(riderOf(order.riderId)?.name||"")}</b> will arrive ${fmtDate(order.slotDate)}, ${esc(order.slot)}.</p>
      <p>Share this pickup OTP with the rider:</p><span class="otp-chip"><small>PICKUP OTP</small>${esc(order.pickupOtp)}</span>
      <p style="color:var(--muted);font-size:.88rem;margin-top:14px">Pay ${inr(priceOrder(order).total)} on delivery. Next: watch the laundry partner accept your order in the Partner dashboard.</p>
      <div class="action-row" style="justify-content:center"><a class="btn btn-dark btn-sm" href="#/partner">See Partner Dashboard</a><a class="btn btn-ghost btn-sm" href="#/delivery">See Delivery View</a></div></div>`;
  }
  if(oid && !order){
    html += `<div class="card empty-state">${ICONS.empty}<h3>Order not found</h3><p>Check the order ID and try again, or book a new pickup.</p><div style="margin-top:14px"><a class="btn btn-primary btn-sm" href="#/book">Book a pickup</a></div></div>`;
  }
  if(order){
    const p = priceOrder(order);
    const progress = Math.round(((STATUS_FLOW.indexOf(order.status)+1)/STATUS_FLOW.length)*100);
    html += `<div class="card">
      <div class="order-head"><span class="order-id" style="font-size:1.2rem">${esc(order.id)}</span><span style="display:flex;gap:8px;flex-wrap:wrap">${modelBadge(order)}${badge(order.status)}</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div>
      ${orderMeta(order)}
      ${timelineHtml(order)}
      <div class="estimate-box">
        <div class="row"><span>Service</span><b>${inr(p.base)}</b></div>
        <div class="row"><span>Delivery</span><b>${p.delivery===0?"FREE":inr(p.delivery)}</b></div>
        <div class="row total"><span>${order.status==="DELIVERED"?"Paid on delivery":"Pay on delivery"}</span><span>${inr(p.total)}</span></div>
      </div>
      ${order.status==="MATCHED"||order.status==="BOOKED"?`<p style="margin-top:16px">Share with rider at pickup: <span class="otp-chip"><small>PICKUP OTP</small>${esc(order.pickupOtp)}</span></p>`:""}
      ${order.status==="OUT_FOR_DELIVERY"?`<p style="margin-top:16px">Your clothes are on the way. Share at your door: <span class="otp-chip"><small>DELIVERY OTP</small>${esc(order.deliveryOtp)}</span></p>`:""}
      ${order.status==="DELIVERED"?`<div style="margin-top:16px"><b>Rate your experience</b><div class="slot-row" style="margin-top:8px">${[1,2,3,4,5].map(n=>`<button type="button" class="slot-btn ${order.rating===n?"selected":""}" data-rate="${n}">${n} ★</button>`).join("")}</div>${order.rating?`<p style="color:var(--teal);font-weight:700;margin-top:8px">Thanks for rating ${order.rating}/5.</p>`:""}
        ${order.partnerId?`<form id="reviewForm" class="inline-form" style="margin-top:12px"><div class="field"><label>Review ${esc(partnerOf(order.partnerId)?.name||"your laundry")}</label><input id="reviewText" placeholder="e.g. Crisp shirts, on-time pickup"></div><button class="btn btn-ghost" type="submit">Post review</button></form>
        <div class="action-row"><a class="btn btn-primary btn-sm" href="#/book?model=c2c&partner=${order.partnerId}&service=${order.serviceId}">Book again with this partner</a><button type="button" class="btn btn-ghost btn-sm" id="favBtn">${favPartnerId()===order.partnerId?"★ Favourite saved":"☆ Save as favourite"}</button></div>`:""}
      </div>`:""}
      <div style="margin-top:18px"><b>Need help with this order?</b>
        <form id="complaintForm" class="inline-form"><div class="field"><label for="complaintText">Tell us what happened</label><input id="complaintText" placeholder="e.g. pickup was late"></div><button class="btn btn-ghost" type="submit">Raise complaint</button></form>
      </div>
    </div>`;
  }
  const mine = DB.orders.slice(0,6);
  html += `<h3 style="margin:26px 0 12px">Recent orders on this device</h3>
    ${mine.map(o=>`<a class="order-card" style="display:block;color:inherit" href="#/track?order=${o.id}"><div class="order-head"><span class="order-id">${esc(o.id)}</span><span style="display:flex;gap:8px;flex-wrap:wrap">${modelBadge(o)}${badge(o.status)}</span></div><div style="color:var(--muted);font-size:.9rem">${esc(serviceOf(o.serviceId).name)} • ${o.qty} ${serviceOf(o.serviceId).unit} • ${fmtDate(o.slotDate)} ${esc(o.slot)} • ${inr(priceOrder(o).total)}</div></a>`).join("")}
  </div></section>`;
  return html;
}
function initTrack(params){
  $("#trackForm").addEventListener("submit", e=>{ e.preventDefault(); const v=$("#trackId").value.trim(); if(v) location.hash="#/track?order="+encodeURIComponent(v.toUpperCase()); });
  const oid = params.get("order"); const order = oid?DB.orders.find(o=>o.id.toLowerCase()===oid.toLowerCase()):null;
  if(order){
    $$("[data-rate]").forEach(b=>b.addEventListener("click",()=>{ order.rating=Number(b.dataset.rate); saveState(DB); toast("Rating saved. Thank you!","success"); render(); }));
    const rf=$("#reviewForm"); if(rf) rf.addEventListener("submit",e=>{ e.preventDefault(); const t=$("#reviewText").value.trim(); if(t.length<4){ toast("Write a short review first.","error"); return; } const p=partnerOf(order.partnerId); if(p){ p.reviewList=p.reviewList||[]; p.reviewList.unshift({name:order.customer, stars:order.rating||5, text:t}); p.reviews=(p.reviews||0)+1; saveState(DB); toast("Review posted for "+p.name+".","success"); render(); } });
    const fb=$("#favBtn"); if(fb) fb.addEventListener("click",()=>{ const on=favPartnerId()===order.partnerId; setFavPartner(on?"":order.partnerId); toast(on?"Favourite removed.":"Favourite partner saved.","success"); render(); });
    const cf = $("#complaintForm");
    if(cf) cf.addEventListener("submit", e=>{ e.preventDefault(); const t=$("#complaintText").value.trim(); if(t.length<4){ toast("Please describe the issue briefly.","error"); return; } DB.complaints.unshift({id:"CMP-"+(100+DB.complaints.length+1), orderId:order.id, customer:order.customer, text:t, status:"OPEN", createdAt:Date.now()}); saveState(DB); toast("Complaint raised. Our team will follow up.","success"); render(); });
  }
}

/* ---------- LAUNDRY PARTNER ---------- */
let partnerSel = "LP1";
function viewPartner(){
  const p = partnerOf(partnerSel) || DB.partners[0];
  const mine = DB.orders.filter(o=>o.partnerId===p.id);
  const incoming = DB.orders.filter(o=>o.status==="BOOKED" || (o.status==="MATCHED"&&o.partnerId===p.id));
  const active = mine.filter(o=>["PICKED_UP","PROCESSING"].includes(o.status));
  const done = mine.filter(o=>["READY","OUT_FOR_DELIVERY","DELIVERED"].includes(o.status));
  const earned = done.reduce((s,o)=>s+economics(o).partnerPayout,0);
  return `<section class="section"><div class="wrap">
    <div class="dash-hero rv"><span class="eyebrow"><span class="dot"></span> Laundry partner dashboard</span>
      <h1 style="margin-top:12px;font-size:clamp(1.7rem,3vw,2.3rem)">${esc(p.name)}</h1>
      <p>${esc(p.area)} • Rated ${p.rating} • Capacity ${p.capacity} kg/day • Standard turnaround ${esc(p.turnaround)}</p></div>
    <div class="toolbar"><div class="field"><label for="partnerSel">Acting as partner</label>
      <select id="partnerSel">${DB.partners.map(x=>`<option value="${x.id}" ${x.id===p.id?"selected":""}>${esc(x.name)}${x.active?"":" (inactive)"}</option>`).join("")}</select></div>
      <span style="color:var(--muted)">Accept orders, confirm received weight &amp; items, set ready times.</span></div>
    <div class="stat-grid">
      <div class="stat-card rv"><b>${incoming.length}</b><span>Incoming orders</span></div>
      <div class="stat-card rv d1"><b>${active.length}</b><span>In processing</span></div>
      <div class="stat-card rv d2"><b>${done.length}</b><span>Completed / ready</span></div>
      <div class="stat-card rv d3"><b>${inr(earned)}</b><span>Partner earnings (70% share)</span></div>
    </div>
    <h2 style="margin:10px 0 14px">Incoming orders</h2>
    ${incoming.length? incoming.map(o=>`<div class="order-card rv">
      <div class="order-head"><span class="order-id">${esc(o.id)}</span><span style="display:flex;gap:8px;flex-wrap:wrap">${modelBadge(o)}${badge(o.status)}</span></div>${orderMeta(o)}
      <div class="action-row">
        <button class="btn btn-teal btn-sm" data-accept="${o.id}">Accept order</button>
        <button class="btn btn-ghost btn-sm" data-reject="${o.id}">Reject</button>
        <a class="btn btn-ghost btn-sm" href="#/track?order=${o.id}">Customer view</a>
      </div></div>`).join("") : `<div class="card empty-state">${ICONS.empty}<h3>No incoming orders</h3><p>New bookings in your area appear here instantly. Try booking one as a customer.</p><div style="margin-top:12px"><a class="btn btn-primary btn-sm" href="#/book">Book a test order</a></div></div>`}
    <h2 style="margin:26px 0 14px">Processing queue</h2>
    ${active.length? active.map(o=>`<div class="order-card rv">
      <div class="order-head"><span class="order-id">${esc(o.id)}</span><span style="display:flex;gap:8px;flex-wrap:wrap">${modelBadge(o)}${badge(o.status)}</span></div>${orderMeta(o)}
      ${o.status==="PICKED_UP"?`<form class="inline-form" data-receive="${o.id}">
        <div class="field"><label>Received weight (kg)</label><input type="number" step="0.1" min="0.1" required name="weight" placeholder="e.g. 3.2"></div>
        <div class="field"><label>Item count</label><input type="number" min="1" required name="items" placeholder="e.g. 14"></div>
        <div class="field"><label>Ready by</label><input name="readyBy" required placeholder="e.g. Tomorrow 18:00"></div>
        <button class="btn btn-primary btn-sm" type="submit">Confirm received — start washing</button></form>`:""}
      ${o.status==="PROCESSING"?`<form class="inline-form" data-ready="${o.id}">
        <div class="field"><label>Update ready time</label><input name="readyBy" value="${esc(o.readyBy||"")}" placeholder="e.g. Today 19:00"></div>
        <button class="btn btn-ghost btn-sm" type="submit">Update ready time</button>
        <button class="btn btn-teal btn-sm" type="button" data-markready="${o.id}">Mark ready for delivery</button></form>`:""}
    </div>`).join("") : `<div class="card empty-state"><h3>Queue is clear</h3><p>Accepted orders arrive here after rider pickup.</p></div>`}
    <h2 style="margin:26px 0 14px">B2B contracts</h2>
    ${(()=>{ const contracts=(DB.businesses||[]).filter(b=>b.contractStatus==="PENDING" || b.partnerId===p.id); return contracts.length? contracts.map(b=>`<div class="order-card rv">
      <div class="order-head"><span class="order-id">${esc(b.name)}</span><span class="badge ${b.contractStatus==="ACTIVE"?"st-READY":"st-BOOKED"}">${esc(b.contractStatus)}</span></div>
      <div class="meta-grid"><span>Type<br><b>${esc(b.type)}</b></span><span>Schedule<br><b>${esc(b.schedule)}</b></span><span>Volume<br><b>~${b.monthlyKg||50} kg/month</b></span><span>Area<br><b>${esc(b.area)}</b></span></div>
      ${b.contractStatus==="PENDING"? (p.b2bReady? `<div class="action-row"><button class="btn btn-teal btn-sm" data-contract-accept="${b.id}">Accept B2B contract</button></div>` : `<p style="color:var(--muted)">Enable B2B readiness in Admin to accept contracts (70% payout, monthly settlement).</p>`) : `<p style="color:var(--teal);font-weight:700">Active contract — recurring orders arrive in your incoming queue.</p>`}
    </div>`).join("") : `<div class="card empty-state"><h3>No B2B contracts yet</h3><p>Business contract requests from hotels, PGs and salons appear here.</p></div>`; })()}
    <h2 style="margin:26px 0 14px">Ready &amp; completed</h2>
    ${done.length? done.map(o=>`<div class="order-card rv"><div class="order-head"><span class="order-id">${esc(o.id)}</span><span style="display:flex;gap:8px;flex-wrap:wrap">${modelBadge(o)}${badge(o.status)}</span></div>${orderMeta(o)}<p style="color:var(--muted);margin:6px 0 0">Your payout: <b style="color:var(--teal)">${inr(economics(o).partnerPayout)}</b>${o.rating?` • Customer rated ${o.rating}/5`:""}${o.partnerRating?` • You rated customer ${o.partnerRating}/5`:""}</p>${o.status==="DELIVERED"&&!o.partnerRating?`<div class="slot-row" style="margin-top:10px"><span style="font-weight:700;align-self:center">Rate customer:</span>${[1,2,3,4,5].map(n=>`<button type="button" class="slot-btn" data-prate="${o.id}:${n}">${n} ★</button>`).join("")}</div>`:""}</div>`).join("") : `<div class="card empty-state"><h3>Nothing completed yet</h3><p>Finished orders and payouts show here.</p></div>`}
  </div></section>`;
}
function initPartner(){
  $("#partnerSel").addEventListener("change", e=>{ partnerSel=e.target.value; render(); });
  $$("[data-accept]").forEach(b=>b.addEventListener("click",()=>{
    const o=DB.orders.find(x=>x.id===b.dataset.accept); if(!o) return;
    o.partnerId=partnerSel; if(!o.riderId){ const r=assignRider(); o.riderId=r?r.id:null; }
    setStatus(o,"MATCHED"); toast(o.id+" accepted. Rider assigned for pickup.","success"); render();
  }));
  $$("[data-reject]").forEach(b=>b.addEventListener("click",()=>{
    const o=DB.orders.find(x=>x.id===b.dataset.reject); if(!o) return;
    const others=DB.partners.filter(p=>p.active&&p.id!==partnerSel);
    o.partnerId = others.length?others[0].id:null;
    setStatus(o, others.length?"MATCHED":"BOOKED");
    toast(others.length? o.id+" rematched to "+others[0].name : o.id+" returned to the pool.", "success"); render();
  }));
  $$("[data-receive]").forEach(f=>f.addEventListener("submit",e=>{
    e.preventDefault(); const o=DB.orders.find(x=>x.id===f.dataset.receive); if(!o) return;
    o.weight=Number(f.querySelector("[name=weight]").value); o.items=Number(f.querySelector("[name=items]").value); o.readyBy=f.querySelector("[name=readyBy]").value.trim();
    setStatus(o,"PROCESSING"); toast(o.id+" received — washing started.","success"); render();
  }));
  $$("[data-ready]").forEach(f=>f.addEventListener("submit",e=>{
    e.preventDefault(); const o=DB.orders.find(x=>x.id===f.dataset.ready); if(!o) return;
    o.readyBy=f.querySelector("[name=readyBy]").value.trim(); saveState(DB); toast("Ready time updated for "+o.id+".","success"); render();
  }));
  $$("[data-prate]").forEach(b=>b.addEventListener("click",()=>{ const [oid,n]=b.dataset.prate.split(":"); const o=DB.orders.find(x=>x.id===oid); if(!o) return; o.partnerRating=Number(n); saveState(DB); toast("Customer rated "+n+"/5. Two-way ratings keep Spinora trusted.","success"); render(); }));
  $$("[data-contract-accept]").forEach(b=>b.addEventListener("click",()=>{
    const biz=businessOf(b.dataset.contractAccept); if(!biz) return;
    biz.contractStatus="ACTIVE"; biz.partnerId=partnerSel; saveState(DB);
    toast("B2B contract accepted for "+biz.name+". Recurring orders will flow to you.","success"); render();
  }));
  $$("[data-markready]").forEach(b=>b.addEventListener("click",()=>{
    const o=DB.orders.find(x=>x.id===b.dataset.markready); if(!o) return;
    if(!o.readyBy) o.readyBy="Today";
    setStatus(o,"READY"); toast(o.id+" is ready. Rider notified for return delivery.","success"); render();
  }));
}

/* ---------- DELIVERY ---------- */
let riderSel = "DP1";
function viewDelivery(){
  const r = riderOf(riderSel) || DB.riders[0];
  const pickups = DB.orders.filter(o=>o.status==="MATCHED" && o.riderId===r.id);
  const drops = DB.orders.filter(o=>["READY","OUT_FOR_DELIVERY"].includes(o.status) && o.riderId===r.id);
  const completed = DB.orders.filter(o=>o.status==="DELIVERED" && o.riderId===r.id);
  const legs = DB.orders.filter(o=>o.riderId===r.id && ["PICKED_UP","PROCESSING","READY","OUT_FOR_DELIVERY","DELIVERED"].includes(o.status)).length
             + completed.length;
  const earnings = legs * RIDER_PER_LEG;
  return `<section class="section"><div class="wrap">
    <div class="dash-hero rv"><span class="eyebrow"><span class="dot"></span> Delivery partner</span>
      <h1 style="margin-top:12px;font-size:clamp(1.7rem,3vw,2.3rem)">${esc(r.name)}</h1>
      <p>${esc(r.area)} • ${inr(RIDER_PER_LEG)} per completed leg • OTP-verified handovers</p></div>
    <div class="toolbar"><div class="field"><label for="riderSel">Acting as rider</label>
      <select id="riderSel">${DB.riders.map(x=>`<option value="${x.id}" ${x.id===r.id?"selected":""}>${esc(x.name)} — ${esc(x.area)}</option>`).join("")}</select></div></div>
    <div class="stat-grid">
      <div class="stat-card rv"><b>${pickups.length}</b><span>Pickup tasks</span></div>
      <div class="stat-card rv d1"><b>${drops.length}</b><span>Delivery tasks</span></div>
      <div class="stat-card rv d2"><b>${completed.length}</b><span>Completed deliveries</span></div>
      <div class="stat-card rv d3"><b>${inr(earnings)}</b><span>Earnings this pilot</span></div>
    </div>
    <h2 style="margin:10px 0 14px">Pickup tasks</h2>
    ${pickups.length? pickups.map(o=>`<div class="order-card rv">
      <div class="order-head"><span class="order-id">${esc(o.id)}</span><span style="display:flex;gap:8px;flex-wrap:wrap">${modelBadge(o)}${badge(o.status)}</span></div>${orderMeta(o)}
      <p style="color:var(--muted)">Collect the tagged bag from the customer, then enter the pickup OTP they share. (Demo hint: customer sees OTP <b>${esc(o.pickupOtp)}</b> on their tracking page.)</p>
      <form class="inline-form" data-pickup="${o.id}"><div class="field"><label>Pickup OTP</label><input name="otp" inputmode="numeric" maxlength="4" required placeholder="4-digit OTP"></div>
      <button class="btn btn-primary btn-sm" type="submit">Confirm pickup</button></form></div>`).join("")
      : `<div class="card empty-state">${ICONS.empty}<h3>No pickup tasks</h3><p>Accepted orders assigned to you appear here.</p></div>`}
    <h2 style="margin:26px 0 14px">Delivery tasks</h2>
    ${drops.length? drops.map(o=>`<div class="order-card rv">
      <div class="order-head"><span class="order-id">${esc(o.id)}</span><span style="display:flex;gap:8px;flex-wrap:wrap">${modelBadge(o)}${badge(o.status)}</span></div>${orderMeta(o)}
      ${o.status==="READY"?`<div class="action-row"><button class="btn btn-primary btn-sm" data-out="${o.id}">Collect from laundry — start delivery</button></div>`:""}
      ${o.status==="OUT_FOR_DELIVERY"?`<p style="color:var(--muted)">Hand over the clothes, collect ${inr(priceOrder(o).total)} (UPI/cash), then enter the delivery OTP. (Demo hint: <b>${esc(o.deliveryOtp)}</b>)</p>
      <form class="inline-form" data-deliver="${o.id}"><div class="field"><label>Delivery OTP</label><input name="otp" inputmode="numeric" maxlength="4" required placeholder="4-digit OTP"></div>
      <div class="field"><label>Proof note</label><input name="proof" placeholder="e.g. handed to customer at door"></div>
      <button class="btn btn-teal btn-sm" type="submit">Confirm delivery — close order</button></form>`:""}
    </div>`).join("") : `<div class="card empty-state"><h3>No delivery tasks</h3><p>Orders marked ready by laundries appear here.</p></div>`}
    <h2 style="margin:26px 0 14px">Completed</h2>
    ${completed.length? completed.map(o=>`<div class="order-card rv"><div class="order-head"><span class="order-id">${esc(o.id)}</span><span style="display:flex;gap:8px;flex-wrap:wrap">${modelBadge(o)}${badge(o.status)}</span></div>${orderMeta(o)}<p style="color:var(--teal);font-weight:700;margin:6px 0 0">Earned ${inr(RIDER_PER_LEG*2)} (both legs)${o.proof?` • ${esc(o.proof)}`:""}</p></div>`).join("") : `<div class="card empty-state"><h3>No completed deliveries yet</h3><p>Your finished tasks and earnings show here.</p></div>`}
  </div></section>`;
}
function initDelivery(){
  $("#riderSel").addEventListener("change", e=>{ riderSel=e.target.value; render(); });
  $$("[data-pickup]").forEach(f=>f.addEventListener("submit",e=>{
    e.preventDefault(); const o=DB.orders.find(x=>x.id===f.dataset.pickup); if(!o) return;
    if(f.querySelector("[name=otp]").value.trim()!==o.pickupOtp){ toast("Wrong pickup OTP. Ask the customer to re-check.","error"); return; }
    setStatus(o,"PICKED_UP"); toast(o.id+" picked up. Drop it at "+(partnerOf(o.partnerId)?.name||"the laundry")+".","success"); render();
  }));
  $$("[data-out]").forEach(b=>b.addEventListener("click",()=>{
    const o=DB.orders.find(x=>x.id===b.dataset.out); if(!o) return;
    setStatus(o,"OUT_FOR_DELIVERY"); toast(o.id+" is out for delivery.","success"); render();
  }));
  $$("[data-deliver]").forEach(f=>f.addEventListener("submit",e=>{
    e.preventDefault(); const o=DB.orders.find(x=>x.id===f.dataset.deliver); if(!o) return;
    if(f.querySelector("[name=otp]").value.trim()!==o.deliveryOtp){ toast("Wrong delivery OTP. The customer sees it on tracking.","error"); return; }
    o.proof = f.querySelector("[name=proof]").value.trim() || "OTP verified at door";
    setStatus(o,"DELIVERED"); toast(o.id+" delivered and closed. Well done!","success"); render();
  }));
}

/* ---------- ADMIN ---------- */
let adminTab = "orders";
let adminFilter = "ALL";
function viewAdmin(){
  const orders = DB.orders;
  const revenue = orders.filter(o=>o.status==="DELIVERED").reduce((s,o)=>s+priceOrder(o).total,0);
  const platformEarn = orders.filter(o=>o.status==="DELIVERED").reduce((s,o)=>s+economics(o).platform,0);
  const openComplaints = DB.complaints.filter(c=>c.status==="OPEN").length;
  const tabs = [["orders","Orders"],["dispatch","Dispatch"],["partners","Partners & Riders"],["businesses","B2B Businesses"],["settlements","Settlements"],["complaints","Complaints"+(openComplaints?` (${openComplaints})`:"")]];
  let body = "";
  if(adminTab==="orders"){
    const list = adminFilter==="ALL"?orders:orders.filter(o=>o.status===adminFilter);
    body = `<div class="tabs">${["ALL",...STATUS_FLOW].map(s=>`<button class="tab-btn ${adminFilter===s?"active":""}" data-filter="${s}">${s==="ALL"?"All":STATUS_LABEL[s]}</button>`).join("")}</div>
    ${list.length? list.map(o=>`<div class="order-card rv"><div class="order-head"><span class="order-id">${esc(o.id)}</span><span style="display:flex;gap:8px;flex-wrap:wrap">${modelBadge(o)}${badge(o.status)}</span></div>${orderMeta(o)}
      <div class="action-row"><a class="btn btn-ghost btn-sm" href="#/track?order=${o.id}">Customer tracking</a>
      ${o.status!=="DELIVERED"?`<button class="btn btn-ghost btn-sm" data-advance="${o.id}">Advance status</button>`:""}</div></div>`).join("")
      : `<div class="card empty-state"><h3>No orders in this state</h3><p>Try another filter.</p></div>`}`;
  } else if(adminTab==="dispatch"){
    body = `<div class="table-scroll"><table><thead><tr><th>Order</th><th>Status</th><th>Area</th><th>Laundry partner</th><th>Rider</th><th></th></tr></thead><tbody>
    ${orders.filter(o=>o.status!=="DELIVERED").map(o=>`<tr><td><b>${esc(o.id)}</b><br>${esc(o.customer)}</td><td>${badge(o.status)}</td><td>${esc(o.area)}</td>
      <td><select data-dispatch-partner="${o.id}"><option value="">— unassigned —</option>${DB.partners.filter(p=>p.active).map(p=>`<option value="${p.id}" ${o.partnerId===p.id?"selected":""}>${esc(p.name)}</option>`).join("")}</select></td>
      <td><select data-dispatch-rider="${o.id}"><option value="">— unassigned —</option>${DB.riders.map(r=>`<option value="${r.id}" ${o.riderId===r.id?"selected":""}>${esc(r.name)}</option>`).join("")}</select></td>
      <td><button class="btn btn-primary btn-sm" data-dispatch-save="${o.id}">Save</button></td></tr>`).join("") || `<tr><td colspan="6">No active orders.</td></tr>`}
    </tbody></table></div><p style="color:var(--muted);margin-top:12px">Dispatch changes apply instantly to partner, rider and customer views.</p>`;
  } else if(adminTab==="partners"){
    body = `<h3 style="margin:6px 0 12px">Laundry partners</h3><div class="grid grid-2">${DB.partners.map(p=>`
      <div class="card rv"><div class="order-head"><b>${esc(p.name)}</b><span class="badge ${p.active?"st-READY":"st-REJECTED"}">${p.active?"Active":"Inactive"}</span></div>
      <p>${esc(p.area)} • Rating ${p.rating} • Capacity ${p.capacity} kg/day • ${esc(p.turnaround)} turnaround<br>
      Orders handled: <b>${orders.filter(o=>o.partnerId===p.id).length}</b> • Payouts: <b>${inr(orders.filter(o=>o.partnerId===p.id&&["READY","OUT_FOR_DELIVERY","DELIVERED"].includes(o.status)).reduce((s,o)=>s+economics(o).partnerPayout,0))}</b></p>
      <div class="action-row"><button class="btn btn-ghost btn-sm" data-toggle-partner="${p.id}">${p.active?"Deactivate":"Activate"}</button></div></div>`).join("")}</div>
      <h3 style="margin:22px 0 12px">Delivery riders</h3><div class="grid grid-3">${DB.riders.map(r=>`
      <div class="card rv"><b>${esc(r.name)}</b><p>${esc(r.area)}<br>Active tasks: <b>${orders.filter(o=>o.riderId===r.id&&["MATCHED","READY","OUT_FOR_DELIVERY"].includes(o.status)).length}</b> • Delivered: <b>${orders.filter(o=>o.riderId===r.id&&o.status==="DELIVERED").length}</b></p></div>`).join("")}</div>`;
  } else if(adminTab==="businesses"){
    body = `<div class="grid grid-2">${(DB.businesses||[]).map(b=>{ const bo=businessOrders(b.id); return `<div class="card rv"><div class="order-head"><b>${esc(b.name)}</b><span class="badge ${b.contractStatus==="ACTIVE"?"st-READY":"st-BOOKED"}">${esc(b.contractStatus)}</span></div>
      <p>${esc(b.type)} • ${esc(b.area)} • ${esc(b.schedule)}<br>Partner: <b>${b.partnerId?esc(partnerOf(b.partnerId)?.name||"—"):"Not assigned"}</b> • Orders: <b>${bo.length}</b> • Cycle total: <b>${inr(bo.reduce((s,o)=>s+priceOrder(o).total,0))}</b></p>
      <div class="action-row"><a class="btn btn-ghost btn-sm" href="#/business">Open B2B dashboard</a></div></div>`; }).join("") || `<div class="card empty-state"><h3>No businesses yet</h3></div>`}</div>`;
  } else if(adminTab==="settlements"){
    const rows = orders.filter(o=>["READY","OUT_FOR_DELIVERY","DELIVERED"].includes(o.status));
    body = `<div class="table-scroll"><table><thead><tr><th>Order</th><th>Customer total</th><th>Laundry payout (70%)</th><th>Rider (two-way)</th><th>Platform contribution</th><th>Status</th></tr></thead><tbody>
    ${rows.map(o=>{ const e=economics(o); return `<tr><td><b>${esc(o.id)}</b></td><td>${inr(e.total)}</td><td>${inr(e.partnerPayout)}</td><td>${inr(e.riderPayout)}</td><td><b>${inr(e.platform)}</b></td><td>${badge(o.status)}</td></tr>`; }).join("") || `<tr><td colspan="6">No settleable orders yet.</td></tr>`}
    </tbody></table></div>
    <div class="card" style="margin-top:16px"><h3>Plan economics check</h3><p>Business plan target on a ₹300 order: partner ₹210, delivery ₹60, platform ₹15 after payment/support costs. Live orders above use the same 70% partner share and ₹60 two-way logistics.</p></div>`;
  } else if(adminTab==="complaints"){
    body = DB.complaints.length? DB.complaints.map(c=>`<div class="order-card rv"><div class="order-head"><span class="order-id">${esc(c.id)}</span><span class="badge ${c.status==="OPEN"?"st-BOOKED":"st-DELIVERED"}">${esc(c.status)}</span></div>
      <p style="margin:4px 0"><b>${esc(c.customer)}</b> • Order <a href="#/track?order=${esc(c.orderId)}">${esc(c.orderId)}</a> • ${fmtTime(c.createdAt)}</p>
      <p style="color:var(--muted);margin:4px 0">${esc(c.text)}</p>
      ${c.status==="OPEN"?`<div class="action-row"><button class="btn btn-teal btn-sm" data-resolve="${c.id}">Mark resolved</button></div>`:""}</div>`).join("")
      : `<div class="card empty-state"><h3>No complaints</h3><p>Customer complaints from tracking pages appear here.</p></div>`;
  }
  return `<section class="section"><div class="wrap">
    <div class="dash-hero rv"><span class="eyebrow"><span class="dot"></span> Admin console</span>
      <h1 style="margin-top:12px;font-size:clamp(1.7rem,3vw,2.3rem)">Spinora Operations — B2C • C2C • B2B</h1>
      <p>Orders, dispatch, partners, settlements and complaints — one control room for the HSR Layout pilot.</p></div>
    <div class="stat-grid">
      <div class="stat-card rv"><b>${orders.length}</b><span>Total orders</span></div>
      <div class="stat-card rv d1"><b>${orders.filter(o=>o.status!=="DELIVERED").length}</b><span>Active orders</span></div>
      <div class="stat-card rv d2"><b>${inr(revenue)}</b><span>Delivered revenue</span></div>
      <div class="stat-card rv d3"><b>${inr(platformEarn)}</b><span>Platform contribution</span></div>
      <div class="stat-card rv"><b>${openComplaints}</b><span>Open complaints</span></div>
      <div class="stat-card rv"><b>${orders.filter(o=>o.model==="B2C").length} / ${orders.filter(o=>o.model==="C2C").length} / ${orders.filter(o=>o.model==="B2B").length}</b><span>B2C / C2C / B2B orders</span></div>
    </div>
    <div class="tabs">${tabs.map(([k,l])=>`<button class="tab-btn ${adminTab===k?"active":""}" data-tab="${k}">${l}</button>`).join("")}</div>
    ${body}
    <div class="card" style="margin-top:26px"><h3>Pilot data</h3><p>This build runs on browser-local pilot data so every flow can be tested end to end. Reset restores the seeded HSR Layout demo state.</p>
    <div class="action-row"><button class="btn btn-ghost btn-sm" id="resetDemo">Reset demo data</button></div></div>
  </div></section>`;
}
function initAdmin(){
  $$("[data-tab]").forEach(b=>b.addEventListener("click",()=>{ adminTab=b.dataset.tab; render(); }));
  $$("[data-filter]").forEach(b=>b.addEventListener("click",()=>{ adminFilter=b.dataset.filter; render(); }));
  $$("[data-advance]").forEach(b=>b.addEventListener("click",()=>{
    const o=DB.orders.find(x=>x.id===b.dataset.advance); if(!o) return;
    const i=STATUS_FLOW.indexOf(o.status); if(i<STATUS_FLOW.length-1){ setStatus(o,STATUS_FLOW[i+1]); toast(o.id+" → "+STATUS_LABEL[o.status],"success"); render(); }
  }));
  $$("[data-dispatch-save]").forEach(b=>b.addEventListener("click",()=>{
    const o=DB.orders.find(x=>x.id===b.dataset.dispatchSave); if(!o) return;
    o.partnerId = $(`[data-dispatch-partner="${o.id}"]`).value || null;
    o.riderId = $(`[data-dispatch-rider="${o.id}"]`).value || null;
    if(o.partnerId && o.status==="BOOKED") setStatus(o,"MATCHED"); else saveState(DB);
    toast("Dispatch saved for "+o.id+".","success"); render();
  }));
  $$("[data-toggle-partner]").forEach(b=>b.addEventListener("click",()=>{
    const p=partnerOf(b.dataset.togglePartner); if(!p) return; p.active=!p.active; saveState(DB); toast(p.name+(p.active?" activated.":" deactivated."),"success"); render();
  }));
  $$("[data-resolve]").forEach(b=>b.addEventListener("click",()=>{
    const c=DB.complaints.find(x=>x.id===b.dataset.resolve); if(!c) return; c.status="RESOLVED"; saveState(DB); toast(c.id+" resolved.","success"); render();
  }));
  const rd=$("#resetDemo"); if(rd) rd.addEventListener("click",()=>{ DB=seedState(); saveState(DB); toast("Demo data reset.","success"); render(); });
}

/* ---------- animation inits (content-safe) ---------- */
const REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function initReveal(){
  const els = $$(".rv");
  if(REDUCED || !("IntersectionObserver" in window)) return; // stay fully visible
  els.forEach(el=>el.classList.add("rv-init"));
  const io = new IntersectionObserver(entries=>{
    entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add("rv-in"); io.unobserve(en.target); } });
  }, { threshold: .12 });
  els.forEach(el=>io.observe(el));
  setTimeout(()=>els.forEach(el=>el.classList.add("rv-in")), 1400); // never leave content hidden
}
function initTilt(){
  if(REDUCED || window.matchMedia("(pointer: coarse)").matches) return;
  $$(".tilt").forEach(card=>{
    let raf=null;
    card.addEventListener("mousemove", e=>{
      const r = card.getBoundingClientRect();
      const px = (e.clientX-r.left)/r.width, py=(e.clientY-r.top)/r.height;
      if(raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(()=>{
        card.classList.add("tilting");
        card.style.setProperty("--ry", ((px-.5)*10).toFixed(2)+"deg");
        card.style.setProperty("--rx", ((.5-py)*10).toFixed(2)+"deg");
        card.style.setProperty("--gx", (px*100)+"%"); card.style.setProperty("--gy", (py*100)+"%");
      });
    });
    card.addEventListener("mouseleave", ()=>{ card.classList.remove("tilting"); card.style.setProperty("--rx","0deg"); card.style.setProperty("--ry","0deg"); });
  });
  const hub = $("#hubScene");
  if(hub){
    const wrap = hub.parentElement;
    wrap.addEventListener("mousemove", e=>{
      const r = wrap.getBoundingClientRect();
      const px=(e.clientX-r.left)/r.width-.5, py=(e.clientY-r.top)/r.height-.5;
      hub.style.transform = `rotateY(${(px*14).toFixed(2)}deg) rotateX(${(-py*10).toFixed(2)}deg)`;
    });
    wrap.addEventListener("mouseleave", ()=>{ hub.style.transform=""; });
  }
}
function initFlip(){
  $$("[data-flip]").forEach(scene=>{
    scene.setAttribute("tabindex","0"); scene.setAttribute("role","button"); scene.setAttribute("aria-label","Flip card for details");
    const flip = e=>{ if(e.target.closest("a")) return; scene.classList.toggle("flipped"); };
    scene.addEventListener("click", flip);
    scene.addEventListener("keydown", e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); flip(e); } });
    scene.addEventListener("mouseenter", ()=>{ if(window.matchMedia("(pointer:fine)").matches) scene.classList.add("flipped"); });
    scene.addEventListener("mouseleave", ()=>scene.classList.remove("flipped"));
  });
}
function initParallax(){
  if(REDUCED) return;
  const layers = $$(".parallax-layer"); if(!layers.length) return;
  let ticking=false;
  const onScroll=()=>{
    if(ticking) return; ticking=true;
    requestAnimationFrame(()=>{
      const y = window.scrollY;
      layers.forEach(l=>{ const sp=parseFloat(l.dataset.speed||"0.1"); l.style.transform=`translate3d(0,${(y*sp).toFixed(1)}px,0)`; });
      ticking=false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive:true }); onScroll();
}
function initBA(){
  const stage=$("#baStage"); if(!stage) return;
  const fresh=$("#baFresh"), handle=$("#baHandle"), knob=$("#baKnob"), range=$("#baRange");
  const set = pct=>{
    pct=Math.max(0,Math.min(100,pct));
    fresh.style.clipPath = `inset(0 0 0 ${pct}%)`;
    handle.style.left = pct+"%"; range.value=pct; knob.setAttribute("aria-valuenow", Math.round(pct));
  };
  const fromEvent = e=>{
    const r=stage.getBoundingClientRect();
    const x=(e.touches?e.touches[0].clientX:e.clientX);
    set(((x-r.left)/r.width)*100);
  };
  let dragging=false;
  stage.addEventListener("pointerdown", e=>{ dragging=true; stage.setPointerCapture(e.pointerId); fromEvent(e); });
  stage.addEventListener("pointermove", e=>{ if(dragging) fromEvent(e); });
  stage.addEventListener("pointerup", ()=>dragging=false);
  stage.addEventListener("pointercancel", ()=>dragging=false);
  range.addEventListener("input", ()=>set(Number(range.value)));
  $("#baBefore").addEventListener("click", ()=>set(0));
  $("#baAfter").addEventListener("click", ()=>set(100));
  knob.addEventListener("keydown", e=>{
    const cur=Number(range.value);
    if(e.key==="ArrowLeft") set(cur-5); if(e.key==="ArrowRight") set(cur+5);
  });
  set(50);
}
function initParticles(){
  const canvas=$("#particleCanvas"); if(!canvas) return;
  const pulseBtn=$("#pulseBtn"), pauseBtn=$("#pulsePause");
  if(REDUCED){ if(pulseBtn) pulseBtn.disabled=true; if(pauseBtn) pauseBtn.disabled=true; return; }
  const ctx=canvas.getContext("2d"); if(!ctx) return;
  let w,h,parts=[],raf=null,running=false;
  const resize=()=>{
    const r=canvas.parentElement.getBoundingClientRect();
    w=canvas.width=Math.max(300,r.width); h=canvas.height=Math.max(200,r.height);
    const n=Math.min(70, Math.floor(w/16));
    parts=Array.from({length:n},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*2+0.6,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,hue:Math.random()<.7?"167,139,250":"103,232,249"}));
  };
  let draw=()=>{
    ctx.clearRect(0,0,w,h);
    parts.forEach(p=>{
      p.x+=p.vx; p.y+=p.vy;
      if(p.x<0||p.x>w) p.vx*=-1; if(p.y<0||p.y>h) p.vy*=-1;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle=`rgba(${p.hue},.75)`; ctx.fill();
    });
    ctx.lineWidth=1;
    for(let i=0;i<parts.length;i++) for(let j=i+1;j<parts.length;j++){
      const a=parts[i],b=parts[j],dx=a.x-b.x,dy=a.y-b.y,d=dx*dx+dy*dy;
      if(d<110*110){ ctx.strokeStyle=`rgba(167,139,250,${(1-d/12100)*.28})`; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke(); }
    }
    if(running) raf=requestAnimationFrame(draw);
  };
  let paused=false, burst=0;
  const io=new IntersectionObserver(es=>{
    es.forEach(en=>{
      if(en.isIntersecting && !running && !paused){ running=true; resize(); draw(); }
      else if(!en.isIntersecting && running){ running=false; if(raf) cancelAnimationFrame(raf); }
    });
  },{threshold:.05});
  io.observe(canvas);
  window.addEventListener("resize", ()=>{ if(running) resize(); });
  if(pulseBtn) pulseBtn.addEventListener("click",()=>{
    burst=60;
    for(let i=0;i<26;i++) parts.push({x:w/2+(Math.random()-.5)*120,y:h/2+(Math.random()-.5)*80,r:Math.random()*2.6+1,vx:(Math.random()-.5)*2.4,vy:(Math.random()-.5)*2.4,hue:Math.random()<.5?"103,232,249":"251,191,36",life:60});
    if(!running && !paused){ running=true; resize(); draw(); }
    toast("FRESH pulse — Spinora freshness engine boosted.","success");
  });
  if(pauseBtn) pauseBtn.addEventListener("click",()=>{
    paused=!paused; pauseBtn.textContent=paused?"Resume":"Pause"; pauseBtn.setAttribute("aria-pressed",paused?"true":"false");
    if(paused){ running=false; if(raf) cancelAnimationFrame(raf); ctx.clearRect(0,0,w,h); }
    else { running=true; resize(); draw(); }
  });
  const baseDraw = draw;
  draw = ()=>{
    parts = parts.filter(p=> p.life===undefined || --p.life>0);
    baseDraw();
  };
}

function initShowcase(){
  const sec=$("#showcase"); if(!sec) return;
  const steps=$$(".show-step",sec), prog=$("#showProgress"), bar=$("#phoneBarFill");
  const setStep=i=>{
    steps.forEach((s,j)=>s.classList.toggle("active", j<=i));
    if(prog) prog.style.width = [18,55,100][i]+"%";
    if(bar) bar.style.width = [30,65,100][i]+"%";
  };
  if(REDUCED){ setStep(2); sec.style.setProperty("--showP","1"); return; }
  let ticking=false;
  const onScroll=()=>{
    if(ticking) return; ticking=true;
    requestAnimationFrame(()=>{
      const r=sec.getBoundingClientRect();
      let done;
      if(sec.offsetHeight > window.innerHeight*1.2){
        const total=Math.max(1, sec.offsetHeight - window.innerHeight);
        done=Math.min(1, Math.max(0, -r.top/total));
      } else {
        done=Math.min(1, Math.max(0, (window.innerHeight - r.top)/(r.height + window.innerHeight)));
      }
      sec.style.setProperty("--showP", done.toFixed(3));
      setStep(done<.34?0:done<.7?1:2);
      ticking=false;
    });
  };
  window.addEventListener("scroll", onScroll, {passive:true});
  onScroll();
}
function initFaq(){
  $$("[data-faq]").forEach(btn=>btn.addEventListener("click",()=>{
    const item=btn.closest(".faq-item"); const open=item.classList.toggle("open");
    btn.setAttribute("aria-expanded", open?"true":"false");
  }));
}


/* ---------- spatial browsing + 3D scroll (progressive enhancement) ---------- */
function updateScroll3d(){
  const vh = window.innerHeight || 800;
  $$(".scroll3d").forEach(el=>{
    const r = el.getBoundingClientRect();
    if(r.bottom < -80 || r.top > vh + 80) return;
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.85)));
    el.style.setProperty("--sp", p.toFixed(3));
  });
}
function initSpatial(){
  const scrollToId = id=>{
    const t = document.getElementById(id); if(!t) return;
    t.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
  };
  $$("[data-scrollto]").forEach(el=>el.addEventListener("click", e=>{ e.preventDefault(); scrollToId(el.dataset.scrollto); }));
  const dots = $$(".spatial-dots button");
  if(dots.length && "IntersectionObserver" in window){
    const io = new IntersectionObserver(entries=>{
      entries.forEach(en=>{
        if(en.isIntersecting) dots.forEach(d=>d.classList.toggle("active", d.dataset.scrollto===en.target.id));
      });
    }, { rootMargin: "-40% 0px -50% 0px" });
    ["top","how","showcase","services","models","partners-3d","how-we-win","faq-home"].forEach(id=>{ const t=document.getElementById(id); if(t) io.observe(t); });
  }
  const qb = $("#quickBook");
  if(qb) qb.addEventListener("submit", e=>{ e.preventDefault(); const s=$("#qbService"); location.hash = "#/book?service=" + encodeURIComponent(s?s.value:"wash-fold"); });
  const car = $("#spatialCarousel");
  if(car){
    const cards = $$("[data-spatial-card]", car);
    const layout = ()=>{
      if(REDUCED){ cards.forEach(cd=>cd.style.transform=""); return; }
      const mid = car.scrollLeft + car.clientWidth/2;
      cards.forEach(cd=>{
        const c = cd.offsetLeft + cd.offsetWidth/2;
        const off = Math.max(-1.4, Math.min(1.4, (c - mid) / Math.max(1, cd.offsetWidth)));
        const ry = (-off * 26).toFixed(2);
        const tz = (-Math.abs(off) * 90).toFixed(1);
        const sc = (1 - Math.min(.06, Math.abs(off)*.045)).toFixed(3);
        cd.style.transform = `rotateY(${ry}deg) translateZ(${tz}px) scale(${sc})`;
      });
    };
    let tick=false;
    car.addEventListener("scroll", ()=>{ if(tick) return; tick=true; requestAnimationFrame(()=>{ layout(); tick=false; }); }, {passive:true});
    window.addEventListener("resize", layout);
    const step = ()=> (cards[0] ? cards[0].offsetWidth + 18 : 320);
    const prev=$("#spatialPrev"), next=$("#spatialNext");
    if(prev) prev.addEventListener("click", ()=>car.scrollBy({left:-step(), behavior: REDUCED?"auto":"smooth"}));
    if(next) next.addEventListener("click", ()=>car.scrollBy({left:step(), behavior: REDUCED?"auto":"smooth"}));
    layout();
  }
  if(REDUCED){ $$(".scroll3d").forEach(el=>el.style.setProperty("--sp","1")); return; }
  document.documentElement.classList.add("spatial-on");
  const hero = $(".hero");
  let ticking=false;
  const onScroll=()=>{
    if(ticking) return; ticking=true;
    requestAnimationFrame(()=>{
      updateScroll3d();
      if(hero){
        const hh = Math.max(1, hero.offsetHeight);
        const p = Math.min(1, Math.max(0, window.scrollY / hh));
        hero.style.setProperty("--heroP", p.toFixed(3));
      }
      ticking=false;
    });
  };
  window.addEventListener("scroll", onScroll, {passive:true});
  window.addEventListener("resize", onScroll);
  onScroll();
}

/* ---------- router ---------- */
function parseRoute(){
  const raw = location.hash.replace(/^#\/?/,"");
  const [path, qs] = raw.split("?");
  return { path: path||"", params: new URLSearchParams(qs||"") };
}
function render(){
  const { path, params } = parseRoute();
  const app = $("#app");
  let html="", init=null, routeName="home";
  if(path==="" ){ html=viewHome(); routeName="home"; init=()=>{ initBA(); initParticles(); initFlip(); initFaq(); initShowcase(); }; }
  else if(path==="book"){ html=viewBook(params); routeName="book"; init=()=>initBook(); }
  else if(path==="track"){ html=viewTrack(params); routeName="track"; init=()=>initTrack(params); }
  else if(path==="partner"){ html=viewPartner(); routeName="partner"; init=()=>initPartner(); }
  else if(path==="delivery"){ html=viewDelivery(); routeName="delivery"; init=()=>initDelivery(); }
  else if(path==="admin"){ html=viewAdmin(); routeName="admin"; init=()=>initAdmin(); }
  else if(path==="business"){ html=viewBusiness(); routeName="business"; init=()=>initBusiness(); }
  else if(path==="pricing"){ html=viewPricing(); routeName="pricing"; }
  else if(path==="faq"){ html=viewFaq(); routeName="faq"; init=()=>initFaq(); }
  else { html=`<section class="section"><div class="wrap" style="max-width:680px"><div class="card empty-state">${ICONS.empty}<h2>Page not found</h2><p>That page does not exist. Head back home or book a pickup.</p><div class="action-row" style="justify-content:center"><a class="btn btn-primary btn-sm" href="#/">Go home</a><a class="btn btn-ghost btn-sm" href="#/book">Book a pickup</a></div></div></div></section>`; }
  app.innerHTML = html;
  app.classList.remove("page-enter"); void app.offsetWidth; app.classList.add("page-enter");
  $$("[data-route]").forEach(a=>a.classList.toggle("active", a.dataset.route===routeName));
  const tabIdx = {home:0,book:1,track:2,partner:3}[routeName];
  const tabbar = $("#glassTabbar");
  if(tabbar){ tabbar.style.setProperty("--tab-i", tabIdx===undefined?0:tabIdx);
    $$("[data-tab]",tabbar).forEach(a=>a.classList.toggle("active", a.dataset.tab===routeName));
    tabbar.classList.toggle("no-active", tabIdx===undefined); }
  const _mn=$("#mobileNav"); if(_mn){_mn.classList.remove("open"); _mn.setAttribute("aria-hidden","true");} document.body.classList.remove("menu-lock"); $("#menuBtn").setAttribute("aria-expanded","false");
  window.scrollTo({top:0});
  if(init) init();
  initReveal(); initTilt(); initParallax(); initSpatial();
  document.title = ({home:"Spinora — Laundry, Handled. Book • Pickup • Wash • Track • Deliver | Shaivika Groups",book:"Book a Pickup — Spinora",track:"Track Order — Spinora",partner:"Laundry Partner Dashboard — Spinora",delivery:"Delivery Partner — Spinora",admin:"Admin Console — Spinora",business:"Spinora for Business — B2B Laundry",pricing:"Pricing — Spinora",faq:"FAQ — Spinora"})[routeName] || document.title;
}
window.addEventListener("hashchange", render);
(function initMobileMenu(){
  const nav=$("#mobileNav"), btn=$("#menuBtn"), closeBtn=$("#menuClose");
  if(!nav||!btn) return;
  const setOpen=(open)=>{
    nav.classList.toggle("open",open);
    nav.setAttribute("aria-hidden", open?"false":"true");
    btn.setAttribute("aria-expanded", open?"true":"false");
    btn.setAttribute("aria-label", open?"Close menu":"Open menu");
    document.body.classList.toggle("menu-lock",open);
  };
  btn.addEventListener("click", ()=>setOpen(!nav.classList.contains("open")));
  if(closeBtn) closeBtn.addEventListener("click", ()=>setOpen(false));
  nav.addEventListener("click", e=>{ if(e.target===nav) setOpen(false); });
  $$("a",nav).forEach(a=>a.addEventListener("click", ()=>setOpen(false)));
  document.addEventListener("keydown", e=>{ if(e.key==="Escape" && nav.classList.contains("open")) setOpen(false); });
})();
(function initMegaMenu(){
  const btn=$("#servicesBtn"), menu=$("#megaMenu"); if(!btn||!menu) return;
  const wrap=btn.closest(".nav-drop");
  const close=()=>{ menu.classList.remove("open"); btn.setAttribute("aria-expanded","false"); };
  btn.addEventListener("click", e=>{ e.stopPropagation(); const open=menu.classList.toggle("open"); btn.setAttribute("aria-expanded", open?"true":"false"); });
  wrap.addEventListener("mouseenter", ()=>{ if(window.matchMedia("(pointer:fine)").matches){ menu.classList.add("open"); btn.setAttribute("aria-expanded","true"); } });
  wrap.addEventListener("mouseleave", ()=>{ if(window.matchMedia("(pointer:fine)").matches) close(); });
  document.addEventListener("click", e=>{ if(!wrap.contains(e.target)) close(); });
  document.addEventListener("keydown", e=>{ if(e.key==="Escape") close(); });
  $$("a",menu).forEach(a=>a.addEventListener("click",close));
})();
render();

/* Liquid Glass chrome: condensing pill nav + frosted search overlay */
(function initGlassChrome(){
  const header = document.querySelector(".site-header");
  const onScroll = ()=>{ if(header) header.classList.toggle("condensed", window.scrollY > 40); };
  window.addEventListener("scroll", onScroll, {passive:true}); onScroll();
  const overlay = $("#searchOverlay"), openBtn = $("#searchBtn"), closeBtn = $("#searchClose"), form = $("#searchForm");
  if(!overlay || !openBtn) return;
  const open = ()=>{ overlay.hidden=false; const i=$("#searchOrderId"); if(i) setTimeout(()=>i.focus(),30); };
  const close = ()=>{ overlay.hidden=true; openBtn.focus(); };
  openBtn.addEventListener("click", open);
  if(closeBtn) closeBtn.addEventListener("click", close);
  overlay.addEventListener("click", e=>{ if(e.target===overlay) close(); });
  document.addEventListener("keydown", e=>{ if(e.key==="Escape" && !overlay.hidden) close(); });
  if(form) form.addEventListener("submit", e=>{ e.preventDefault(); const v=$("#searchOrderId").value.trim(); close(); location.hash = v ? "#/track?order="+encodeURIComponent(v.toUpperCase()) : "#/track"; });
})();
