import { api, cfg, configProblem, currentEnv, environments, esc, session, signOut } from "/admin/admin.js?v=3";

/** Photos on the server's own disk come back as paths; R2/S3 ones as full https links. */
function media(u) {
  if (!u) return null;
  if (u.startsWith("/")) return cfg.apiBaseUrl.replace(/\/+$/, "") + u;
  return /^https:\/\//.test(u) ? u : null;
}

const s0 = session();
if (!s0 || configProblem()) location.replace("/admin/login/");

const me = s0?.user || {};
const canLive = !!(me.isSuperAdmin || me.canLiveTrack);
document.getElementById("me").textContent = me.fullName || me.email || "";
document.getElementById("role").textContent = me.isSuperAdmin ? "Super admin" : "Admin";
if (currentEnv() !== "production") {
  const envTag = document.getElementById("env");
  envTag.textContent = environments().find((e) => e.key === currentEnv())?.label || currentEnv();
  envTag.hidden = false;
}
document.getElementById("signout").addEventListener("click", async () => { await signOut(); location.replace("/admin/login/"); });

const msgEl = document.getElementById("msg");
const show = (t) => { msgEl.textContent = t || ""; msgEl.hidden = !t; };
const view = document.getElementById("view");

const TABS = [
  ...(canLive ? [["live", "Live"], ["orders", "Orders"], ["payments", "Payments"], ["wallets", "Wallets"]] : []),
  ["verifications", "Verifications"],
  ["admins", "Admins"],
];
let tab = (location.hash || "").slice(1);
if (!TABS.some(([k]) => k === tab)) tab = TABS[0][0];

const state = { live: null, events: [], since: null, verifications: null, admins: null, updated: null, kind: "all" };
const KINDS = [["all", "Everything"], ["booking", "Bookings"], ["payment", "Payments"], ["wallet", "Wallets"], ["review", "Reviews"], ["signup", "Sign-ups"]];

function fail(e) {
  if (e.message === "signed-out") { location.replace("/admin/login/"); return; }
  show(e.message);
}

// ---------- tabs (scroll sideways on small screens, and swipe left/right on the content)

function renderTabs() {
  const counts = { live: state.live?.summary?.waitingForPro, verifications: state.verifications?.length };
  document.getElementById("tabs").innerHTML = TABS.map(([k, label]) =>
    `<button role="tab" data-tab="${k}" aria-selected="${k === tab}">${label}${counts[k] ? `<span class="count">${counts[k]}</span>` : ""}</button>`).join("");
  document.querySelector(`[data-tab="${tab}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
}
document.getElementById("tabs").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-tab]");
  if (b) go(b.dataset.tab);
});
function go(k) { tab = k; history.replaceState(null, "", "#" + k); show(""); renderTabs(); render(); load(); }

let touchX = null, touchY = null;
view.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; }, { passive: true });
view.addEventListener("touchend", (e) => {
  if (touchX == null) return;
  const dx = e.changedTouches[0].clientX - touchX, dy = e.changedTouches[0].clientY - touchY;
  touchX = null;
  if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx)) return;
  const i = TABS.findIndex(([k]) => k === tab) + (dx < 0 ? 1 : -1);
  if (i >= 0 && i < TABS.length) go(TABS[i][0]);
});

// ---------- formatting

const rupees = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const time = (ms) => ms ? new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "";
const slot = (m) => { const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, "0"); return `${((h + 11) % 12) + 1}:${mm} ${h < 12 ? "AM" : "PM"}`; };
const STATUS = { REQUESTED: "Waiting for the pro", ACCEPTED: "Confirmed", IN_PROGRESS: "Work in progress", COMPLETED: "Completed", REJECTED: "Declined", CANCELLED: "Cancelled" };
const PURPOSE = { BOOKING_FEE: "Booking fee", WALLET_TOPUP: "Pro wallet top-up", JOB_PAYMENT: "Job payment", CUSTOMER_TOPUP: "Customer wallet top-up", BUNDLE: "Bill payment" };

function paidPill(o) {
  if (o.jobPaid) return `<span class="pill good">Paid in app</span>`;
  if (o.cashStatus === "CONFIRMED") return `<span class="pill good">Cash, confirmed by both</span>`;
  if (o.cashStatus === "CLAIMED") return `<span class="pill warn">Cash, waiting for customer</span>`;
  if (o.cashStatus === "DISPUTED") return `<span class="pill bad">Cash disputed</span>`;
  if (o.status === "COMPLETED") return `<span class="pill warn">Not paid yet</span>`;
  return o.paidAmount > 0 ? `<span class="pill">${rupees(o.paidAmount)} paid</span>` : "";
}

function orderCard(o) {
  const contract = o.isContract ? `<span class="pill">${o.contractStatus ? "Contract: " + esc(o.contractStatus.toLowerCase()) : "Contract job"}</span>` : "";
  const review = o.reviewed ? `<span class="pill good">Reviewed${o.rating ? " " + o.rating + "★" : ""}</span>` : "";
  return `<div class="card-a"><div class="row">
    <span class="title">#${o.id} · ${esc(o.serviceTitle)}</span><span class="amount">${rupees(o.total)}</span></div>
    <div class="meta">${esc(o.customerName)} → ${esc(o.proName)} · ${esc(o.date)} ${slot(o.startMinute)}${o.lastEvent ? " · " + esc(o.lastEvent) : ""}</div>
    <div class="actions"><span class="pill">${STATUS[o.status] || esc(o.status)}</span>${paidPill(o)}${review}${contract}</div></div>`;
}

// ---------- views

function renderLive() {
  const l = state.live;
  if (!l) return `<p class="empty">Loading…</p>`;
  const s = l.summary || {};
  const stats = [
    ["Waiting for a pro", s.waitingForPro], ["Confirmed", s.confirmed], ["In progress", s.inProgress],
    ["Completed today", s.completedToday], ["Cancelled today", s.cancelledToday], ["Paid today", rupees(s.paidToday)],
    ["Top-ups today", rupees(s.topUpsToday)], ["New users today", s.newUsersToday], ["Done but unpaid", s.unpaidCompleted],
  ].map(([k, v]) => `<div class="stat"><b>${v ?? 0}</b><span>${k}</span></div>`).join("");
  const label = Object.fromEntries(KINDS);
  const events = state.events.filter((e) => state.kind === "all" || e.kind === state.kind);
  const feed = events.length ? events.slice(0, 100).map((e) => `<div class="card-a"><div class="row">
      <span class="kind">${esc(label[e.kind] || e.kind)}</span>
      <span class="title">${esc(e.title)}</span><span class="meta end">${time(e.at)}</span></div>
      ${e.detail ? `<div class="meta">${esc(e.detail)}</div>` : ""}</div>`).join("") : `<p class="empty">Nothing here yet today.</p>`;
  const chips = KINDS.map(([k, t]) => `<button type="button" data-kind="${k}" aria-pressed="${state.kind === k}">${t}</button>`).join("");
  return `<p class="updated">Updated ${time(state.updated)} · refreshes every 10 seconds</p>
    <div class="grid">${stats}</div><div class="section"><h2>What just happened</h2><div class="chips">${chips}</div><div class="list">${feed}</div></div>`;
}

function renderOrders() {
  const l = state.live;
  if (!l) return `<p class="empty">Loading…</p>`;
  const stages = [
    ["Waiting for the pro", (o) => o.status === "REQUESTED"],
    ["Confirmed", (o) => o.status === "ACCEPTED"],
    ["Work in progress", (o) => o.status === "IN_PROGRESS"],
    ["Done, payment open", (o) => o.status === "COMPLETED" && !o.jobPaid && o.cashStatus !== "CONFIRMED"],
    ["Done and paid", (o) => o.status === "COMPLETED" && (o.jobPaid || o.cashStatus === "CONFIRMED") && !o.reviewed],
    ["Reviewed", (o) => o.status === "COMPLETED" && (o.jobPaid || o.cashStatus === "CONFIRMED") && o.reviewed],
    ["Cancelled or declined", (o) => o.status === "CANCELLED" || o.status === "REJECTED"],
  ];
  const out = stages.map(([title, f]) => {
    const list = (l.orders || []).filter(f);
    return list.length ? `<div class="section"><h2>${title} (${list.length})</h2><div class="list">${list.map(orderCard).join("")}</div></div>` : "";
  }).join("");
  return `<p class="updated">Updated ${time(state.updated)}</p>` + (out || `<p class="empty">No orders yet.</p>`);
}

function renderPayments() {
  const l = state.live;
  if (!l) return `<p class="empty">Loading…</p>`;
  const list = (l.payments || []).map((p) => {
    const cls = p.status === "PAID" ? "good" : p.status === "FAILED" || p.status === "EXPIRED" ? "bad" : p.status === "REFUNDED" ? "warn" : "";
    return `<div class="card-a"><div class="row"><span class="title">${PURPOSE[p.purpose] || esc(p.purpose)}</span><span class="amount">${rupees(p.amount)}</span></div>
      <div class="meta">${esc(p.userName)}${p.bookingId ? " · order #" + p.bookingId : ""} · ${time(p.updatedAt)}</div>
      <div class="actions"><span class="pill ${cls}">${esc(p.status.toLowerCase())}</span><span class="pill">${esc(String(p.mode).toLowerCase())}</span></div></div>`;
  }).join("");
  return list ? `<div class="list">${list}</div>` : `<p class="empty">No payments yet.</p>`;
}

function renderWallets() {
  const l = state.live;
  if (!l) return `<p class="empty">Loading…</p>`;
  const list = (l.wallet || []).map((w) => `<div class="card-a"><div class="row">
      <span class="title">${esc(w.label)}</span><span class="amount ${w.amount < 0 ? "minus" : "plus"}">${w.amount < 0 ? "−" : "+"}${rupees(Math.abs(w.amount))}</span></div>
      <div class="meta">${esc(w.ownerName)} · ${w.wallet === "pro" ? "Pro wallet" : "Customer wallet"}${w.bookingId ? " · order #" + w.bookingId : ""} · ${time(w.createdAt)}</div>
      ${w.note ? `<div class="meta">${esc(w.note)}</div>` : ""}</div>`).join("");
  return list ? `<div class="list">${list}</div>` : `<p class="empty">No wallet movements yet.</p>`;
}

function renderVerifications() {
  const v = state.verifications;
  if (!v) return `<p class="empty">Loading…</p>`;
  if (!v.length) return `<p class="empty">No identity checks are waiting.</p>`;
  return `<div class="list">${v.map((x) => {
    const photos = [["ID photo", x.idPhotoUrl], ["Aadhaar photo", x.photoUrl], ["Live selfie", x.selfieUrl], ["Profile photo", x.avatarUrl]]
      .map(([c, u]) => [c, media(u)])
      .filter(([, u]) => u)
      .map(([c, u]) => `<figure><img src="${esc(u)}" alt="${c}" data-full="${esc(u)}" loading="lazy"><figcaption>${c}</figcaption></figure>`).join("");
    const checks = [
      x.method === "ID_PHOTO" ? `<span class="pill">ID photo${x.idType ? ": " + esc(x.idType) : ""}</span>` : `<span class="pill">Aadhaar file</span>`,
      x.nameMatches ? `<span class="pill good">Name matches</span>` : `<span class="pill warn">Name differs</span>`,
      x.method !== "ID_PHOTO" ? (x.signatureValid ? `<span class="pill good">Signature valid</span>` : `<span class="pill bad">Signature not valid</span>`) : "",
      x.mobileMatches === true ? `<span class="pill good">Phone matches</span>` : x.mobileMatches === false ? `<span class="pill warn">Phone differs</span>` : "",
      x.faceSimilarity != null ? `<span class="pill ${x.faceSimilarity >= 95 ? "good" : x.faceSimilarity < 70 ? "bad" : "warn"}">Face match ${Math.round(x.faceSimilarity)}%</span>` : "",
      x.livenessConfidence != null ? `<span class="pill ${x.livenessConfidence >= 90 ? "good" : x.livenessConfidence < 50 ? "bad" : "warn"}">Live check ${Math.round(x.livenessConfidence)}%</span>` : "",
    ].join("");
    return `<div class="card-a"><div class="row"><span class="title">${esc(x.accountName)}</span>
        <span class="meta">${x.subject === "CUSTOMER" ? "Customer" : "Pro"} · ${time(x.createdAt)}</span></div>
      <div class="meta">Name on the ID: ${esc(x.verifiedName)}${x.birthYear ? " · born " + x.birthYear : ""}${x.refLast4 ? " · ends " + esc(x.refLast4) : ""}</div>
      <div class="photos">${photos || `<p class="empty">No photos came with this check.</p>`}</div>
      <div class="actions">${checks}</div>
      ${x.autoSummary ? `<div class="meta">${esc(x.autoSummary)}</div>` : ""}
      <div class="actions"><button class="btn-a small" data-approve="${x.id}">Approve</button><button class="btn-a ghost small" data-reject="${x.id}">Reject</button></div></div>`;
  }).join("")}</div>`;
}

function renderAdmins() {
  const a = state.admins;
  if (!a) return `<p class="empty">Loading…</p>`;
  return `<div class="list">${a.map((x) => {
    const toggle = me.isSuperAdmin && !x.isSuperAdmin
      ? `<label class="switch"><input type="checkbox" data-live="${esc(x.email)}" ${x.canLiveTrack ? "checked" : ""}> Live tracking</label>`
      : `<span class="pill ${x.canLiveTrack || x.isSuperAdmin ? "good" : ""}">${x.isSuperAdmin ? "Super admin, sees everything" : x.canLiveTrack ? "Can see live tracking" : "No live tracking"}</span>`;
    return `<div class="card-a"><div class="row"><span class="title">${esc(x.fullName || x.email)}</span>
        <span class="meta">${esc(x.email)}${x.active ? "" : " · hasn't signed in yet"}</span></div>
      <div class="actions">${toggle}</div></div>`;
  }).join("")}</div>${me.isSuperAdmin ? "" : `<p class="empty">Only the super admin can change live-tracking access.</p>`}`;
}

function render() {
  view.innerHTML = ({ live: renderLive, orders: renderOrders, payments: renderPayments, wallets: renderWallets, verifications: renderVerifications, admins: renderAdmins }[tab])();
}

// ---------- actions

view.addEventListener("click", async (e) => {
  const chip = e.target.closest("button[data-kind]");
  if (chip) { state.kind = chip.dataset.kind; render(); return; }
  const img = e.target.closest("img[data-full]");
  if (img) {
    const v = document.createElement("div");
    v.className = "viewer";
    const big = document.createElement("img");
    big.src = img.dataset.full; big.alt = img.alt;
    v.appendChild(big);
    v.addEventListener("click", () => v.remove());
    document.body.appendChild(v);
    return;
  }
  const ap = e.target.closest("[data-approve]"), rj = e.target.closest("[data-reject]");
  if (ap || rj) {
    const id = (ap || rj).dataset.approve || (ap || rj).dataset.reject;
    let note = null;
    if (rj) { note = prompt("Why is it rejected? The person will see this."); if (note === null) return; }
    (ap || rj).disabled = true;
    try { await api(`/admin/verifications/${id}`, { method: "PUT", body: { approve: !!ap, note } }); await loadVerifications(); }
    catch (err) { fail(err); (ap || rj).disabled = false; }
  }
});
view.addEventListener("change", async (e) => {
  const box = e.target.closest("input[data-live]");
  if (!box) return;
  box.disabled = true;
  try {
    state.admins = await api("/admin/admins/live-tracking", { method: "POST", body: { email: box.dataset.live, allowed: box.checked } });
    render();
  } catch (err) { box.checked = !box.checked; box.disabled = false; fail(err); }
});

// ---------- loading

async function loadLive() {
  try {
    const l = await api("/admin/live" + (state.since ? "?since=" + state.since : ""));
    const seen = new Set(state.events.map((e) => e.kind + e.at + e.title));
    state.events = [...(l.events || []).filter((e) => !seen.has(e.kind + e.at + e.title)), ...state.events]
      .sort((a, b) => b.at - a.at).slice(0, 300);
    state.live = l; state.since = l.now; state.updated = l.now;
  } catch (e) {
    if (e.status === 403) {
      show("Live tracking was turned off for you. Sign out and back in to refresh your access.");
      state.live = { summary: {}, orders: [], payments: [], wallet: [], events: [] };
      return;
    }
    throw e;
  }
}
async function loadVerifications() { state.verifications = await api("/admin/verifications"); renderTabs(); if (tab === "verifications") render(); }
async function loadAdmins() { state.admins = await api("/admin/admins"); }

async function load() {
  try {
    if (["live", "orders", "payments", "wallets"].includes(tab)) await loadLive();
    else if (tab === "verifications") await loadVerifications();
    else if (tab === "admins") await loadAdmins();
    renderTabs(); render();
  } catch (e) { fail(e); }
}

renderTabs(); render(); load();
if (tab !== "verifications") loadVerifications().catch(() => {});
setInterval(() => {
  if (document.hidden) return;
  if (["live", "orders", "payments", "wallets"].includes(tab)) load();
}, 10_000);
