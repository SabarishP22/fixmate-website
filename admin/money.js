// Help cases, withdrawals, failed refunds and FixMate's earnings for the admin website.
// dashboard.js owns the page; this file draws these four sections and handles their buttons.
// The server checks every action again (support, finance or super admin), so hiding a button here is only tidiness.
import { api, cfg, esc } from "/admin/admin.js?v=5";

const rupees = (n) => (n < 0 ? "−₹" : "₹") + Math.abs(Math.round(Number(n || 0))).toLocaleString("en-IN");
const dt = (ms) => ms ? new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "";
/** "2026-12" as "Dec 2026". */
const monthName = (m) => /^\d{4}-\d{2}$/.test(m || "") ? new Date(m + "-15").toLocaleString("en-IN", { month: "short", year: "numeric" }) : m;
const pill = (text, tone = "") => `<span class="pill ${tone}">${esc(text)}</span>`;
const empty = (title, text) => `<div class="empty"><b>${esc(title)}</b>${esc(text)}</div>`;
const panel = (html) => `<section class="panel">${html}</section>`;
const loading = () => panel(empty("Loading…", "Fetching the latest from the server."));
const notYet = () => panel(empty("Not on this server yet", "These screens arrive with the next FixMate release. Pick Staging on the sign-in page to see them now."));

export const data = { cases: null, payouts: null, settings: null, refunds: null, allRefunds: false, earnings: null, month: null, missing: {} };

const REASONS = {
  PRO_NO_SHOW: "Pro didn't come", WORK_QUALITY: "Problem with the work", PAYMENT: "Payment problem", SAFETY: "Safety", BEHAVIOUR: "Behaviour", OTHER: "Something else",
  CUSTOMER_NOT_HOME: "Customer wasn't home", REPORTED_CHAT: "Reported in chat", REPORTED_CALL: "Reported on a call", REPORTED_USER: "Reported person", PRO_CANCELS: "Pro cancelled several jobs",
};
const OUTCOMES = [
  ["FULL_REFUND", "Full refund to the customer"], ["PARTIAL_REFUND", "Refund a set amount"], ["NO_CHANGE", "No change to payments"],
  ["WAIVE_DUE", "Customer doesn't owe the rest"], ["CUSTOMER_PAYS", "Customer should pay"],
  ["PRO_AT_FAULT", "Pro didn't come: cancel and refund"], ["CUSTOMER_AT_FAULT", "Customer wasn't there: late cancellation"],
];
const isReport = (c) => String(c.reason).startsWith("REPORTED_");

function media(u) {
  if (!u) return null;
  if (u.startsWith("/")) return cfg.apiBaseUrl.replace(/\/+$/, "") + u;
  return /^https:\/\//.test(u) ? u : null;
}

// ---------------------------------------------------------------- loading

/** An older server answers 404: say so instead of showing an error every few seconds. */
async function get(section, path) {
  try { const r = await api(path); data.missing[section] = false; return r; }
  catch (e) { if (e.status === 404) { data.missing[section] = true; return null; } throw e; }
}
export const loaders = {
  async cases() { data.cases = await get("cases", "/admin/cases"); },
  async withdrawals() {
    const [list, settings] = await Promise.all([get("withdrawals", "/admin/payouts"), get("settings", "/admin/payout-settings")]);
    data.payouts = list; data.settings = settings;
  },
  async refunds() { data.refunds = await get("refunds", "/admin/refunds" + (data.allRefunds ? "?all=true" : "")); },
  async earnings() { data.earnings = await get("earnings", "/admin/earnings" + (data.month ? "?month=" + encodeURIComponent(data.month) : "")); },
};
export const badges = () => ({
  cases: [data.cases?.length, "warn"],
  withdrawals: [data.settings?.available ? data.settings.needsApproval : data.payouts?.length, "warn"],
  refunds: [data.refunds?.filter((r) => r.failed).length || data.settings?.failedRefunds, "warn"],
});

// ---------------------------------------------------------------- help cases

const photos = (label, list) => {
  const ok = (list || []).map(media).filter(Boolean);
  return ok.length ? `<h3 class="sub-h">${label}</h3><div class="photos">${ok.map((u) => `<figure><img src="${esc(u)}" alt="${label}" data-full="${esc(u)}" loading="lazy"></figure>`).join("")}</div>` : "";
};
function renderCases() {
  if (data.missing.cases) return notYet();
  if (!data.cases) return loading();
  if (!data.cases.length) return panel(empty("All caught up", "No help cases are waiting."));
  return `<div class="vgrid">${data.cases.map((c) => {
    const videos = (c.reportMedia || []).filter((m) => m.kind === "VIDEO").map((m) => media(m.url)).filter(Boolean);
    return `<article class="panel vcard"><div class="panel-head"><h2>${esc(c.code)} · ${esc(REASONS[c.reason] || c.reason)}</h2></div>
      <div class="panel-body">
        <div class="checks">${c.priority === "URGENT" ? pill("Urgent", "bad") : c.priority === "HIGH" ? pill("High", "warn") : ""}${c.overdue ? pill("Late", "bad") : c.resolveBy ? pill("Decide by " + dt(c.resolveBy), "plain") : ""}${c.falseReports ? pill(`${c.falseReports} earlier report${c.falseReports === 1 ? "" : "s"} not upheld`, "warn") : ""}</div>
        <dl class="dl"><dt>From</dt><dd>${esc(c.userName || "")}</dd>${c.bookingId ? `<dt>Booking</dt><dd>#${c.bookingId}${c.bookingTitle ? " · " + esc(c.bookingTitle) : ""}</dd>` : ""}
          ${c.reportedUserName ? `<dt>Reported</dt><dd>${esc(c.reportedUserName)}</dd>` : ""}${c.stopAmount != null ? `<dt>Pro asks for</dt><dd>${rupees(c.stopAmount)} (stopped halfway)</dd>` : ""}<dt>Opened</dt><dd>${esc(dt(c.createdAt))}</dd></dl>
        <p>${esc(c.details)}</p>
        ${c.otherResponse ? `<p><b>${esc(c.otherUserName || "Other side")}:</b> ${esc(c.otherResponse)}</p>` : ""}
        ${photos("Before the work", c.beforePhotos)}${photos("After the work", c.afterPhotos)}
        ${photos("Sent with the report", [...(c.reportMedia || []).filter((m) => m.kind === "PHOTO").map((m) => m.url), ...(c.photos?.length ? c.photos : c.photoUrl ? [c.photoUrl] : [])])}
        ${videos.map((v) => `<a href="${esc(v)}" target="_blank" rel="noopener noreferrer">Play the customer's video</a>`).join("")}
        ${c.adminNote ? `<p class="sub2">Your last reply: ${esc(c.adminNote)}</p>` : ""}
      </div>
      <div class="actions"><button class="ghost-btn" type="button" data-case-reply="${c.id}">Reply</button><button class="btn" type="button" data-case-decide="${c.id}">Decide</button></div></article>`;
  }).join("")}</div>`;
}

// ---------------------------------------------------------------- withdrawals

function renderWithdrawals() {
  if (data.missing.withdrawals) return notYet();
  if (!data.payouts) return loading();
  const s = data.settings;
  const top = s?.available ? `<section class="panel"><div class="panel-body money-switch">
      <label class="switch"><input type="checkbox" data-payouts-on ${s.on ? "checked" : ""}><span class="track"></span><b>Automatic withdrawals ${s.on ? "on" : "off"}</b></label>
      <p class="sub2">${s.on ? `Razorpay sends withdrawals by itself. Above ${rupees(s.dailyLimit)} a day for one pro, they wait here for your OK.` : "Nothing is sent until you turn this on again."}${s.sandbox ? " Test money on this server: nothing really reaches a bank." : ""}</p></div></section>` : "";
  const rows = data.payouts.map((p) => {
    const st = p.heldAt ? pill("On hold", "warn") : p.needsApproval ? pill("Needs your OK", "warn") : p.sending ? pill("Being sent", "info") : p.automatic ? pill("Waiting to be sent", "plain") : pill("Send by hand", "warn");
    const why = p.heldAt ? p.holdNote : p.adminNote;
    const act = p.sending ? "" : `${p.automatic && (p.needsApproval || p.heldAt) ? `<button class="btn" type="button" data-pay-ok="${p.id}">Approve</button>` : ""}
      ${!p.automatic ? `<button class="btn" type="button" data-pay-paid="${p.id}">Mark paid</button>` : ""}
      ${!p.heldAt ? `<button class="ghost-btn small" type="button" data-pay-hold="${p.id}">Hold</button>` : ""}<button class="btn danger" type="button" data-pay-no="${p.id}">Return</button>`;
    return `<tr><td class="strong">${esc(p.providerName || "Pro #" + p.providerId)}<div class="sub2">${p.verifiedName ? "ID name: " + esc(p.verifiedName) : "No approved ID"}</div></td>
      <td>${esc(p.upiId)}<div class="sub2">${p.firstToThisUpi ? "First time to this UPI ID" : "Paid here before"}</div></td>
      <td>${st}${why ? `<div class="sub2">${esc(why)}</div>` : ""}</td><td>${esc(dt(p.createdAt))}</td>
      <td class="r strong num">${rupees(p.amount)}${p.fee ? `<div class="sub2">fee ${rupees(p.fee)}</div>` : ""}</td><td><div class="row-actions">${act}</div></td></tr>`;
  }).join("");
  return top + panel(rows ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Pro</th><th>UPI ID</th><th>Status</th><th>Asked</th><th class="r">Amount</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
    : empty("Nothing waiting", "Withdrawals that need you show up here."));
}

// ---------------------------------------------------------------- refunds

function renderRefunds() {
  if (data.missing.refunds) return notYet();
  if (!data.refunds) return loading();
  const rows = data.refunds.map((r) => `<tr><td class="strong">${esc(r.customerName)}<div class="sub2">${esc(r.title || "")}</div></td><td>${r.bookingId ? "#" + r.bookingId : "—"}</td>
    <td>${r.failed ? pill("Didn't arrive", "bad") : pill("On its way", "info")}${r.reason ? `<div class="sub2">${esc(r.reason)}</div>` : ""}</td><td>${esc(dt(r.updatedAt))}</td>
    <td class="r strong num">${rupees(r.amount)}</td><td>${r.failed ? `<button class="btn" type="button" data-refund-again="${r.paymentId}">Send again</button>` : ""}</td></tr>`).join("");
  return panel(`<div class="toolbar"><div class="seg" role="group"><button type="button" data-refunds-all="0" aria-pressed="${!data.allRefunds}">Failed</button><button type="button" data-refunds-all="1" aria-pressed="${data.allRefunds}">Also on their way</button></div></div>
    ${rows ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Customer</th><th>Order</th><th>Status</th><th>Updated</th><th class="r">Amount</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
      : empty("No failed refunds", "Refunds go out by themselves. Any that come back show here.")}`);
}

// ---------------------------------------------------------------- earnings (super admins only)

function period(title, p) {
  const income = (p.customerFees || 0) + (p.proFees || 0) + (p.withdrawalFees || 0) + (p.topUpFees || 0) + (p.recoveredCosts || 0);
  const costs = (p.razorpayPaymentCosts || 0) + (p.razorpayPayoutCosts || 0) + (p.discounts || 0);
  const row = (label, n, minus) => n ? `<dt>${label}</dt><dd class="num r">${minus ? "−" : ""}${rupees(n)}</dd>` : "";
  return `<section class="panel"><div class="panel-head"><h2>${esc(title)}</h2></div><div class="panel-body"><dl class="dl money-dl">
    ${row("Customers' service fees", p.customerFees)}${row("Pros' platform fees", p.proFees)}${row("Withdrawal fees", p.withdrawalFees)}${row("Top-up costs paid by pros", p.topUpFees)}${row("Refund costs paid by pros", p.recoveredCosts)}
    ${row("Razorpay, customer payments", p.razorpayPaymentCosts, true)}${row("Razorpay, withdrawals", p.razorpayPayoutCosts, true)}${row("Discounts and rewards", p.discounts, true)}
    <dt><b>FixMate earned</b></dt><dd class="num r"><b>${rupees(income - costs)}</b></dd></dl></div></section>`;
}
function renderEarnings() {
  if (data.missing.earnings) return notYet();
  const e = data.earnings;
  if (!e) return loading();
  const theirs = [["In pros' wallets", e.owedToPros], ["Withdrawals on their way", e.withdrawalsOnTheWay], ["Held for open jobs", e.heldForJobs], ["In customers' wallets", e.customerWallets], ["Refunds on their way", e.refundsOnTheWay]];
  return `<section class="panel"><div class="panel-body money-top"><div><span class="sub2">You can take out</span><div class="big num">${rupees(e.safeToTake)}</div></div>
      <p class="sub2">FixMate's own money so far, less what you already took (${rupees(e.taken)}) and what pros still owe (${rupees(e.prosOwe)}). Razorpay's costs are worked out from its price list. Keep some aside for your own tax. The money is in FixMate's Razorpay account and its bank account: move it from there, then note it here.${e.sandbox ? " <b>Test money on this server.</b>" : ""}</p>
      <button class="btn" type="button" data-taken>Note money taken out</button></div></section>
    ${(e.months || []).length > 1 ? `<div class="toolbar"><div class="seg" role="group">${e.months.slice(0, 6).map((m) => `<button type="button" data-month="${esc(m)}" aria-pressed="${m === e.month}">${esc(monthName(m))}</button>`).join("")}</div></div>` : ""}
    <div class="vgrid">${period(monthName(e.month), e.thisMonth || {})}${period("Since the start", e.allTime || {})}
    <section class="panel"><div class="panel-head"><h2>Not FixMate's money</h2></div><div class="panel-body"><p class="sub2">Never take this out. It belongs to pros and customers.</p>
      <dl class="dl money-dl">${theirs.map(([l, n]) => `<dt>${l}</dt><dd class="num r">${rupees(n)}</dd>`).join("")}</dl></div></section>
    ${(e.takenList || []).length ? `<section class="panel"><div class="panel-head"><h2>Taken out</h2></div><div class="panel-body"><dl class="dl money-dl">${e.takenList.map((t) => `<dt>${esc(dt(t.createdAt))}${t.note ? " · " + esc(t.note) : ""}</dt><dd class="num r">${rupees(t.amount)}</dd>`).join("")}</dl></div></section>` : ""}</div>`;
}

export const renderers = { cases: renderCases, withdrawals: renderWithdrawals, refunds: renderRefunds, earnings: renderEarnings };

// ---------------------------------------------------------------- the window for decisions and notes

/** Asks for the given fields; answers with their values, or null when closed. */
function ask({ title, text, body, ok, ready = () => true, danger = false }) {
  return new Promise((done) => {
    const d = document.createElement("dialog");
    d.className = "ask";
    d.innerHTML = `<h2>${esc(title)}</h2>${text ? `<p class="sub2">${esc(text)}</p>` : ""}<div class="ask-body">${body}</div>
      <div class="actions"><button class="ghost-btn" type="button" data-no>Cancel</button><button class="btn${danger ? " danger" : ""}" type="button" data-yes>${esc(ok)}</button></div>`;
    document.body.appendChild(d);
    const values = () => Object.fromEntries([...d.querySelectorAll("[name]")].filter((i) => i.type !== "radio" || i.checked).map((i) => [i.name, i.type === "checkbox" ? i.checked : i.value.trim()]));
    const check = () => { const v = values(); d.querySelectorAll("[data-if]").forEach((el) => { el.hidden = !el.dataset.if.split(" ").includes(v.outcome); }); d.querySelector("[data-yes]").disabled = !ready(v); };
    let result = null;
    d.addEventListener("input", check); d.addEventListener("change", check);
    d.querySelector("[data-no]").addEventListener("click", () => d.close());
    d.querySelector("[data-yes]").addEventListener("click", () => { result = values(); d.close(); });
    d.addEventListener("close", () => { d.remove(); done(result); });
    d.showModal(); check();
  });
}
const noteField = (label) => `<label class="ask-field">${esc(label)}<textarea name="note" rows="3" maxlength="200"></textarea></label>`;

function askDecision(c) {
  if (!c.bookingId) return ask({ title: `Resolve ${c.code}`, body: noteField("How it was resolved (the person sees this)"), ok: "Resolve", ready: (v) => !!v.note });
  const visit = c.reason === "PRO_NO_SHOW" || c.reason === "CUSTOMER_NOT_HOME";
  const list = visit ? [...OUTCOMES].sort((a, b) => b[0].endsWith("AT_FAULT") - a[0].endsWith("AT_FAULT")) : OUTCOMES;
  const needsAmount = (o) => o === "PARTIAL_REFUND" || (o === "CUSTOMER_PAYS" && c.stopAmount != null);
  return ask({
    title: `Decide ${c.code}`, text: "This moves the money straight away. Both sides are told your reason.",
    body: `<div class="ask-choices" role="radiogroup" aria-label="Decision">${list.map(([k, l]) => `<label><input type="radio" name="outcome" value="${k}">${esc(l)}</label>`).join("")}</div>
      <label class="ask-field" data-if="PARTIAL_REFUND${c.stopAmount != null ? " CUSTOMER_PAYS" : ""}" hidden>Amount in ₹<input name="amount" type="number" min="1" step="1" inputmode="numeric" value="${c.stopAmount ?? ""}"></label>
      ${isReport(c) || c.reason === "SAFETY" ? "" : `<label class="ask-tick" data-if="NO_CHANGE" hidden><input type="checkbox" name="falseReport">The reported problem wasn't real. A second one in 90 days means FixMate checks this person's reports first.</label>`}
      ${noteField("Your reason (both sides see this)")}`,
    ok: "Decide", ready: (v) => !!v.outcome && !!v.note && (!needsAmount(v.outcome) || Number(v.amount) > 0),
  });
}

/** Handles a click in these sections. Returns true when it was one of theirs. */
export async function click(t, { after, fail }) {
  const hit = (name) => t.closest(`[data-${name}]`);
  const key = (name) => name.replace(/-(\w)/g, (_, l) => l.toUpperCase());
  const run = async (button, call) => {
    button.disabled = true;
    try { await call(); await after(); }
    catch (e) { button.disabled = false; fail(e); if (e.status === 404 || e.status === 409) await after(true); }
    return true;
  };
  let b;
  if ((b = hit("case-reply"))) {
    const c = data.cases.find((x) => x.id === Number(b.dataset[key("case-reply")]));
    const v = await ask({ title: `Reply to ${c.code}`, body: noteField("What you're doing (the person sees this)"), ok: "Send", ready: (x) => !!x.note });
    return v ? run(b, () => api(`/admin/cases/${c.id}`, { method: "POST", body: { status: "IN_PROGRESS", note: v.note } })) : true;
  }
  if ((b = hit("case-decide"))) {
    const c = data.cases.find((x) => x.id === Number(b.dataset[key("case-decide")]));
    const v = await askDecision(c);
    if (!v) return true;
    const amount = Number(v.amount) || null;
    const body = { status: "RESOLVED", note: v.note, outcome: v.outcome || null };
    if (v.outcome === "PARTIAL_REFUND") body.refundAmount = amount;
    if (v.outcome === "CUSTOMER_PAYS" && c.stopAmount != null) body.jobAmount = amount;
    if (v.outcome === "NO_CHANGE") body.falseReport = !!v.falseReport;
    return run(b, () => api(`/admin/cases/${c.id}`, { method: "POST", body }));
  }
  const payout = (id, body) => api(`/admin/payouts/${id}`, { method: "PUT", body: { paid: false, ...body } });
  if ((b = hit("pay-ok"))) return run(b, () => payout(b.dataset.payOk, { approve: true }));
  if ((b = hit("pay-paid"))) {
    const v = await ask({ title: "Mark as paid", text: "Send the money from your bank or UPI app first.", body: `<label class="ask-field">UPI or bank reference number<input name="reference" maxlength="60"></label>`, ok: "Mark paid", ready: (x) => !!x.reference });
    return v ? run(b, () => payout(b.dataset.payPaid, { paid: true, reference: v.reference })) : true;
  }
  if ((b = hit("pay-hold"))) {
    const v = await ask({ title: "Hold this withdrawal", text: "The money stays set aside for the pro.", body: noteField("Why (the pro sees this)"), ok: "Hold", ready: (x) => !!x.note });
    return v ? run(b, () => payout(b.dataset.payHold, { hold: true, note: v.note })) : true;
  }
  if ((b = hit("pay-no"))) {
    const v = await ask({ title: "Return the money to the pro's wallet?", body: noteField("Why it can't be sent (the pro sees this)"), ok: "Return", ready: (x) => !!x.note, danger: true });
    return v ? run(b, () => payout(b.dataset.payNo, { note: v.note })) : true;
  }
  if ((b = hit("refund-again"))) return run(b, () => api(`/admin/refunds/${b.dataset.refundAgain}/retry`, { method: "POST" }));
  if ((b = hit("refunds-all"))) { data.allRefunds = b.dataset.refundsAll === "1"; data.refunds = null; await after(); return true; }
  if ((b = hit("month"))) { data.month = b.dataset.month; await after(); return true; }
  if ((b = hit("taken"))) {
    const v = await ask({
      title: "Money taken out", text: "This only keeps count. It doesn't move any money.",
      body: `<label class="ask-field">Amount in ₹<input name="amount" type="number" min="1" step="1" inputmode="numeric"></label><label class="ask-field">Note (optional)<input name="note" maxlength="120"></label>`,
      ok: "Save", ready: (x) => Number(x.amount) > 0,
    });
    return v ? run(b, () => api("/admin/earnings/taken", { method: "POST", body: { amount: Math.round(Number(v.amount)), note: v.note } })) : true;
  }
  return false;
}

/** The on/off switch for automatic withdrawals. Returns true when the change was this switch. */
export async function change(t, { after, fail }) {
  if (!t.matches("[data-payouts-on]")) return false;
  const on = t.checked;
  if (!on && !confirm("Turn off automatic withdrawals? Pros' new withdrawals wait until you turn it on again.")) { t.checked = true; return true; }
  t.disabled = true;
  try { data.settings = await api("/admin/payout-settings", { method: "PUT", body: { on } }); await after(); }
  catch (e) { t.checked = !on; t.disabled = false; fail(e); }
  return true;
}
