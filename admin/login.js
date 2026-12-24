import {
  configProblem, currentEnv, environments, pickEnv, warmUp, sendPasswordReset, session, signInWithGoogle, signInWithPassword,
} from "/admin/admin.js?v=5";

const $ = (id) => document.getElementById(id);
const msg = $("msg"), ok = $("ok");
const show = (t) => { msg.textContent = t; msg.hidden = !t; if (t) ok.hidden = true; };
const showOk = (t) => { ok.textContent = t; ok.hidden = !t; if (t) msg.hidden = true; };
const buttons = [$("google"), $("submit"), $("resetsend")];
const busy = (on) => buttons.forEach((b) => (b.disabled = on));

if (session()) location.replace("/admin/");

// Live or staging: each has its own accounts, so the admin picks before signing in.
const envs = environments();
if (envs.length > 1) {
  $("env").innerHTML = envs.map((e) => `<option value="${e.key}">${e.label}</option>`).join("");
  $("env").value = currentEnv();
  $("envfield").hidden = false;
  $("env").addEventListener("change", () => { pickEnv($("env").value); show(""); check(); });
}
function check() {
  const problem = configProblem();
  if (problem) { show(problem); busy(true); } else busy(false);
}
check();
warmUp();

async function run(fn) {
  show(""); busy(true);
  try { await fn(); location.replace("/admin/"); }
  catch (e) { show(e.message); busy(false); }
}

$("google").addEventListener("click", () => run(signInWithGoogle));
$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = $("email").value.trim();
  const password = $("password").value;
  if (!email || !password) { show("Enter your email and password."); return; }
  run(() => signInWithPassword(email, password));
});

// Forgot password: swaps the sign-in form for a one-field reset form.
function resetMode(on) {
  $("form").hidden = on; $("google").hidden = on; document.querySelector(".or").hidden = on;
  $("forgot").parentElement.hidden = on; $("resetform").hidden = !on;
  show(""); showOk("");
  if (on) { $("resetemail").value = $("email").value.trim(); $("resetemail").focus(); } else $("email").focus();
}
$("forgot").addEventListener("click", () => resetMode(true));
$("back").addEventListener("click", () => resetMode(false));
$("resetform").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = $("resetemail").value.trim();
  if (!email) { show("Enter your email."); return; }
  show(""); busy(true);
  try {
    await sendPasswordReset(email);
    showOk(`If ${email} has an admin account, a reset link is on its way. Check your inbox and spam folder, then come back and sign in.`);
  } catch (err) { show(err.message); }
  busy(false);
});
