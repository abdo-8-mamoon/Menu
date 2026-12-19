/* =====================================================================
   Milex — shared helpers used by every screen
   ===================================================================== */
(function(){
const C = window.MILEX_CONFIG;
const M = window.Milex = { cfg: C };

/* ---------- language & formatting ---------- */
M.lang = (()=>{ try{ return localStorage.getItem("milex_lang") || C.DEFAULT_LANG; }catch(e){ return C.DEFAULT_LANG; } })();
M.t = (ar, en) => M.lang === "ar" ? ar : en;
M.setLang = l => { M.lang = l; try{ localStorage.setItem("milex_lang", l); }catch(e){} applyDir(); };
function applyDir(){ document.documentElement.lang = M.lang; document.documentElement.dir = M.lang === "ar" ? "rtl" : "ltr"; }
applyDir();
M.locale = () => M.lang === "ar" ? "ar-EG" : "en-US";
M.money = n => `${Number(n||0).toLocaleString(M.locale(),{maximumFractionDigits:2})} ${M.t(C.CURRENCY_AR,C.CURRENCY_EN)}`;
M.num = n => Number(n||0).toLocaleString(M.locale());
M.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
M.time = d => d ? new Date(d).toLocaleTimeString(M.locale(),{hour:"numeric",minute:"2-digit"}) : "—";
M.date = d => d ? new Date(d).toLocaleDateString(M.locale(),{day:"numeric",month:"short"}) : "—";
M.minutesSince = d => Math.max(0, Math.floor((Date.now() - new Date(d).getTime())/60000));
M.ago = d => { const m = M.minutesSince(d); if(m < 1) return M.t("الآن","now");
  if(m < 60) return M.t(`من ${M.num(m)} د`,`${m} min ago`); const h = Math.floor(m/60);
  return M.t(`من ${M.num(h)} س`,`${h} h ago`); };
M.itemName = x => M.lang === "ar" ? (x.name_ar || x.name || x.name_en) : (x.name_en || x.name || x.name_ar);
M.pad = n => String(n).padStart(2,"0");

M.STATUS = {
  new:       ["جديد","New"],
  preparing: ["بيتحضّر","Preparing"],
  ready:     ["جاهز","Ready"],
  served:    ["اتقدّم","Served"],
  cancelled: ["ملغي","Cancelled"],
  paid:      ["اتقدّم","Served"]
};
M.PAY = { unpaid:["غير مدفوع","Unpaid"], pending:["جاري الدفع","Pending"], paid:["مدفوع","Paid"], failed:["فشل الدفع","Failed"], refunded:["مسترد","Refunded"] };
M.METHOD = { cash:["كاش","Cash"], card:["كارت","Card"], wallet:["محفظة","Wallet"] };
M.statusLabel = s => M.t(...(M.STATUS[s] || [s,s]));
M.payLabel = s => M.t(...(M.PAY[s||"unpaid"] || [s,s]));
M.methodLabel = s => s ? M.t(...(M.METHOD[s] || [s,s])) : "—";
M.statusBadge = s => `<span class="badge b-${s==="paid"?"served":s}"><span class="dot"></span>${M.statusLabel(s)}</span>`;
M.payBadge = s => `<span class="badge b-${s||"unpaid"}">${M.payLabel(s)}</span>`;

/* ---------- theme (remembered per screen) ---------- */
const PAGE = document.documentElement.dataset.page || "app";
const THEME_KEY = "milex_theme_" + PAGE;
M.page = PAGE;
M.theme = (()=>{ try{ return localStorage.getItem(THEME_KEY) || document.documentElement.dataset.theme || "light"; }catch(e){ return document.documentElement.dataset.theme || "light"; } })();
M.applyTheme = () => { document.documentElement.classList.toggle("dark", M.theme === "dark");
  const m = document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute("content", M.theme === "dark" ? "#030B1E" : "#061E48"); };
M.toggleTheme = () => { M.theme = M.theme === "dark" ? "light" : "dark"; try{ localStorage.setItem(THEME_KEY, M.theme); }catch(e){} M.applyTheme(); };
M.applyTheme();

/* ---------- embedded inside the manager dashboard? ---------- */
M.embed = new URLSearchParams(location.search).get("embed") === "1";
if(M.embed) document.documentElement.classList.add("embed");

/* ---------- supabase ---------- */
M.sb = (window.supabase && C.SUPABASE_URL && C.SUPABASE_KEY)
  ? window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY, { auth:{ persistSession:true, autoRefreshToken:true } })
  : null;

/* ---------- icons (stroke icons, 24px grid) ---------- */
const P = {
  plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>', x:'<path d="M18 6 6 18M6 6l12 12"/>',
  check:'<path d="M20 6 9 17l-5-5"/>', cart:'<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3h2.6l2.4 11.2a2 2 0 0 0 2 1.6h8.1a2 2 0 0 0 1.9-1.4L22 7H6.1"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', chef:'<path d="M6 13.9A4 4 0 0 1 7.5 6a5 5 0 0 1 9 0A4 4 0 0 1 18 13.9V20H6z"/><path d="M6 17h12"/>',
  cash:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  wallet:'<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/><path d="M21 12h-5a2 2 0 0 0 0 4h5v-4z"/>',
  qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 17h4v4h-4"/>',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  receipt:'<path d="M5 2v20l3-2 2 2 2-2 2 2 2-2 3 2V2l-3 2-2-2-2 2-2-2-2 2z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>', sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  table:'<path d="M3 7h18M5 7v13M19 7v13M3 7l2-3h14l2 3"/>', chart:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>', edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>', print:'<path d="M6 9V2h12v7"/><rect x="6" y="14" width="12" height="8"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>',
  refresh:'<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>', arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', star:'<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  utensils:'<path d="M3 2v7a3 3 0 0 0 6 0V2M6 2v20M21 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2h3zm0 0v7"/>', flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.3.3 1.6 1.2 2.8 2.5 2.8z"/>',
  alert:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
  hand:'<path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-6-2.4l-3.6-3.6a2 2 0 0 1 2.8-2.8L7 15"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>', note:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'
};
M.icon = (name, size) => `<svg ${size?`width="${size}" height="${size}"`:""} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name]||""}</svg>`;

/* ---------- toast ---------- */
let toastTimer;
M.toast = (msg, isErr) => {
  let w = document.querySelector(".toast-wrap");
  if(!w){ w = document.createElement("div"); w.className = "toast-wrap"; document.body.appendChild(w); }
  w.innerHTML = `<div class="toast ${isErr?"err":""}" role="status"><span class="ic">${M.icon(isErr?"x":"check",14)}</span><span>${M.esc(msg)}</span></div>`;
  clearTimeout(toastTimer); toastTimer = setTimeout(()=>{ w.innerHTML = ""; }, 3200);
};

/* ---------- sound (loud, clear kitchen / cashier alerts) ---------- */
let AC = null;
function audio(){ if(!AC){ try{ AC = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){ return null; } } if(AC.state === "suspended") AC.resume(); return AC; }
// browsers only allow sound after the first click/tap on the page
["pointerdown","keydown","touchstart"].forEach(ev => window.addEventListener(ev, () => audio(), { once:true, passive:true }));
M.volume = (()=>{ try{ const v = parseFloat(localStorage.getItem("milex_volume")); return isNaN(v) ? .85 : v; }catch(e){ return .85; } })();
M.setVolume = v => { M.volume = Math.max(0, Math.min(1, v)); try{ localStorage.setItem("milex_volume", M.volume); }catch(e){} };
M.soundReady = () => !!AC && AC.state === "running";
function bell(ctx, out, freq, at, dur){
  // a bell = fundamental + bright partials with a fast attack and long ring
  [[1,1],[2.01,.45],[3.02,.25],[4.2,.12]].forEach(([mult, amp]) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = mult === 1 ? "triangle" : "sine"; o.frequency.value = freq * mult;
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(amp, at + .008);
    g.gain.exponentialRampToValueAtTime(.0001, at + dur);
    o.connect(g); g.connect(out); o.start(at); o.stop(at + dur + .05);
  });
}
const PATTERNS = {
  new:  { notes:[[880,0,.9],[1175,.18,.9],[1568,.36,1.3]], repeat:3, gap:1.25 },   // ding-ding-DING ×3
  bill: { notes:[[784,0,.7],[988,.16,.7],[1319,.32,1.1]],  repeat:2, gap:1.1 },
  warn: { notes:[[523,0,.6],[523,.32,.6]],                   repeat:2, gap:.9 },
  soft: { notes:[[988,0,.5],[1319,.14,.7]],                  repeat:1, gap:0 }
};
M.beep = (kind = "new") => {
  const ctx = audio(); if(!ctx || M.volume <= 0) return;
  const p = PATTERNS[kind] || PATTERNS.new;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 4;
  const master = ctx.createGain(); master.gain.value = M.volume * 1.4;
  master.connect(comp); comp.connect(ctx.destination);
  const t0 = ctx.currentTime + .03;
  for(let r = 0; r < p.repeat; r++) p.notes.forEach(([f,s,d]) => bell(ctx, master, f, t0 + r*p.gap + s, d));
  if(navigator.vibrate) try{ navigator.vibrate([200,100,200]); }catch(e){}
};

/* ---------- overlays ---------- */
M.open = id => { document.getElementById("veil")?.classList.add("open"); document.getElementById(id)?.classList.add("open"); document.body.style.overflow = "hidden"; };
M.close = id => { const el = id ? document.getElementById(id) : null;
  (el ? [el] : document.querySelectorAll(".sheet.open")).forEach(x=>x.classList.remove("open"));
  if(!document.querySelector(".sheet.open")){ document.getElementById("veil")?.classList.remove("open"); document.body.style.overflow = ""; } };
document.addEventListener("keydown", e => { if(e.key === "Escape") M.close(); });

/* ---------- live connection badge ---------- */
M.liveBadge = state => state === "online"
  ? `<span class="live"><i></i>${M.t("مباشر","Live")}</span>`
  : `<span class="live off"><i></i>${M.t("غير متصل","Offline")}</span>`;

/* ---------- staff login gate ---------- */
const ROLE = { manager:["المدير","Manager"], cashier:["الكاشير","Cashier"], kitchen:["المطبخ","Kitchen"] };
M.roleLabel = r => M.t(...(ROLE[r] || [r,r]));

M.signOut = async () => { try{ await M.sb.auth.signOut(); }catch(e){} location.reload(); };

/* opts: { roles:["kitchen","manager"], screen:"شاشة المطبخ"/"Kitchen", onReady({user,role,staff}) } */
M.staffGate = async (opts) => {
  const root = document.getElementById("app");
  if(!M.sb){ root.innerHTML = `<div class="gate"><div class="gate-card"><div class="head"><img src="assets/img/logo.png" alt="Milex"><h1>${M.t("الإعدادات ناقصة","Not configured")}</h1><p>${M.t("حط بيانات Supabase في assets/js/config.js","Add Supabase details in assets/js/config.js")}</p></div></div></div>`; return; }

  const { data:{ session } } = await M.sb.auth.getSession();
  if(session) return verify(session.user);
  let setup = false;
  try{ const r = await M.sb.rpc("staff_setup_needed"); setup = r.data === true; }catch(e){}
  drawLogin(setup ? "setup" : "login");

  function drawLogin(mode, msg, note){
    const isSetup = mode === "setup";
    root.innerHTML = `
    <div class="gate">
      <div class="gate-card">
        <div class="lime-bar"></div>
        <div class="head">
          <img src="assets/img/logo.png" alt="Milex">
          <h1>${isSetup ? M.t("إعداد أول حساب مدير","Create the first manager account") : M.esc(opts.screen)}</h1>
          <p>${isSetup ? M.t("النظام جديد. الحساب ده هيبقى مدير المطعم.","New system — this account becomes the restaurant manager.")
                       : M.t("سجّل دخولك بحساب الموظف","Sign in with your staff account")}</p>
        </div>
        <form id="gateForm" autocomplete="on">
          ${msg ? `<div class="err">${M.esc(msg)}</div>` : ""}
          ${note ? `<div class="note">${M.esc(note)}</div>` : ""}
          ${isSetup ? `<div class="field"><label>${M.t("الاسم","Name")}</label><input class="input" name="name" required autocomplete="name"></div>` : ""}
          <div class="field"><label>${M.t("البريد الإلكتروني","Email")}</label><input class="input" type="email" name="email" required autocomplete="username" dir="ltr"></div>
          <div class="field"><label>${M.t("كلمة المرور","Password")}</label><input class="input" type="password" name="password" required minlength="6" autocomplete="${isSetup?"new-password":"current-password"}" dir="ltr"></div>
          <button class="btn btn-primary btn-lg btn-block" type="submit">${M.icon("lock")} ${isSetup ? M.t("إنشاء الحساب","Create account") : M.t("دخول","Sign in")}</button>
        </form>
        <div class="gate-foot">
          <button class="linkish" id="gLang">${M.t("English","عربي")}</button>
          ${isSetup ? `<button class="linkish" id="gHave">${M.t("عندي حساب بالفعل","I already have an account")}</button>` : `<a class="linkish" href="./">${M.t("المنيو","Menu")}</a>`}
        </div>
      </div>
    </div>`;
    document.getElementById("gLang").onclick = () => { M.setLang(M.lang === "ar" ? "en" : "ar"); drawLogin(mode); };
    const have = document.getElementById("gHave"); if(have) have.onclick = () => drawLogin("login");
    document.getElementById("gateForm").onsubmit = async e => {
      e.preventDefault();
      const f = new FormData(e.target), btn = e.target.querySelector("button[type=submit]");
      btn.disabled = true;
      const email = String(f.get("email")).trim().toLowerCase(), password = String(f.get("password"));
      if(isSetup){
        const r = await M.sb.auth.signUp({ email, password, options:{ data:{ name: f.get("name") } } });
        if(r.error){ btn.disabled = false; return drawLogin(mode, r.error.message); }
        if(!r.data.session) return drawLogin("login", null, M.t("اتبعتلك رسالة تأكيد على الإيميل. أكّدها وبعدين سجّل دخول.","We emailed you a confirmation link. Confirm it, then sign in."));
        try{ localStorage.setItem("milex_setup_name", f.get("name")); }catch(e){}
        return verify(r.data.session.user);
      }
      const r = await M.sb.auth.signInWithPassword({ email, password });
      if(r.error){ btn.disabled = false; return drawLogin(mode, M.t("الإيميل أو كلمة المرور غلط","Wrong email or password")); }
      verify(r.data.user);
    };
  }

  async function verify(user){
    let { data: staff } = await M.sb.from("staff").select("*").eq("user_id", user.id).maybeSingle();
    if(!staff){
      const need = await M.sb.rpc("staff_setup_needed");
      if(need.data === true){
        let name = null; try{ name = localStorage.getItem("milex_setup_name"); }catch(e){}
        await M.sb.rpc("claim_first_manager", { p_name: name || user.user_metadata?.name || null });
        ({ data: staff } = await M.sb.from("staff").select("*").eq("user_id", user.id).maybeSingle());
      }
    }
    if(!staff){ await M.sb.auth.signOut(); return drawLogin("login", M.t("الحساب ده مش مسجّل كموظف. كلّم المدير.","This account is not registered as staff. Ask the manager.")); }
    if(opts.roles && !opts.roles.includes(staff.role)){
      root.innerHTML = `<div class="gate"><div class="gate-card"><div class="lime-bar"></div><div class="head"><img src="assets/img/logo.png" alt="Milex">
        <h1>${M.t("مش مسموح","No access")}</h1><p>${M.t(`حسابك (${M.roleLabel(staff.role)}) مالوش صلاحية على الشاشة دي.`,`Your account (${M.roleLabel(staff.role)}) can't open this screen.`)}</p></div>
        <form><a class="btn btn-primary btn-block" href="${staff.role==="manager"?"manager.html":staff.role+".html"}">${M.t("روح لشاشتك","Go to your screen")}</a>
        <button type="button" class="btn btn-block" onclick="Milex.signOut()">${M.icon("logout")} ${M.t("خروج","Sign out")}</button></form></div></div>`;
      return;
    }
    opts.onReady({ user, role: staff.role, staff });
  }
};

M.userPill = staff => `<div class="user-pill"><span class="av">${M.esc((staff.name||staff.email||"?").trim()[0].toUpperCase())}</span><span class="hide-sm">${M.esc(staff.name||staff.email)}</span></div>`;

/* subscribe to table changes; calls onChange (debounced) and onState("online"/"offline") */
M.live = (name, tables, onChange, onState) => {
  let timer; const fire = () => { clearTimeout(timer); timer = setTimeout(onChange, 250); };
  let ch = M.sb.channel(name);
  tables.forEach(t => { ch = ch.on("postgres_changes", { event:"*", schema:"public", table:t }, fire); });
  ch.subscribe(status => onState && onState(status === "SUBSCRIBED" ? "online" : (status === "CLOSED" || status === "CHANNEL_ERROR" || status === "TIMED_OUT") ? "offline" : "online"));
  // safety net: refresh every 30s even if realtime drops
  setInterval(onChange, 30000);
  return ch;
};

/* ---------- restaurant settings (number of tables) ---------- */
M.tables = C.TABLES;
M.loadSettings = async () => {
  if(!M.sb) return;
  try{ const r = await M.sb.from("restaurant_settings").select("tables_count").eq("id",1).maybeSingle();
    if(r.data && r.data.tables_count) M.tables = r.data.tables_count; }catch(e){}
  return M.tables;
};

/* ---------- intro animation ---------- */
/* shows once per browser session for each screen; click/tap skips it */
M.splash = (opts = {}) => {
  if(M.embed) return Promise.resolve();
  const key = "milex_intro_" + PAGE;
  try{ if(!opts.always && sessionStorage.getItem(key)) return Promise.resolve(); sessionStorage.setItem(key, "1"); }catch(e){}
  if(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
  const root = location.pathname.includes("/qr/") ? "../" : "";
  const el = document.createElement("div");
  el.className = "splash";
  el.innerHTML = `
    <div class="sp-glow g1"></div><div class="sp-glow g2"></div><div class="sp-grid"></div>
    <div class="sp-center">
      <div class="sp-logo"><img src="${root}assets/img/logo-light.png" alt="Milex"><i class="sp-shine"></i></div>
      <div class="sp-line"><span></span></div>
      <div class="sp-hello">${M.esc(opts.hello || M.t("أهلاً بيك في","Welcome to"))}</div>
      <div class="sp-name">${"Milex Restaurant".split("").map((c,i)=>`<span style="animation-delay:${.9 + i*.035}s">${c===" "?"&nbsp;":c}</span>`).join("")}</div>
      ${opts.sub ? `<div class="sp-sub">${M.esc(opts.sub)}</div>` : ""}
    </div>
    <div class="sp-bar"><i></i></div>`;
  document.body.appendChild(el);
  return new Promise(res => {
    let done = false;
    const end = () => { if(done) return; done = true; el.classList.add("out"); setTimeout(()=>{ el.remove(); res(); }, 650); };
    el.addEventListener("click", end);
    setTimeout(end, opts.duration || 2600);
  });
};

/* ---------- install as an app (PWA) ---------- */
let deferredPrompt = null;
const isStandalone = () => (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredPrompt = e; document.querySelectorAll("[data-install]").forEach(b => b.classList.remove("hidden")); });
window.addEventListener("appinstalled", () => { deferredPrompt = null; document.querySelectorAll("[data-install]").forEach(b => b.classList.add("hidden")); M.toast(M.t("اتثبّت التطبيق ✅","App installed ✅")); });
M.installBtn = (cls = "btn btn-sm") => (isStandalone() || M.embed) ? "" :
  `<button class="${cls} ${deferredPrompt || isIOS() ? "" : "hidden"}" data-install title="${M.t("تثبيت كتطبيق","Install app")}">${M.icon("download")}<span class="hide-sm">${M.t("تثبيت التطبيق","Install app")}</span></button>`;
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-install]"); if(!b) return;
  if(deferredPrompt){ deferredPrompt.prompt(); const c = await deferredPrompt.userChoice; if(c.outcome === "accepted") deferredPrompt = null; return; }
  if(isIOS()) M.toast(M.t("من Safari: اضغط زرار المشاركة ثم «إضافة إلى الشاشة الرئيسية»","In Safari: tap Share, then “Add to Home Screen”"));
});
if("serviceWorker" in navigator && location.protocol === "https:"){
  window.addEventListener("load", () => navigator.serviceWorker.register((location.pathname.includes("/qr/") ? "../" : "") + "sw.js").catch(()=>{}));
}
})();
