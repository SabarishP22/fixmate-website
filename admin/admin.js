// FixMate admin website: sign-in and API calls shared by /admin/login and /admin.
// The server checks every request (admin role, and live-tracking access for the Live tab), so this
// page only shows what the signed-in admin is allowed to see. Tokens live in sessionStorage and are
// gone when the tab is closed.
import { getApps, initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
  getAuth, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signOut as fbSignOut, sendPasswordResetEmail,
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

const all = window.FIXMATE_ADMIN_CONFIG || {};
const KEY = "fixmate-admin-session";
const ENV_KEY = "fixmate-admin-env";
const envs = all.environments || {};

/** Which server this tab talks to: the signed-in session's, else the one picked on the sign-in page. */
export function currentEnv() {
  const fromSession = session()?.env;
  if (fromSession && envs[fromSession]) return fromSession;
  const picked = localStorage.getItem(ENV_KEY);
  return picked && envs[picked] ? picked : (all.defaultEnv && envs[all.defaultEnv] ? all.defaultEnv : Object.keys(envs)[0]);
}
export function environments() { return Object.entries(envs).map(([key, e]) => ({ key, label: e.label || key })); }
export function pickEnv(key) {
  if (!envs[key] || session()) return;
  localStorage.setItem(ENV_KEY, key);
  cfg = envs[key]; auth = null;
  warmUp();
}
export let cfg = envs[currentEnv()] || {};

export function configProblem() {
  if (!cfg.apiBaseUrl) return "The admin website isn't set up yet: apiBaseUrl is empty in /admin/config.js.";
  if (!/^https:\/\//.test(cfg.apiBaseUrl) && !/^http:\/\/(localhost|127\.0\.0\.1)/.test(cfg.apiBaseUrl))
    return "apiBaseUrl in /admin/config.js must start with https://";
  if (!cfg.firebase || !cfg.firebase.apiKey || !cfg.firebase.authDomain)
    return "The admin website isn't set up yet: the Firebase settings in /admin/config.js are empty.";
  return null;
}

let auth = null;
/**
 * Starts Firebase sign-in for the chosen server as soon as the page opens. Safari (and phones) only
 * let a click open the Google window if Firebase is already loaded; starting it on the click itself
 * makes the browser treat the window as an unwanted pop-up.
 */
export function warmUp() {
  if (configProblem()) return Promise.resolve();
  return fbAuth().authStateReady().catch(() => {});
}
function fbAuth() {
  // One Firebase app per server (each has its own project), so switching Live/Staging never clashes.
  if (!auth) {
    const name = "fixmate-" + currentEnv();
    auth = getAuth(getApps().find((a) => a.name === name) || initializeApp(cfg.firebase, name));
  }
  return auth;
}

export function session() {
  try { return JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch { return null; }
}
function saveSession(s) { sessionStorage.setItem(KEY, JSON.stringify(s)); }
export function clearSession() { sessionStorage.removeItem(KEY); }

const base = () => cfg.apiBaseUrl.replace(/\/+$/, "") + "/api/v1";

const BUSY = "The FixMate server isn't answering right now. Wait a minute and try again.";
async function readError(res) {
  if (res.status >= 502 && res.status <= 504) return BUSY;
  // A field's own message ("Tell them what to fix") says more than the general one.
  try { const j = await res.json(); return Object.values(j.fieldErrors || {})[0] || j.message || BUSY; } catch { return BUSY; }
}

/** fetch, with plain words when the server can't be reached at all. */
async function send(url, options) {
  try { return await fetch(url, options); }
  catch { throw new Error("Couldn't reach the FixMate server. Check your connection and try again."); }
}

/** Trades a Firebase sign-in for a FixMate session. The server lets in existing admins only. */
async function exchange(user) {
  const idToken = await user.getIdToken(true);
  const res = await send(base() + "/auth/admin/firebase", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken }),
  });
  // The FixMate session is all this page needs; drop the Firebase one straight away.
  await fbSignOut(fbAuth()).catch(() => {});
  if (res.status === 403) throw new Error(`${user.email || "This account"} isn't a FixMate admin on this server. Sign in with the super admin email or an email the super admin added.`);
  if (res.status === 404) throw new Error("This server doesn't have admin sign-in yet (it needs the latest server release). Pick Staging for now.");
  if (!res.ok) throw new Error(await readError(res));
  const a = await res.json();
  if (a.user?.role !== "ADMIN") throw new Error("This page is for FixMate admins only.");
  saveSession({ accessToken: a.accessToken, refreshToken: a.refreshToken, user: a.user, env: currentEnv() });
  return a.user;
}

export async function signInWithPassword(email, password) {
  const cred = await signInWithEmailAndPassword(fbAuth(), email, password).catch((e) => { throw new Error(friendly(e)); });
  return exchange(cred.user);
}

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const cred = await signInWithPopup(fbAuth(), provider).catch((e) => { throw new Error(friendly(e)); });
  return exchange(cred.user);
}

/**
 * Sends Firebase's password reset email. It also works for an admin who has only used Google so far:
 * the link lets them set a password for email sign-in. Always answers the same way, so the page never
 * tells anyone which emails have an account.
 */
export async function sendPasswordReset(email) {
  try { await sendPasswordResetEmail(fbAuth(), email); }
  catch (e) {
    const c = (e && e.code) || "";
    if (c.includes("invalid-email")) throw new Error("That email doesn't look right.");
    if (c.includes("too-many-requests")) throw new Error("Too many tries. Wait a few minutes and try again.");
    if (c.includes("network")) throw new Error("Couldn't reach Google. Check your connection.");
    if (!c.includes("user-not-found")) throw new Error("Couldn't send the email. Please try again.");
  }
}

function friendly(e) {
  const c = (e && e.code) || "";
  if (c.includes("invalid-credential") || c.includes("wrong-password") || c.includes("user-not-found")) return "Wrong email or password.";
  if (c.includes("too-many-requests")) return "Too many tries. Wait a few minutes and try again.";
  if (c.includes("popup-closed") || c.includes("cancelled-popup")) return "Sign-in window was closed.";
  if (c.includes("unauthorized-domain")) return "Google sign-in isn't switched on for fixmateworks.com on this server yet. Use email and password, or add fixmateworks.com in Firebase > Authentication > Settings > Authorized domains.";
  if (c.includes("popup-blocked")) return "The browser blocked the Google window. Allow pop-ups for fixmateworks.com and try again.";
  if (c.includes("operation-not-allowed")) return "This sign-in method is turned off in Firebase for this server.";
  if (c.includes("account-exists-with-different-credential")) return "This email signs in with a password. Use email and password instead.";
  if (c.includes("network")) return "Couldn't reach Google. Check your connection.";
  return "Sign-in didn't work" + (c ? ` (${c.replace(/^auth\//, "")})` : "") + ". Please try again.";
}

let refreshing = null;
async function refresh() {
  const s = session();
  if (!s?.refreshToken) throw new Error("signed-out");
  refreshing ??= send(base() + "/auth/refresh", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refreshToken: s.refreshToken }),
  }).then(async (res) => {
    // Only the server saying "no" ends the session. A restart or a busy minute doesn't sign anyone out.
    if (res.status === 400 || res.status === 401 || res.status === 403) { clearSession(); throw new Error("signed-out"); }
    if (!res.ok) throw new Error(await readError(res));
    const a = await res.json();
    saveSession({ ...s, accessToken: a.accessToken, refreshToken: a.refreshToken, user: a.user });
  }).finally(() => { refreshing = null; });
  return refreshing;
}

/** Calls the FixMate server as the signed-in admin; refreshes the session once on a 401. */
export async function api(path, { method = "GET", body } = {}, retried = false) {
  const s = session();
  if (!s) throw new Error("signed-out");
  const res = await send(base() + path, {
    method,
    headers: { Authorization: "Bearer " + s.accessToken, ...(body !== undefined ? { "Content-Type": "application/json" } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 && !retried) { await refresh(); return api(path, { method, body }, true); }
  if (res.status === 401) { clearSession(); throw new Error("signed-out"); }
  if (!res.ok) { const err = new Error(await readError(res)); err.status = res.status; throw err; }
  if (res.status === 204) return null;
  return res.json();
}

export async function signOut() {
  const s = session();
  clearSession();
  if (s?.refreshToken) {
    await fetch(base() + "/auth/logout", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refreshToken: s.refreshToken }),
    }).catch(() => {});
  }
}

/** Escapes text before it goes into the page (names and notes come from users). */
export function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
