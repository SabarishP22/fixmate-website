import { configProblem, session, signInWithGoogle, signInWithPassword } from "/admin/admin.js?v=1";

const msg = document.getElementById("msg");
const show = (t) => { msg.textContent = t; msg.hidden = !t; };
const buttons = [document.getElementById("google"), document.getElementById("submit")];
const busy = (on) => buttons.forEach((b) => (b.disabled = on));

if (session()) location.replace("/admin/");
const problem = configProblem();
if (problem) { show(problem); busy(true); }

async function run(fn) {
  show(""); busy(true);
  try { await fn(); location.replace("/admin/"); }
  catch (e) { show(e.message); busy(false); }
}

document.getElementById("google").addEventListener("click", () => run(signInWithGoogle));
document.getElementById("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  if (!email || !password) { show("Enter your email and password."); return; }
  run(() => signInWithPassword(email, password));
});
