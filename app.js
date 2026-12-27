const $ = s => document.querySelector(s);
const {SUPABASE_URL: URL_, SUPABASE_KEY: KEY} = window.CONFIG;
const store = {
  get: k => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch {} }
};

const T = {
 ar:{ai:"الذكاء الاصطناعي",code:"البرمجة",security:"الأمن السيبراني",login:"تسجيل الدخول",signup:"حساب جديد",out:"تسجيل الخروج",me:"حسابي",
  h1:"العب. اتعلّم.",h2:"وكن بطل العالم الرقمي",sub:"الذكاء الاصطناعي والبرمجة والأمن السيبراني عن طريق الألعاب.",start:"ابدأ رحلتك",
  aiD:"افهم الآلة بتتعلم إزاي.",codeD:"ابنِ أفكارك بالكود.",securityD:"احمي نفسك وبياناتك.",
  l1:"مبتدئ",l2:"متوسط",l3:"متقدم",soon:"قريبًا",empty:"الألعاب هتضاف هنا.",
  name:"اسم المستخدم (مش اسمك الحقيقي)",email:"الإيميل (لو صغير، إيميل ولي أمرك)",pass:"كلمة السر (8 حروف على الأقل)",have:"عندك حساب؟ سجّل دخول",none:"معندكش حساب؟ اعمل واحد",
  hello:"أهلًا",wait:"لحظة...",check:"افتح إيميلك وأكّد الحساب، وبعدين سجّل دخول.",noDb:"قاعدة البيانات لسه مش متوصلة (config.js).",bad:"الإيميل أو كلمة السر غلط.",err:"حصلت مشكلة: ",net:"مفيش اتصال، جرّب تاني."},
 en:{ai:"AI",code:"Coding",security:"Cybersecurity",login:"Log in",signup:"Sign up",out:"Log out",me:"Account",
  h1:"Play. Learn.",h2:"Become a digital hero",sub:"AI, coding and cybersecurity, learned through games.",start:"Start your journey",
  aiD:"See how machines learn.",codeD:"Build your ideas with code.",securityD:"Protect yourself and your data.",
  l1:"Beginner",l2:"Intermediate",l3:"Advanced",soon:"Coming soon",empty:"Games will appear here.",
  name:"Username (not your real name)",email:"Email (if you're young, a parent's)",pass:"Password (8+ characters)",have:"Have an account? Log in",none:"No account? Sign up",
  hello:"Hi",wait:"One moment...",check:"Confirm your email, then log in.",noDb:"Database not connected yet (config.js).",bad:"Wrong email or password.",err:"Something went wrong: ",net:"No connection, try again."}
};
const ICON = {ai:"🤖", code:"💻", security:"🛡️"};
let lang = store.get("lang") || "ar";
let theme = store.get("theme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
let session = null; try { session = JSON.parse(store.get("session")) } catch {}
const t = k => T[lang][k];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

async function auth(path, body, token){
  const headers = {apikey: KEY, "Content-Type": "application/json"};
  if (token) headers.Authorization = "Bearer " + token;
  const res = await fetch(`${URL_}/auth/v1/${path}`, {method: "POST", headers, body: body && JSON.stringify(body)});
  const data = res.status === 204 ? {} : await res.json();
  if (!res.ok) { const e = new Error(data.msg || data.error_description || res.status); e.status = res.status; throw e; }
  return data;
}
function saveSession(s){ session = s; store.set("session", s ? JSON.stringify(s) : null); }
// تجديد الجلسة بعد انتهاء صلاحيتها
async function refresh(){
  if (!session || !URL_ || Date.now()/1000 < session.expires_at - 60) return;
  try { saveSession(await auth("token?grant_type=refresh_token", {refresh_token: session.refresh_token})); }
  catch (e) { if (e.status >= 400 && e.status < 500) saveSession(null); }
  render();
}

const card = k => `<a class="card reveal" href="#${k}"><span class="icon">${ICON[k]}</span><h2>${t(k)}</h2><p>${t(k+"D")}</p></a>`;
const field = (name, type, label, extra="") => `<label>${t(label)}<input name="${name}" type="${type}" required ${extra}></label>`;
function form(kind){
  const up = kind === "signup";
  return `<form class="card form" id="authform"><h2>${t(kind)}</h2>
   ${up ? field("username","text","name",'minlength="3" maxlength="20" autocomplete="username"') : ""}
   ${field("email","email","email",'autocomplete="email" dir="ltr"')}
   ${field("password","password","pass",`minlength="8" dir="ltr" autocomplete="${up?"new":"current"}-password"`)}
   <button class="btn">${t(kind)}</button><p class="msg" role="status"></p>
   <a href="#${up?"login":"signup"}">${t(up?"have":"none")}</a></form>`;
}
const PAGES = {
  home: () => `<section class="hero"><h1>${t("h1")}<span class="grad">${t("h2")}</span></h1><p class="mute">${t("sub")}</p>
    <a class="btn" href="#${session?"ai":"signup"}">${t("start")}</a></section><div class="grid">${["ai","code","security"].map(card).join("")}</div>`,
  login: () => form("login"),
  signup: () => form("signup"),
  account: () => `<section class="card form"><h2>${t("hello")} ${esc(session.user.user_metadata?.username || "")}</h2><p class="mute" dir="ltr">${esc(session.user.email)}</p><button class="btn" id="logout">${t("out")}</button></section>`
};
// أقسام المجالات: ضيف المحتوى هنا بعدين
const field_ = k => `<section class="hero"><span class="icon">${ICON[k]}</span><h1 class="grad">${t(k)}</h1><p class="mute">${t(k+"D")}</p></section>
  <div class="grid">${["l1","l2","l3"].map(l => `<div class="card reveal"><h2>${t(l)}</h2><p>${t("empty")}</p><span class="soon">${t("soon")}</span></div>`).join("")}</div>`;

const observer = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("show"); observer.unobserve(e.target); } }));

function render(){
  let page = location.hash.slice(1) || "home";
  if (!PAGES[page] && !ICON[page]) page = "home";
  if (page === "account" && !session) page = "login";
  if (session && (page === "login" || page === "signup")) page = "account";
  const root = document.documentElement;
  root.lang = lang; root.dir = lang === "ar" ? "rtl" : "ltr"; root.dataset.theme = theme;
  document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("active", a.hash === "#"+page));
  $("#lang").textContent = lang === "ar" ? "EN" : "ع";
  $("#theme").textContent = theme === "dark" ? "☀️" : "🌙";
  $("#theme").setAttribute("aria-label", theme === "dark" ? "Light mode" : "Dark mode");
  $("#account").textContent = t(session ? "me" : "login");
  $("#account").href = session ? "#account" : "#login";
  const view = $("#view");
  view.innerHTML = ICON[page] ? field_(page) : PAGES[page]();
  view.style.animation = "none"; view.offsetWidth; view.style.animation = "";
  view.querySelectorAll(".reveal").forEach((e, i) => { e.style.transitionDelay = `${i*90}ms`; observer.observe(e); });
  view.querySelectorAll("a.card").forEach(c => {
    c.onpointermove = e => { const r = c.getBoundingClientRect(); c.style.transitionDelay = "0ms";
      c.style.transform = `perspective(700px) rotateY(${((e.clientX-r.left)/r.width-.5)*10}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*10}deg)`; };
    c.onpointerleave = () => c.style.transform = "";
  });
  const f = $("#authform"); if (f) f.onsubmit = submit;
  const out = $("#logout"); if (out) out.onclick = async () => {
    try { await auth("logout", null, session.access_token) } catch {}
    saveSession(null); location.hash = "home"; render();
  };
}

async function submit(e){
  e.preventDefault();
  const f = e.target, msg = f.querySelector(".msg"), btn = f.querySelector("button");
  if (!URL_ || !KEY) return msg.textContent = t("noDb");
  const d = Object.fromEntries(new FormData(f)), up = !!d.username;
  if (up && d.username.trim().length < 3) return msg.textContent = t("name");
  btn.disabled = true; msg.textContent = t("wait");
  try {
    const r = up ? await auth("signup", {email: d.email, password: d.password, data: {username: d.username.trim()}})
                 : await auth("token?grant_type=password", {email: d.email, password: d.password});
    if (!r.access_token) return msg.textContent = t("check");
    r.expires_at ||= Math.floor(Date.now()/1000) + r.expires_in;
    saveSession(r); location.hash = "account";
  } catch (x) {
    msg.textContent = x instanceof TypeError ? t("net") : (!up && x.status === 400 && /credentials/i.test(x.message)) ? t("bad") : t("err") + x.message;
  } finally { btn.disabled = false; }
}

$("#lang").onclick = () => { lang = lang === "ar" ? "en" : "ar"; store.set("lang", lang); render(); };
$("#theme").onclick = () => { theme = theme === "dark" ? "light" : "dark"; store.set("theme", theme); render(); };
addEventListener("hashchange", () => { render(); scrollTo(0,0); });
render(); refresh(); setInterval(refresh, 60000);
