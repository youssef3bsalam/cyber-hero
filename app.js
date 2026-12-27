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
  name:"اسم المستخدم",email:"الإيميل",pass:"كلمة السر (8 حروف على الأقل)",have:"عندك حساب؟ سجّل دخول",none:"معندكش حساب؟ اعمل واحد",
  hello:"أهلًا",wait:"لحظة...",check:"افتح إيميلك وأكّد الحساب، وبعدين سجّل دخول.",noDb:"قاعدة البيانات لسه مش متوصلة (config.js).",bad:"الإيميل أو كلمة السر غلط.",err:"حصلت مشكلة: ",net:"مفيش اتصال، جرّب تاني."},
 en:{ai:"AI",code:"Coding",security:"Cybersecurity",login:"Log in",signup:"Sign up",out:"Log out",me:"Account",
  h1:"Play. Learn.",h2:"Become a digital hero",sub:"AI, coding and cybersecurity, learned through games.",start:"Start your journey",
  aiD:"See how machines learn.",codeD:"Build your ideas with code.",securityD:"Protect yourself and your data.",
  name:"Username",email:"Email",pass:"Password (8+ characters)",have:"Have an account? Log in",none:"No account? Sign up",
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
const welcomeArt = `<div class="welcome-art" aria-hidden="true">
  <svg viewBox="0 0 360 360" class="orbit-art">
    <defs>
      <linearGradient id="orbit-gradient" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#35e0c2"/><stop offset="1" stop-color="#9b83ff"/></linearGradient>
      <radialGradient id="orbit-light"><stop stop-color="#55c9ff" stop-opacity=".35"/><stop offset="1" stop-color="#55c9ff" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="180" cy="180" r="150" fill="url(#orbit-light)"/>
    <g class="orbit-slow" fill="none" stroke="url(#orbit-gradient)">
      <circle cx="180" cy="180" r="151" stroke-dasharray="2 8" opacity=".65"/>
      <circle cx="180" cy="180" r="132" stroke-dasharray="54 18 6 18" opacity=".55"/>
      <circle cx="180" cy="29" r="5" fill="#35e0c2" stroke="none"/>
      <circle cx="312" cy="180" r="4" fill="#9b83ff" stroke="none"/>
    </g>
    <g class="orbit-fast" fill="none" stroke="url(#orbit-gradient)">
      <circle cx="180" cy="180" r="108" stroke-dasharray="90 22" opacity=".6"/>
      <circle cx="180" cy="72" r="5" fill="#7f8bff" stroke="none"/>
    </g>
    <path class="orbit-core" d="M180 112 229 132v38c0 31-19 56-49 72-30-16-49-41-49-72v-38z" fill="#142943" stroke="url(#orbit-gradient)" stroke-width="4"/>
    <path d="m161 153-14 17 14 17m38-34 14 17-14 17m-13-42-12 50" fill="none" stroke="url(#orbit-gradient)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="orbit-sparks" fill="#80f5df"><circle cx="70" cy="97" r="3"/><circle cx="291" cy="73" r="3"/><circle cx="54" cy="240" r="2"/><circle cx="290" cy="272" r="3"/></g>
  </svg>
  <span class="float-tag tag-one">AI</span><span class="float-tag tag-two">&lt;/&gt;</span>
</div>`;
const welcome = () => {
  const greeting = lang === "ar" ? "أهلًا بيك في Cyber Hero" : "Welcome to Cyber Hero";
  const description = lang === "ar" ? "عالم تفاعلي تتعلم فيه باللعب وتكتشف مجالك خطوة بخطوة." : "Explore an interactive world of learning, games and discovery.";
  const action = lang === "ar" ? "يلا نختار المسار" : "Choose a path";
  return `<section class="welcome"><div class="welcome-copy"><span class="welcome-label">CYBER HERO</span>
    <h1>${greeting}<span class="grad">${t("h2")}</span></h1><p class="mute">${description}</p>
    <a class="btn" href="#choose">${action}</a></div>${welcomeArt}</section>`;
};
const choose = () => {
  const heading = lang === "ar" ? "تحب تتعلم إيه؟" : "What would you like to learn?";
  const description = lang === "ar" ? "اختار المجال اللي حابب تبدأ فيه." : "Choose a field to begin.";
  return `<section class="hero"><h1 class="grad">${heading}</h1><p class="mute">${description}</p></section>
    <div class="grid">${["ai","code","security"].map(card).join("")}</div>`;
};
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
  home: welcome,
  choose,
  login: () => form("login"),
  signup: () => form("signup"),
  account: () => `<section class="card form"><h2>${t("hello")} ${esc(session.user.user_metadata?.username || "")}</h2><p class="mute" dir="ltr">${esc(session.user.email)}</p><button class="btn" id="logout">${t("out")}</button></section>`
};
// أقسام المجالات: ضيف المحتوى هنا بعدين
const field_ = k => {
  const start = lang === "ar" ? "بداية المسار" : "Start of the path";
  const intro = lang === "ar"
    ? "من هنا هتبدأ رحلتك في المسار. المحتوى والألعاب هتضاف هنا قريبًا."
    : "Your journey starts here. Lessons and games will appear here soon.";
  return `<section class="hero"><span class="icon">${ICON[k]}</span><h1 class="grad">${t(k)}</h1><p class="mute">${t(k+"D")}</p></section>
    <section class="card path-start reveal"><span class="path-mark" aria-hidden="true">01</span>
      <div><h2>${start}</h2><p>${intro}</p></div>
    </section>`;
};

const observer = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("show"); observer.unobserve(e.target); } }));

function render(){
  let page = location.hash.slice(1) || "home";
  if (!PAGES[page] && !ICON[page]) page = "home";
  if (page === "account" && !session) page = "login";
  if (session && (page === "login" || page === "signup")) page = "account";
  const root = document.documentElement;
  root.lang = lang; root.dir = lang === "ar" ? "rtl" : "ltr"; root.dataset.theme = theme;
  root.dataset.route = ICON[page] ? page : "home";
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
