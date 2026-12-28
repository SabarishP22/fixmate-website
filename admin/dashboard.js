import { api, cfg, configProblem, currentEnv, environments, esc, session, signOut } from "/admin/admin.js?v=5";
import * as money from "/admin/money.js?v=1";

// ---------------------------------------------------------------- setup

const s0 = session();
if (!s0 || configProblem()) location.replace("/admin/login/");

const me = s0?.user || {};
const canLive = !!(me.isSuperAdmin || me.canLiveTrack);
// ID checks are support work: an admin set to finance only can't open them.
const canVerify = me.adminScope !== "FINANCE";
const canCases = canVerify;
const canMoney = me.adminScope !== "SUPPORT";
const $ = (id) => document.getElementById(id);
const view = $("view");

$("me").textContent = me.fullName || me.email || "";
$("role").textContent = me.isSuperAdmin ? "Super admin" : "Admin";
$("avatar").textContent = (me.fullName || me.email || "?").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
if (currentEnv() !== "production") {
  $("env").textContent = environments().find((e) => e.key === currentEnv())?.label || currentEnv();
  $("env").hidden = false;
}
$("signout").addEventListener("click", async () => { await signOut(); location.replace("/admin/login/"); });

const show = (t) => { $("msg").textContent = t || ""; $("msg").hidden = !t; };
function fail(e) {
  if (e.message === "signed-out") { location.replace("/admin/login/"); return; }
  show(e.message);
}

// ---------------------------------------------------------------- icons (inline, no external requests)

const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  overview: I('<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>'),
  orders: I('<path d="M9 5h10M9 12h10M9 19h10"/><circle cx="4.5" cy="5" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="19" r="1.2"/>'),
  payments: I('<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M7 15h3"/>'),
  wallets: I('<path d="M4 7a2 2 0 0 1 2-2h11v4"/><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M16 13.5h2"/>'),
  verifications: I('<path d="M12 3l7 3v6c0 4.2-3 7.6-7 9-4-1.4-7-4.8-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>'),
  admins: I('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5.5 6.5-5.5s5.7 2.1 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.6.8 2.7 2.6 3 5.2"/>'),
  booking: I('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  payment: I('<path d="M12 3v18M16.5 7.5c-.8-1.3-2.4-2-4.5-2-2.6 0-4.3 1.3-4.3 3.1 0 4.4 9 2.3 9 6.6 0 1.9-1.9 3.3-4.7 3.3-2.3 0-4-.8-4.9-2.2"/>'),
  wallet: I('<path d="M4 7a2 2 0 0 1 2-2h11v4"/><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M16 13.5h2"/>'),
  review: I('<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5z"/>'),
  signup: I('<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.8-3.4 3.4-5.5 6.5-5.5 1.3 0 2.5.4 3.5 1M18 14v6M15 17h6"/>'),
  active: I('<path d="M3 12h4l3-7 4 14 3-7h4"/>'),
  done: I('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 10"/>'),
  money: I('<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>'),
  users: I('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5.5 6.5-5.5s5.7 2.1 6.5 5.5"/>'),
  search: I('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
  cases: I('<path d="M4 12a8 8 0 0 1 16 0"/><rect x="2.5" y="12" width="4.5" height="6" rx="1.5"/><rect x="17" y="12" width="4.5" height="6" rx="1.5"/><path d="M19.5 18c0 2-2 3-5 3"/>'),
  withdrawals: I('<path d="M4 10l8-6 8 6M6 10v8M10 10v8M14 10v8M18 10v8M3 20.5h18"/>'),
  refunds: I('<path d="M4 9h11a5 5 0 0 1 0 10H8"/><path d="M8 5L4 9l4 4"/>'),
  earnings: I('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  close: I('<path d="M6 6l12 12M18 6L6 18"/>'),
};

// ---------------------------------------------------------------- formatting

const rupees = (n) => "₹" + Math.round(Number(n || 0)).toLocaleString("en-IN");
const dt = (ms) => ms ? new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "";
function ago(ms) {
  if (!ms) return "";
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (s < 45) return "just now";
  if (s < 3600) return Math.round(s / 60) + " min ago";
  if (s < 86400) return Math.round(s / 3600) + " h ago";
  return dt(ms);
}
const slot = (m) => { const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, "0"); return `${((h + 11) % 12) + 1}:${mm} ${h < 12 ? "AM" : "PM"}`; };
function when(o) {
  const d = new Date(o.date + "T00:00:00");
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const diff = Math.round((d - today) / 86400000);
  const day = diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : diff === -1 ? "Yesterday" : d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  return o.instant ? `${day}, as soon as possible` : `${day}, ${slot(o.startMinute)}`;
}
const pill = (text, tone = "") => `<span class="pill ${tone}">${esc(text)}</span>`;

// ---------------------------------------------------------------- order progress (the same steps the customer sees)

const STEPS = ["Booked", "Accepted", "Started", "Completed", "Paid", "Reviewed"];
const isPaid = (o) => o.jobPaid || o.cashStatus === "CONFIRMED";
const isStopped = (o) => o.status === "CANCELLED" || o.status === "REJECTED";

/** Index of the step the order is waiting on (STEPS.length when every step is done). */
function stepOf(o) {
  switch (o.status) {
    case "REQUESTED": case "REJECTED": return 1;
    case "ACCEPTED": return 2;
    case "IN_PROGRESS": return 3;
    case "CANCELLED": return 1;
    case "COMPLETED": return !isPaid(o) ? 4 : !o.reviewed ? 5 : 6;
    default: return 0;
  }
}
function stage(o) {
  if (o.status === "REJECTED") return { label: "Declined by the pro", tone: "bad" };
  if (o.status === "CANCELLED") return { label: "Cancelled", tone: "bad" };
  if (o.status === "REQUESTED") return { label: "Waiting for the pro", tone: "warn" };
  if (o.status === "ACCEPTED") return { label: "Confirmed", tone: "info" };
  if (o.status === "IN_PROGRESS") return { label: "Work in progress", tone: "info" };
  if (o.cashStatus === "DISPUTED") return { label: "Cash disputed", tone: "bad" };
  if (!isPaid(o)) return { label: o.cashStatus === "CLAIMED" ? "Cash, waiting for customer" : "Done, payment open", tone: "warn" };
  if (!o.reviewed) return { label: "Paid, no review yet", tone: "good" };
  return { label: "Finished", tone: "good" };
}
function stepper(o, mini = false) {
  const at = stepOf(o), stop = isStopped(o);
  const label = (i) => stop && i === at ? (o.status === "REJECTED" ? "Declined" : "Cancelled") : STEPS[i];
  return `<ol class="steps${mini ? " mini" : ""}${stop ? " stopped" : ""}" aria-label="Progress: ${esc(stage(o).label)}">${STEPS.map((_, i) =>
    `<li class="${i < at ? "done" : i === at ? "now" : ""}">${esc(label(i))}</li>`).join("")}</ol>`;
}
function payPills(o) {
  const out = [];
  if (o.jobPaid) out.push(pill("Customer paid in app", "good"));
  else if (o.cashStatus === "CONFIRMED") out.push(pill("Cash, confirmed by both", "good"));
  else if (o.cashStatus === "CLAIMED") out.push(pill("Pro says cash received", "warn"));
  else if (o.cashStatus === "DISPUTED") out.push(pill("Cash disputed", "bad"));
  else if (o.paidAmount > 0) out.push(pill(rupees(o.paidAmount) + " paid so far", "info"));
  const fee = { PAID: ["Platform fee paid", "good"], WAIVED: ["Platform fee free", "plain"], PENDING: ["Platform fee pending", "warn"], REFUNDED: ["Platform fee refunded", "violet"] }[o.feeStatus];
  if (fee) out.push(pill(fee[0], fee[1]));
  if (o.isContract) out.push(pill(o.contractStatus ? "Contract " + o.contractStatus.toLowerCase() : "Contract job", "violet"));
  if (o.instant) out.push(pill("Need it now", "info"));
  if (o.reviewed && o.rating) out.push(pill(o.rating + "★ review", "warn"));
  return out.join("");
}

// ---------------------------------------------------------------- state

const NAV = [
  ...(canLive ? [["overview", "Overview", "Live tracking"], ["orders", "Orders"], ["payments", "Payments"], ["wallets", "Wallets"]] : []),
  ...[
    ...(canCases ? [["cases", "Help cases"]] : []),
    ...(canMoney ? [["withdrawals", "Withdrawals"], ["refunds", "Refunds"]] : []),
    ...(canVerify ? [["verifications", "Verifications"]] : []),
    ["admins", "Admins"],
    ...(me.isSuperAdmin ? [["earnings", "FixMate earnings"]] : []),
  ].map(([k, label], i) => i === 0 ? [k, label, "Manage"] : [k, label]),
];
const MONEY = ["cases", "withdrawals", "refunds", "earnings"];
const TITLES = {
  overview: ["Overview", "Everything happening on FixMate right now"],
  orders: ["Orders", "Every booking, with the same steps the customer sees"],
  payments: ["Payments", "Money paid through FixMate"],
  wallets: ["Wallets", "Top-ups, earnings and withdrawals in customer and pro wallets"],
  cases: ["Help cases", "Compare the photos, then decide what happens with the money"],
  withdrawals: ["Withdrawals", "Money on its way to pros, and what needs your OK"],
  refunds: ["Refunds", "Refunds that didn't reach the customer"],
  earnings: ["FixMate earnings", "What FixMate earned and what you can safely take out"],
  verifications: ["Verifications", "Identity checks waiting for a decision"],
  admins: ["Admins", me.isSuperAdmin ? "Who can see live tracking" : "People with admin access"],
};
const state = {
  live: null, events: [], seen: new Set(), fresh: new Set(), since: null, updated: null, paused: false, error: false,
  verifications: null, admins: null,
  feedKind: "all", orderFilter: "active", orderQuery: "", payFilter: "all", walletFilter: "all", open: null,
};
let page = (location.hash || "").slice(1);
if (!NAV.some(([k]) => k === page)) page = NAV[0][0];

// ---------------------------------------------------------------- navigation

function renderNav() {
  const s = state.live?.summary || {};
  const badges = { orders: [s.waitingForPro, "warn"], verifications: [state.verifications?.length, ""], ...money.badges() };
  $("nav").innerHTML = NAV.map(([k, label, group]) => {
    const [n, tone] = badges[k] || [];
    return `${group ? `<div class="group">${group}</div>` : ""}<button type="button" data-nav="${k}" ${k === page ? 'aria-current="page"' : ""}>${ICON[k]}<span>${label}</span>${n ? `<span class="badge ${tone}">${n}</span>` : ""}</button>`;
  }).join("");
}
window.addEventListener("hashchange", () => { const k = location.hash.slice(1); if (k !== page && NAV.some(([n]) => n === k)) go(k); });
$("nav").addEventListener("click", (e) => { const b = e.target.closest("[data-nav]"); if (b) go(b.dataset.nav); });
function go(k, opts = {}) {
  page = k; Object.assign(state, opts);
  history.replaceState(null, "", "#" + k);
  show(""); closeDrawer(); renderNav(); render(); load();
  window.scrollTo({ top: 0 });
}

function renderHeader() {
  const [t, sub] = TITLES[page];
  $("title").textContent = t; $("subtitle").textContent = sub;
  const p = $("pulse"), live = ["overview", "orders", "payments", "wallets"].includes(page);
  p.hidden = !live; $("pause").hidden = !live;
  p.className = "pulse" + (state.paused ? " paused" : state.error ? " err" : "");
  $("updated").textContent = state.paused ? "Paused" : state.error ? "Can't reach the server, retrying" : state.updated ? "Live · updated " + ago(state.updated) : "Connecting…";
  $("pause").textContent = state.paused ? "Resume" : "Pause";
  $("pause").setAttribute("aria-pressed", String(state.paused));
}
$("pause").addEventListener("click", () => { state.paused = !state.paused; renderHeader(); if (!state.paused) load(); });

// ---------------------------------------------------------------- overview

function kpi(icon, label, value, foot) {
  return `<div class="panel kpi"><div class="label">${ICON[icon]}${label}</div><div class="value num">${value}</div><div class="foot">${foot}</div></div>`;
}
function renderOverview() {
  const l = state.live;
  if (!l) return loading();
  const s = l.summary || {};
  const active = (s.waitingForPro || 0) + (s.confirmed || 0) + (s.inProgress || 0);
  const kpis = `<div class="kpis">
    ${kpi("active", "Active orders", active, `<b>${s.waitingForPro || 0}</b> waiting · <b>${s.confirmed || 0}</b> confirmed · <b>${s.inProgress || 0}</b> working`)}
    ${kpi("done", "Completed today", s.completedToday || 0, `<b>${s.cancelledToday || 0}</b> cancelled today`)}
    ${kpi("money", "Money in today", rupees((s.paidToday || 0) + (s.topUpsToday || 0)), `<b>${rupees(s.paidToday)}</b> payments · <b>${rupees(s.topUpsToday)}</b> top-ups`)}
    ${kpi("users", "New people today", s.newUsersToday || 0, "Customers and pros who joined")}
  </div>`;
  const alert = (n, tone, text, sub, filter) => `<button class="alert ${n ? "on " + tone : ""}" type="button" data-goto-orders="${filter}">
    <span class="dot"></span><b class="num">${n || 0}</b><span>${text}</span><small>${sub}</small></button>`;
  const alerts = `<div class="alerts">
    ${alert(s.waitingForPro, "warn", "waiting for a pro to accept", "View", "REQUESTED")}
    ${alert(s.unpaidCompleted, "bad", "finished but not paid", "View", "unpaid")}
    ${alert((l.orders || []).filter((o) => o.cashStatus === "DISPUTED").length, "bad", "cash payments disputed", "View", "attention")}
  </div>`;
  const inMotion = (l.orders || []).filter((o) => !isStopped(o) && stepOf(o) < STEPS.length)
    .sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 8);
  const orders = `<section class="panel"><div class="panel-head"><h2>Orders in motion</h2><span class="hint">Latest change first</span>
      <div class="right"><button class="ghost-btn small" type="button" data-goto-orders="all">All orders</button></div></div>
    ${inMotion.length ? `<div class="orders">${inMotion.map(orderRow).join("")}</div>` : empty("No open orders right now", "New bookings appear here the moment they're made.")}</section>`;
  return kpis + alerts + `<div class="grid2">${orders}${feedPanel()}</div>`;
}
function orderRow(o) {
  const st = stage(o);
  return `<div class="order" data-order="${o.id}" role="button" tabindex="0">
    <div class="head"><span class="id">#${o.id}</span><span class="svc">${esc(o.serviceTitle)}</span>${pill(st.label, st.tone)}</div>
    <div class="amt num">${rupees(o.total)}</div>
    <div class="who">${esc(o.customerName)}<span class="arrow">→</span>${esc(o.proName)}</div>
    <div class="when">${esc(when(o))}</div>
    <div class="track">${stepper(o)}</div>
    <div class="note">${payPills(o)}${o.lastEvent ? `<span>Latest: ${esc(o.lastEvent)} · ${ago(o.updatedAt)}</span>` : ""}</div>
  </div>`;
}

// ---------------------------------------------------------------- activity feed

const KINDS = [["all", "All"], ["booking", "Bookings"], ["payment", "Payments"], ["wallet", "Wallets"], ["review", "Reviews"], ["signup", "Sign-ups"]];
function feedPanel() {
  const list = state.events.filter((e) => state.feedKind === "all" || e.kind === state.feedKind).slice(0, 80);
  return `<section class="panel"><div class="panel-head"><h2>Live activity</h2><span class="hint">${state.events.length} events</span></div>
    <div class="chips">${KINDS.map(([k, t]) => `<button type="button" data-kind="${k}" aria-pressed="${state.feedKind === k}">${t}</button>`).join("")}</div>
    ${list.length ? `<ul class="feed">${list.map(feedItem).join("")}</ul>` : empty("Nothing yet", "Bookings, payments, top-ups, reviews and sign-ups show up here as they happen.")}</section>`;
}
function feedItem(e) {
  const key = evKey(e);
  return `<li class="k-${esc(e.kind)}${state.fresh.has(key) ? " fresh" : ""}"${e.bookingId ? ` data-booking="${e.bookingId}"` : ""}>
    <span class="ic">${ICON[e.kind] || ICON.booking}</span>
    <div><div class="t">${esc(e.title)}</div>${e.detail ? `<div class="d">${esc(e.detail)}</div>` : ""}</div>
    <span class="at" title="${esc(dt(e.at))}">${ago(e.at)}</span></li>`;
}
const evKey = (e) => `${e.kind}|${e.at}|${e.title}|${e.bookingId || ""}`;

// ---------------------------------------------------------------- orders

const ORDER_FILTERS = [
  ["active", "Active", (o) => ["REQUESTED", "ACCEPTED", "IN_PROGRESS"].includes(o.status)],
  ["attention", "Needs attention", (o) => o.status === "REQUESTED" || (o.status === "COMPLETED" && !isPaid(o)) || o.cashStatus === "DISPUTED"],
  ["done", "Completed", (o) => o.status === "COMPLETED"],
  ["stopped", "Cancelled", isStopped],
  ["all", "All", () => true],
];
const EXTRA = { REQUESTED: (o) => o.status === "REQUESTED", unpaid: (o) => o.status === "COMPLETED" && !isPaid(o) };
function pipelineCounts(orders) {
  return [
    ["REQUESTED", "Waiting for pro", (o) => o.status === "REQUESTED"],
    ["ACCEPTED", "Confirmed", (o) => o.status === "ACCEPTED"],
    ["IN_PROGRESS", "Working", (o) => o.status === "IN_PROGRESS"],
    ["unpaid", "Payment open", (o) => o.status === "COMPLETED" && !isPaid(o)],
    ["paid", "Paid", (o) => o.status === "COMPLETED" && isPaid(o) && !o.reviewed],
    ["reviewed", "Reviewed", (o) => o.status === "COMPLETED" && isPaid(o) && o.reviewed],
  ].map(([k, label, f]) => ({ k, label, f, n: orders.filter(f).length }));
}
function renderOrders() {
  const l = state.live;
  if (!l) return loading();
  const all = l.orders || [];
  const pipe = pipelineCounts(all);
  const f = ORDER_FILTERS.find(([k]) => k === state.orderFilter)?.[2] || pipe.find((p) => p.k === state.orderFilter)?.f || EXTRA[state.orderFilter] || (() => true);
  const q = state.orderQuery.trim().toLowerCase();
  const rows = all.filter(f).filter((o) => !q || `#${o.id} ${o.id} ${o.serviceTitle} ${o.customerName} ${o.proName}`.toLowerCase().includes(q))
    .sort((a, b) => b.updatedAt - a.updatedAt);
  return `<section class="panel">
    <div class="pipeline">${pipe.map((p) => `<button type="button" data-ofilter="${p.k}" aria-pressed="${state.orderFilter === p.k}"><b class="num">${p.n}</b><span>${p.label}</span></button>`).join("")}</div>
    <div class="toolbar"><label class="search">${ICON.search}<input id="oq" type="search" placeholder="Search order #, service, customer or pro" value="${esc(state.orderQuery)}" autocomplete="off"></label>
      <div class="seg" role="group">${ORDER_FILTERS.map(([k, t]) => `<button type="button" data-ofilter="${k}" aria-pressed="${state.orderFilter === k}">${t}</button>`).join("")}</div></div>
    ${rows.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Order</th><th>Customer → Pro</th><th>When</th><th>Progress</th><th>Payment</th><th class="r">Amount</th></tr></thead><tbody>
      ${rows.map((o) => { const st = stage(o); return `<tr class="click" data-order="${o.id}" tabindex="0">
        <td><div class="strong">#${o.id} · ${esc(o.serviceTitle)}</div><div class="sub2">${pill(st.label, st.tone)}</div></td>
        <td>${esc(o.customerName)}<div class="sub2">${esc(o.proName)}</div></td>
        <td>${esc(when(o))}<div class="sub2">Updated ${ago(o.updatedAt)}</div></td>
        <td class="track">${stepper(o, true)}<div class="sub2">${isStopped(o) ? (o.status === "REJECTED" ? "Declined" : "Cancelled") : stepOf(o) >= STEPS.length ? "All done" : "Next: " + esc(STEPS[stepOf(o)])}</div></td>
        <td>${payPills(o) || `<span class="sub2">Nothing paid yet</span>`}</td>
        <td class="r strong num">${rupees(o.total)}</td></tr>`; }).join("")}
      </tbody></table></div>` : empty("No orders match", q ? "Try a different search." : "Pick another filter above.")}
  </section>`;
}

// ---------------------------------------------------------------- order drawer

function openOrder(id) {
  const o = (state.live?.orders || []).find((x) => x.id === Number(id));
  if (!o) { show(`Order #${id} is older than the orders listed here. Look it up in the FixMate app.`); return; }
  const again = state.open === o.id, top = $("drawer").scrollTop;
  state.open = o.id;
  const at = stepOf(o), stop = isStopped(o), st = stage(o);
  const evs = state.events.filter((e) => e.bookingId === o.id).sort((a, b) => a.at - b.at);
  const hint = ["", "The pro has to accept", "The pro starts the job on the day", "The pro marks it done", "Customer pays in the app or in cash", "Customer rates the pro"];
  const vsteps = STEPS.map((s, i) => `<li class="${i < at ? "done" : i === at ? "now" : ""}">${i === at && stop ? (o.status === "REJECTED" ? "Declined by the pro" : "Cancelled") : esc(s)}${i === at && !stop ? `<small>${hint[i] || ""}</small>` : ""}</li>`).join("");
  const d = $("drawer");
  d.innerHTML = `<div class="dh"><div><h2>#${o.id} · ${esc(o.serviceTitle)}</h2><p>${pill(st.label, st.tone)}</p></div>
      <button class="ghost-btn small x" type="button" data-close aria-label="Close">${ICON.close.replace("<svg", '<svg width="14" height="14"')}</button></div>
    <section><h3>Progress</h3><ol class="vsteps${stop ? " stopped" : ""}">${vsteps}</ol></section>
    <section><h3>Details</h3><dl class="dl">
      <dt>Customer</dt><dd>${esc(o.customerName)}</dd><dt>Pro</dt><dd>${esc(o.proName)}</dd>
      <dt>When</dt><dd>${esc(when(o))}</dd><dt>Booked</dt><dd>${esc(dt(o.createdAt))}</dd>
      <dt>Last change</dt><dd>${esc(o.lastEvent || stage(o).label)} · ${ago(o.updatedAt)}</dd></dl></section>
    <section><h3>Money</h3><dl class="dl">
      <dt>Order total</dt><dd class="num">${rupees(o.total)}</dd><dt>Paid in app</dt><dd class="num">${rupees(o.paidAmount)}</dd>
      <dt>Customer</dt><dd>${o.jobPaid ? "Paid in the app" : o.cashStatus === "CONFIRMED" ? "Paid in cash, both confirmed" : o.cashStatus === "CLAIMED" ? "Pro says cash received; customer hasn't confirmed" : o.cashStatus === "DISPUTED" ? "Cash payment disputed" : "Not paid yet"}</dd>
      <dt>Platform fee</dt><dd>${{ NOT_REQUIRED: "No fee", WAIVED: "Free (offer)", PENDING: "Pending", PAID: "Paid", REFUNDED: "Refunded" }[o.feeStatus] || esc(o.feeStatus)}</dd>
      <dt>Review</dt><dd>${o.reviewed ? (o.rating ? o.rating + "★" : "Submitted") : "Not yet"}</dd></dl></section>
    <section><h3>Timeline</h3>${evs.length ? `<ul class="feed">${evs.map(feedItem).join("")}</ul>` : `<p class="sub2">Events from before this page opened aren't kept here; new ones appear as they happen.</p>`}</section>`;
  d.classList.add("open"); d.setAttribute("aria-hidden", "false"); $("scrim").hidden = false;
  // A refresh of the open order keeps the reader's place.
  if (again) d.scrollTop = top; else { d.scrollTop = 0; d.focus(); }
}
function closeDrawer() {
  state.open = null;
  $("drawer").classList.remove("open"); $("drawer").setAttribute("aria-hidden", "true"); $("scrim").hidden = true;
}
$("scrim").addEventListener("click", closeDrawer);
$("drawer").addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeDrawer(); });
document.addEventListener("keydown", (e) => { if (e.key !== "Escape") return;
  const photo = document.querySelector(".viewer"); if (photo) photo.remove(); else closeDrawer(); });

// ---------------------------------------------------------------- payments and wallets

const PURPOSE = { BOOKING_FEE: "Booking fee", WALLET_TOPUP: "Pro wallet top-up", JOB_PAYMENT: "Job payment", CUSTOMER_TOPUP: "Customer wallet top-up", BUNDLE: "Bill payment" };
function renderPayments() {
  const l = state.live;
  if (!l) return loading();
  const all = l.payments || [];
  const sum = (f) => all.filter(f).reduce((a, p) => a + (p.amount || 0), 0);
  const F = [["all", "All", () => true], ["PAID", "Paid", (p) => p.status === "PAID"], ["CREATED", "Started", (p) => p.status === "CREATED"], ["FAILED", "Failed", (p) => p.status === "FAILED" || p.status === "EXPIRED"], ["REFUNDED", "Refunded", (p) => p.status === "REFUNDED"]];
  const f = F.find(([k]) => k === state.payFilter)?.[2] || (() => true);
  const rows = all.filter(f).sort((a, b) => b.updatedAt - a.updatedAt);
  const tone = (s) => s === "PAID" ? "good" : s === "FAILED" || s === "EXPIRED" ? "bad" : s === "REFUNDED" ? "violet" : "warn";
  const label = (s) => ({ PAID: "Paid", CREATED: "Started, not paid", FAILED: "Failed", EXPIRED: "Expired", REFUNDED: "Refunded" }[s] || s);
  return `<div class="sums">
      ${kpi("money", "Paid", rupees(sum((p) => p.status === "PAID")), `${all.filter((p) => p.status === "PAID").length} payments`)}
      ${kpi("payments", "Started, not finished", rupees(sum((p) => p.status === "CREATED")), "Customer opened checkout but hasn't paid")}
      ${kpi("close", "Failed or refunded", rupees(sum((p) => ["FAILED", "EXPIRED", "REFUNDED"].includes(p.status))), `${all.filter((p) => ["FAILED", "EXPIRED", "REFUNDED"].includes(p.status)).length} payments`)}
    </div>
    <section class="panel"><div class="toolbar"><div class="seg" role="group">${F.map(([k, t]) => `<button type="button" data-pfilter="${k}" aria-pressed="${state.payFilter === k}">${t}</button>`).join("")}</div></div>
    ${rows.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>What</th><th>Who</th><th>Order</th><th>Status</th><th>When</th><th class="r">Amount</th></tr></thead><tbody>
      ${rows.map((p) => `<tr${p.bookingId ? ` class="click" data-order="${p.bookingId}" tabindex="0"` : ""}>
        <td class="strong">${esc(PURPOSE[p.purpose] || p.purpose)}<div class="sub2">${esc(String(p.mode || "").toLowerCase())}</div></td>
        <td>${esc(p.userName)}</td><td>${p.bookingId ? "#" + p.bookingId : `<span class="sub2">—</span>`}</td>
        <td>${pill(label(p.status), tone(p.status))}</td><td>${esc(dt(p.updatedAt))}<div class="sub2">${ago(p.updatedAt)}</div></td>
        <td class="r strong num">${rupees(p.amount)}</td></tr>`).join("")}
    </tbody></table></div>` : empty("No payments here", "Payments appear when customers pay through FixMate.")}</section>`;
}
function renderWallets() {
  const l = state.live;
  if (!l) return loading();
  const all = l.wallet || [];
  const F = [["all", "All", () => true], ["customer", "Customer wallets", (w) => w.wallet === "customer"], ["pro", "Pro wallets", (w) => w.wallet === "pro"], ["in", "Money in", (w) => w.amount > 0], ["out", "Money out", (w) => w.amount < 0]];
  const f = F.find(([k]) => k === state.walletFilter)?.[2] || (() => true);
  const rows = all.filter(f).sort((a, b) => b.createdAt - a.createdAt);
  const inn = all.filter((w) => w.amount > 0).reduce((a, w) => a + w.amount, 0), out = all.filter((w) => w.amount < 0).reduce((a, w) => a - w.amount, 0);
  return `<div class="sums">
      ${kpi("wallets", "Money in", rupees(inn), "Top-ups, earnings and refunds")}
      ${kpi("money", "Money out", rupees(out), "Fees, payments and withdrawals")}
      ${kpi("orders", "Movements", all.length, `${all.filter((w) => w.wallet === "customer").length} customer · ${all.filter((w) => w.wallet === "pro").length} pro`)}
    </div>
    <section class="panel"><div class="toolbar"><div class="seg" role="group">${F.map(([k, t]) => `<button type="button" data-wfilter="${k}" aria-pressed="${state.walletFilter === k}">${t}</button>`).join("")}</div></div>
    ${rows.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Movement</th><th>Whose wallet</th><th>Order</th><th>When</th><th class="r">Amount</th></tr></thead><tbody>
      ${rows.map((w) => `<tr${w.bookingId ? ` class="click" data-order="${w.bookingId}" tabindex="0"` : ""}>
        <td class="strong">${esc(w.label)}${w.note ? `<div class="sub2">${esc(w.note)}</div>` : ""}</td>
        <td>${esc(w.ownerName)}<div class="sub2">${w.wallet === "pro" ? "Pro wallet" : "Customer wallet"}</div></td>
        <td>${w.bookingId ? "#" + w.bookingId : `<span class="sub2">—</span>`}</td>
        <td>${esc(dt(w.createdAt))}<div class="sub2">${ago(w.createdAt)}</div></td>
        <td class="r num ${w.amount < 0 ? "out" : "in"}">${w.amount < 0 ? "−" : "+"}${rupees(Math.abs(w.amount))}</td></tr>`).join("")}
    </tbody></table></div>` : empty("No wallet movements here", "Top-ups, earnings and withdrawals appear as they happen.")}</section>`;
}

// ---------------------------------------------------------------- verifications

function media(u) {
  if (!u) return null;
  if (u.startsWith("/")) return cfg.apiBaseUrl.replace(/\/+$/, "") + u;
  return /^https:\/\//.test(u) ? u : null;
}
function renderVerifications() {
  const v = state.verifications;
  if (!v) return loading();
  if (!v.length) return `<section class="panel">${empty("All caught up", "No identity checks are waiting for a decision.")}</section>`;
  return `<div class="vgrid">${v.map((x) => {
    const photos = [["ID photo", x.idPhotoUrl], ["Aadhaar photo", x.photoUrl], ["Live selfie", x.selfieUrl], ["Profile photo", x.avatarUrl]]
      .map(([c, u]) => [c, media(u)]).filter(([, u]) => u)
      .map(([c, u]) => `<figure><img src="${esc(u)}" alt="${c}" data-full="${esc(u)}" loading="lazy"><figcaption>${c}</figcaption></figure>`).join("");
    const checks = [
      x.method === "ID_PHOTO" ? pill("ID photo" + (x.idType ? ": " + x.idType : ""), "plain") : pill("Aadhaar file", "plain"),
      x.nameMatches ? pill("Name matches", "good") : pill("Name differs", "warn"),
      x.method !== "ID_PHOTO" ? (x.signatureValid ? pill("Signature valid", "good") : pill("Signature not valid", "bad")) : "",
      x.mobileMatches === true ? pill("Phone matches", "good") : x.mobileMatches === false ? pill("Phone differs", "warn") : "",
      x.faceSimilarity != null ? pill(`Face match ${Math.round(x.faceSimilarity)}%`, x.faceSimilarity >= 95 ? "good" : x.faceSimilarity < 70 ? "bad" : "warn") : "",
      x.livenessConfidence != null ? pill(`Live check ${Math.round(x.livenessConfidence)}%`, x.livenessConfidence >= 90 ? "good" : x.livenessConfidence < 50 ? "bad" : "warn") : "",
    ].join("");
    return `<article class="panel vcard"><div class="panel-head"><h2>${esc(x.accountName)}</h2><span class="hint">${x.subject === "CUSTOMER" ? "Customer" : "Pro"} · ${ago(x.createdAt)}</span></div>
      <div class="panel-body"><dl class="dl"><dt>Name on ID</dt><dd>${esc(x.verifiedName)}</dd>${x.birthYear ? `<dt>Born</dt><dd>${x.birthYear}</dd>` : ""}${x.refLast4 ? `<dt>ID ends</dt><dd>${esc(x.refLast4)}</dd>` : ""}</dl>
        <div class="photos">${photos || `<span class="sub2">No photos came with this check.</span>`}</div>
        <div class="checks">${checks}</div>${x.autoSummary ? `<div class="sub2">${esc(x.autoSummary)}</div>` : ""}</div>
      <div class="actions"><button class="btn" type="button" data-approve="${x.id}">Approve</button><button class="btn danger" type="button" data-reject="${x.id}">Reject</button></div></article>`;
  }).join("")}</div>`;
}

// ---------------------------------------------------------------- admins

function renderAdmins() {
  const a = state.admins;
  if (!a) return loading();
  return `<section class="panel"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Admin</th><th>Status</th><th>Live tracking</th></tr></thead><tbody>
    ${a.map((x) => `<tr><td class="strong">${esc(x.fullName || x.email)}<div class="sub2">${esc(x.email)}</div></td>
      <td>${x.isSuperAdmin ? pill("Super admin", "violet") : x.active ? pill("Active", "good") : pill("Hasn't signed in yet", "plain")}</td>
      <td>${me.isSuperAdmin && !x.isSuperAdmin
        ? `<label class="switch"><input type="checkbox" data-live="${esc(x.email)}" ${x.canLiveTrack ? "checked" : ""}><span class="track"></span>${x.canLiveTrack ? "Can see" : "Can't see"}</label>`
        : x.isSuperAdmin ? `<span class="sub2">Always</span>` : pill(x.canLiveTrack ? "Can see" : "Can't see", x.canLiveTrack ? "good" : "plain")}</td></tr>`).join("")}
    </tbody></table></div></section>
    <p class="sub2">${me.isSuperAdmin ? "Turning live tracking off takes effect on that admin's next refresh. Add or remove admins in the app: Account → Admin → Manage admins." : "Only the super admin can change who sees live tracking."}</p>`;
}

// ---------------------------------------------------------------- shared bits

const empty = (title, text) => `<div class="empty"><b>${esc(title)}</b>${esc(text)}</div>`;
const loading = () => `<section class="panel">${empty("Loading…", "Fetching the latest from the server.")}</section>`;

function render() {
  renderHeader();
  const scroll = view.querySelector(".feed")?.scrollTop;
  const focusQ = document.activeElement?.id === "oq" ? document.activeElement.selectionStart : null;
  view.innerHTML = ({ overview: renderOverview, orders: renderOrders, payments: renderPayments, wallets: renderWallets, verifications: renderVerifications, admins: renderAdmins, ...money.renderers }[page])();
  if (scroll) { const f = view.querySelector(".feed"); if (f) f.scrollTop = scroll; }
  if (focusQ != null) { const q = $("oq"); q.focus(); q.setSelectionRange(focusQ, focusQ); }
}

// ---------------------------------------------------------------- interactions

// After a decision: read the section again. [keep]: leave the message on screen.
const moneyDone = { fail, after: async (keep) => { try { await money.loaders[page]?.(); if (!keep) show(""); } catch (err) { fail(err); } renderNav(); render(); } };
view.addEventListener("click", async (e) => {
  const t = e.target;
  if (MONEY.includes(page) && !t.closest("img[data-full]") && await money.click(t, moneyDone)) return;
  const kind = t.closest("[data-kind]"); if (kind) { state.feedKind = kind.dataset.kind; render(); return; }
  const of = t.closest("[data-ofilter]"); if (of) { state.orderFilter = of.dataset.ofilter; render(); return; }
  const pf = t.closest("[data-pfilter]"); if (pf) { state.payFilter = pf.dataset.pfilter; render(); return; }
  const wf = t.closest("[data-wfilter]"); if (wf) { state.walletFilter = wf.dataset.wfilter; render(); return; }
  const g = t.closest("[data-goto-orders]"); if (g) { go("orders", { orderFilter: g.dataset.gotoOrders }); return; }
  const ord = t.closest("[data-order]") || t.closest("[data-booking]");
  if (ord) { openOrder(ord.dataset.order || ord.dataset.booking); return; }
  const img = t.closest("img[data-full]");
  if (img) {
    const v = document.createElement("div"); v.className = "viewer";
    const big = document.createElement("img"); big.src = img.dataset.full; big.alt = img.alt;
    v.appendChild(big); v.addEventListener("click", () => v.remove()); document.body.appendChild(v);
    return;
  }
  const ap = t.closest("[data-approve]"), rj = t.closest("[data-reject]");
  if (ap || rj) {
    const id = (ap || rj).dataset.approve || (ap || rj).dataset.reject;
    let note = null;
    if (rj) { note = prompt("Why is it rejected? The person will see this."); if (note === null) return; }
    (ap || rj).disabled = true;
    try { await api(`/admin/verifications/${id}`, { method: "PUT", body: { approve: !!ap, note } }); await loadVerifications(); show(""); renderNav(); render(); }
    catch (err) {
      (ap || rj).disabled = false; fail(err);
      // Another admin decided it first: show the list as it is now, and keep the message.
      if (err.status === 404 || err.status === 409) await loadVerifications().then(() => { renderNav(); render(); }).catch(() => {});
    }
  }
});
view.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const ord = e.target.closest("[data-order]"); if (ord) openOrder(ord.dataset.order);
});
view.addEventListener("input", (e) => { if (e.target.id === "oq") { state.orderQuery = e.target.value; render(); } });
view.addEventListener("change", async (e) => {
  if (MONEY.includes(page) && await money.change(e.target, moneyDone)) return;
  const box = e.target.closest("input[data-live]");
  if (!box) return;
  box.disabled = true;
  try { state.admins = await api("/admin/admins/live-tracking", { method: "POST", body: { email: box.dataset.live, allowed: box.checked } }); show(""); render(); }
  catch (err) { box.checked = !box.checked; box.disabled = false; fail(err); }
});

// ---------------------------------------------------------------- loading

async function loadLive() {
  try {
    const l = await api("/admin/live" + (state.since ? "?since=" + state.since : ""));
    const first = state.since == null;
    state.fresh = new Set();
    for (const e of l.events || []) {
      const k = evKey(e);
      if (state.seen.has(k)) continue;
      state.seen.add(k); state.events.push(e);
      if (!first) state.fresh.add(k);
    }
    state.events.sort((a, b) => b.at - a.at);
    if (state.events.length > 500) state.events.length = 500;
    state.live = l; state.since = l.now; state.updated = Date.now(); state.error = false;
  } catch (e) {
    if (e.status === 403) {
      show("Live tracking was turned off for you. Sign out and back in to refresh your access.");
      state.live = { summary: {}, orders: [], payments: [], wallet: [], events: [] };
      state.paused = true;
      return;
    }
    if (e.message !== "signed-out") { state.error = true; return; }
    throw e;
  }
}
async function loadVerifications() { state.verifications = await api("/admin/verifications"); }
async function loadAdmins() { state.admins = await api("/admin/admins"); }

let busy = false, again = false, loadFailed = false;
async function load() {
  // Opening another section while one is still loading: load the new one right after.
  if (busy) { again = true; return; }
  busy = true;
  try {
    if (["overview", "orders", "payments", "wallets"].includes(page)) { if (!state.paused) await loadLive(); }
    else if (page === "verifications") await loadVerifications();
    else if (page === "admins") await loadAdmins();
    else if (MONEY.includes(page)) await money.loaders[page]();
    if (loadFailed) { loadFailed = false; show(""); }
    renderNav();
    if (!document.querySelector(".viewer")) render();
    if (state.open) openOrder(state.open);
  } catch (e) { loadFailed = true; fail(e); }
  finally { busy = false; if (again) { again = false; load(); } }
}

renderNav(); render(); load();
// The counts next to the menu.
for (const k of [...(canCases ? ["cases"] : []), ...(canMoney ? ["withdrawals"] : [])]) if (page !== k) money.loaders[k]().then(renderNav).catch(() => {});
if (canVerify && page !== "verifications") loadVerifications().then(renderNav).catch(() => {});
setInterval(() => {
  if (document.hidden) return;
  if (["overview", "orders", "payments", "wallets"].includes(page) && !state.paused || loadFailed) load(); else renderHeader();
}, 10_000);
setInterval(renderHeader, 15_000);
