/* =====================================================================
   Milex — branded table QR cards, drawn in the browser
   so any number of tables gets a card automatically.
   Needs qrcodejs (QRCode) loaded first.
   ===================================================================== */
(function(){
const ROOT = location.pathname.includes("/qr/") ? "../" : "";
const imgs = {};
function loadImg(src){ return imgs[src] || (imgs[src] = new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; })); }
async function ready(){
  try{ await Promise.all(["400 20px Cairo","800 20px Cairo","900 20px Cairo"].map(f => document.fonts.load(f, "ترابيزة Table"))); }catch(e){}
  return Promise.all([loadImg(ROOT + "assets/img/logo-light.png"), loadImg(ROOT + "assets/img/icon-512.png")]);
}
function qrCanvas(text){
  const holder = document.createElement("div");
  new QRCode(holder, { text, width: 1000, height: 1000, colorDark: "#061E48", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
  return holder.querySelector("canvas");
}
function rr(ctx, x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x+r, y); ctx.arcTo(x+w, y, x+w, y+h, r); ctx.arcTo(x+w, y+h, x, y+h, r); ctx.arcTo(x, y+h, x, y, r); ctx.arcTo(x, y, x+w, y, r); ctx.closePath(); }
function background(ctx, W, H){
  const g = ctx.createLinearGradient(0, 0, W*.6, H); g.addColorStop(0, "#061E48"); g.addColorStop(.7, "#04327F"); g.addColorStop(1, "#0B4FA3");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  let r = ctx.createRadialGradient(W*1.05, -H*.05, 0, W*1.05, -H*.05, W*.8); r.addColorStop(0, "rgba(179,221,11,.34)"); r.addColorStop(1, "rgba(179,221,11,0)");
  ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
  r = ctx.createRadialGradient(-W*.15, H*1.1, 0, -W*.15, H*1.1, W*.85); r.addColorStop(0, "rgba(29,102,201,.65)"); r.addColorStop(1, "rgba(29,102,201,0)");
  ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,255,255,.07)";
  for(let y = 22; y < H; y += 44) for(let x = 22; x < W; x += 44){ ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill(); }
  const b = ctx.createLinearGradient(0, 0, W, 0); b.addColorStop(0, "#B3DD0B"); b.addColorStop(.4, "#C8EC32"); b.addColorStop(1, "#1D66C9");
  ctx.fillStyle = b; ctx.fillRect(0, H - 16, W, 16);
}
function qrBlock(ctx, qr, icon, x, y, size, pad, radius, corners){
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 60; ctx.shadowOffsetY = 30;
  rr(ctx, x, y, size, size, radius); ctx.fillStyle = "#fff"; ctx.fill(); ctx.restore();
  ctx.imageSmoothingEnabled = false; ctx.drawImage(qr, x+pad, y+pad, size-2*pad, size-2*pad); ctx.imageSmoothingEnabled = true;
  const s = (size-2*pad) * .22, bx = x + size/2 - s/2 - s*.06, by = y + size/2 - s/2 - s*.06;
  rr(ctx, bx, by, s*1.12, s*1.12, s*.28); ctx.fillStyle = "#fff"; ctx.fill();
  ctx.drawImage(icon, x + size/2 - s/2, y + size/2 - s/2, s, s);
  if(corners){
    ctx.strokeStyle = "#B3DD0B"; ctx.lineWidth = 10; ctx.lineCap = "round"; const o = 22, L = 80, R = 46;
    [[x-o, y-o, 1, 1], [x+size+o, y-o, -1, 1], [x-o, y+size+o, 1, -1], [x+size+o, y+size+o, -1, -1]].forEach(([cx, cy, dx, dy]) => {
      ctx.beginPath(); ctx.moveTo(cx, cy + dy*L); ctx.lineTo(cx, cy + dy*R); ctx.quadraticCurveTo(cx, cy, cx + dx*R, cy); ctx.lineTo(cx + dx*L, cy); ctx.stroke(); });
  }
}
function pill(ctx, cx, y, n){
  const num = String(n).padStart(2, "0");
  ctx.font = "800 42px Cairo"; const wA = ctx.measureText("ترابيزة").width, wE = ctx.measureText("TABLE").width;
  ctx.font = "900 86px Cairo"; const wN = ctx.measureText(num).width;
  const w = wA + wE + wN + 2*26 + 92, h = 116, x = cx - w/2;
  rr(ctx, x, y, w, h, h/2); ctx.fillStyle = "#B3DD0B"; ctx.fill();
  ctx.fillStyle = "#253300"; ctx.textBaseline = "middle"; ctx.textAlign = "left";
  let px = x + 46; ctx.font = "800 42px Cairo"; ctx.fillText("TABLE", px, y + h/2 + 3); px += wE + 26;
  ctx.font = "900 86px Cairo"; ctx.fillText(num, px, y + h/2 + 6); px += wN + 26;
  ctx.font = "800 42px Cairo"; ctx.direction = "rtl"; ctx.textAlign = "right"; ctx.fillText("ترابيزة", px + wA, y + h/2 + 3); ctx.direction = "ltr";
}

/* portrait card, 1200×1700 (A-series proportions) */
async function portrait(n, url){
  const [logo, icon] = await ready();
  const W = 1200, H = 1700, c = document.createElement("canvas"); c.width = W; c.height = H; const ctx = c.getContext("2d");
  background(ctx, W, H);
  const lh = 120, lw = logo.width * lh / logo.height; ctx.drawImage(logo, (W-lw)/2, 96, lw, lh);
  pill(ctx, W/2, 272, n);
  qrBlock(ctx, qrCanvas(url), icon, (W-720)/2, 446, 720, 58, 56, true);
  ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.direction = "rtl";
  ctx.font = "900 64px Cairo"; const a = "امسح الكود ", b = "واطلب من ترابيزتك";
  const wa = ctx.measureText(a).width, wb = ctx.measureText(b).width, sx = W/2 + (wa + wb)/2;
  ctx.textAlign = "right"; ctx.fillStyle = "#fff"; ctx.fillText(a, sx, 1330); ctx.fillStyle = "#C8EC32"; ctx.fillText(b, sx - wa, 1330);
  ctx.direction = "ltr"; ctx.textAlign = "center"; ctx.fillStyle = "#CFDBF3"; ctx.font = "700 40px Cairo"; ctx.fillText("Scan to see the menu & order", W/2, 1400);
  ctx.fillStyle = "#9FB3DA"; ctx.font = "700 28px Cairo"; ctx.fillText("MILEX  ·  RESTAURANT", W/2, 1630);
  return c;
}
/* square sticker, 1000×1000 */
async function square(n, url){
  const [logo, icon] = await ready();
  const W = 1000, H = 1000, c = document.createElement("canvas"); c.width = W; c.height = H; const ctx = c.getContext("2d");
  background(ctx, W, H);
  const lh = 70, lw = logo.width * lh / logo.height; ctx.drawImage(logo, 60, 56, lw, lh);
  ctx.fillStyle = "#B3DD0B"; rr(ctx, W - 60 - 230, 48, 230, 86, 43); ctx.fill();
  ctx.fillStyle = "#253300"; ctx.font = "900 54px Cairo"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(n).padStart(2,"0"), W - 60 - 115, 93);
  qrBlock(ctx, qrCanvas(url), icon, 190, 190, 620, 44, 44, false);
  ctx.direction = "rtl"; ctx.fillStyle = "#fff"; ctx.font = "800 44px Cairo"; ctx.textBaseline = "alphabetic"; ctx.fillText(`ترابيزة ${n} · امسح واطلب`, W/2, 905);
  ctx.direction = "ltr";
  return c;
}
window.MilexCards = {
  tableUrl: n => `${window.MILEX_CONFIG.SITE_URL}?table=${n}`,
  portrait: (n) => portrait(n, window.MilexCards.tableUrl(n)),
  square: (n) => square(n, window.MilexCards.tableUrl(n)),
  download: async (n, kind = "portrait") => {
    const c = await window.MilexCards[kind](n);
    const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = `milex-table-${String(n).padStart(2,"0")}${kind==="square"?"-sticker":""}.png`; a.click();
  }
};
})();
