function applyStamp(node, s) {
  const h = Math.round(s.w * stampRatio(s.kind));
  node.style.left = s.x + 'px'; node.style.top = s.y + 'px'; node.style.width = s.w + 'px'; node.style.height = h + 'px';
  node.style.transform = `rotate(${s.rot}deg)`; node.style.opacity = s.op ?? 1;
  const sig = node.querySelector('.sig'); if (sig) sig.style.fontSize = Math.round(s.w * 0.27) + 'px';
}
function clampPos(s) {
  const h = s.w * stampRatio(s.kind);
  s.x = Math.round(clamp(s.x, -s.w * 0.25, PAGE_W - s.w * 0.75));
  s.y = Math.round(clamp(s.y, -h * 0.25, PAGE_H - h * 0.75));
}
const normAng = a => { a = ((a + 180) % 360 + 360) % 360 - 180; return Math.round(a); };
function bindPaper() {
  const paper = $('#consPaper .paper'); if (!paper) return;
  paper.addEventListener('pointerdown', e => {
    const node = e.target.closest('.stamp');
    if (!node) { if (selStamp) { selStamp = null; refreshSel(); } return; }
    e.preventDefault();
    const s = D().stamps.find(x => x.id === node.dataset.sid); if (!s) return;
    const h = e.target.dataset.h;
    if (h === 'del') { removeStamp(s.id); return; }
    if (selStamp !== s.id) { selStamp = s.id; refreshSel(); }
    const r = node.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const st = { px: e.clientX, py: e.clientY, x: s.x, y: s.y, w: s.w, rot: s.rot, ang: Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI, dist: Math.max(8, Math.hypot(e.clientX - cx, e.clientY - cy)) };
    const ratio = stampRatio(s.kind);
    try { node.setPointerCapture(e.pointerId); } catch (_) { }
    let moved = false;
    const move = ev => {
      moved = true;
      if (h === 'rot') { let a = st.rot + (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI - st.ang); if (ev.shiftKey) a = Math.round(a / 15) * 15; s.rot = normAng(a); }
      else if (h === 'res') { const w = clamp(Math.round(st.w * Math.hypot(ev.clientX - cx, ev.clientY - cy) / st.dist), 50, 400); s.x = Math.round(st.x + (st.w - w) / 2); s.y = Math.round(st.y + (st.w - w) * ratio / 2); s.w = w; clampPos(s); }
      else { s.x = st.x + (ev.clientX - st.px) / consScale; s.y = st.y + (ev.clientY - st.py) / consScale; clampPos(s); }
      applyStamp(node, s);
    };
    const up = () => {
      node.removeEventListener('pointermove', move); node.removeEventListener('pointerup', up); node.removeEventListener('pointercancel', up);
      if (moved) { save(); const p = $('#selPanel'); if (p) { p.innerHTML = selPanel(s); bindSel(); } }
    };
    node.addEventListener('pointermove', move); node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
  });
}
function addStamp(kind) {
  const d = D(); const st = STAMPS[kind];
  const w = st.type === 'seal' ? 150 : st.type === 'rect' ? 210 : 168;
  const n = d.stamps.length;
  const s = { id: uid(), kind, w, rot: st.type === 'sign' ? -4 : Math.round(Math.random() * 16 - 8), op: st.type === 'sign' ? 1 : 0.9, seed: 1 + Math.floor(Math.random() * 90), x: 0, y: 0 };
  if (st.type === 'rect') { s.x = PAGE_W - w - 90 - (n % 3) * 14; s.y = 150 + (n % 3) * 14; }
  else { s.x = PAGE_W / 2 - w / 2 + ((n % 4) - 1.5) * 26; s.y = 850 + ((n % 3) - 1) * 14; }
  clampPos(s);
  d.stamps.push(s); selStamp = s.id; save();
  if (consTab !== 'paper') { consTab = 'paper'; rerender(); return; }
  refreshPaper(); refreshSel();
}
function removeStamp(id) { const d = D(); d.stamps = d.stamps.filter(s => s.id !== id); if (selStamp === id) selStamp = null; save(); refreshPaper(); refreshSel(); }
function loadDraft(d) { S.draft = d; selStamp = null; save(); refreshForm(); renderStage(); }

/* ---------- малювання підпису ---------- */
function drawSigModal() {
  modal(`<div class="modal-h"><h2>Намалюйте підпис</h2><button class="icon-btn" data-act="close">${ic('x')}</button></div>
  <div class="modal-b col"><canvas id="sigPad" width="1000" height="400" style="width:100%;aspect-ratio:5/2;background:#fff;border-radius:12px;border:1px solid var(--line);touch-action:none;cursor:crosshair"></canvas>
  <div class="row" style="justify-content:space-between"><span class="muted" style="font-size:12.5px">Мишкою, пальцем або стилусом. Можна також завантажити PNG.</span><label class="btn sm ghost" style="cursor:pointer">Завантажити файл<input type="file" accept="image/*" id="sigFile" hidden></label></div></div>
  <div class="modal-f"><button class="btn ghost" id="sigClear">Очистити</button><button class="btn primary" id="sigOk">Застосувати</button></div>`);
  const cv = $('#sigPad'), cx = cv.getContext('2d');
  cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.strokeStyle = '#1a3594';
  let drawing = false, last = null, empty = true;
  const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height, p: e.pressure || 0.5 }; };
  cv.onpointerdown = e => { drawing = true; last = pt(e); cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!drawing) return; const p = pt(e); cx.lineWidth = 4 + p.p * 5; cx.beginPath(); cx.moveTo(last.x, last.y); const mx = (last.x + p.x) / 2, my = (last.y + p.y) / 2; cx.quadraticCurveTo(last.x, last.y, mx, my); cx.lineTo(p.x, p.y); cx.stroke(); last = p; empty = false; };
  cv.onpointerup = cv.onpointercancel = () => { drawing = false; };
  $('#sigClear').onclick = () => { cx.clearRect(0, 0, cv.width, cv.height); empty = true; };
  const apply = src => { const s = D().stamps.find(x => x.id === selStamp && x.kind === 'sign') || (() => { addStamp('sign'); return D().stamps.find(x => x.id === selStamp); })(); s.src = src; save(); closeModal(); refreshPaper(); refreshSel(); };
  $('#sigOk').onclick = () => { if (empty) { toast('<b>Спершу намалюйте підпис</b>', 'bad'); return; } apply(trimCanvas(cv)); };
  $('#sigFile').onchange = e => { const f = e.target.files[0]; if (!f) return; if (f.size > 1.5e6) { toast('<b>Файл завеликий (до 1,5 МБ)</b>', 'bad'); return; } const r = new FileReader(); r.onload = () => apply(r.result); r.readAsDataURL(f); };
}
function trimCanvas(cv) {
  const { width: w, height: h } = cv; const data = cv.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const padd = 14; x0 = Math.max(0, x0 - padd); y0 = Math.max(0, y0 - padd); x1 = Math.min(w, x1 + padd); y1 = Math.min(h, y1 + padd);
  // зберігаємо пропорцію 1 : 0.42, щоб підпис не розтягувався
  let bw = x1 - x0, bh = y1 - y0; const want = 0.42;
  if (bh / bw > want) { const nw = bh / want; x0 -= (nw - bw) / 2; bw = nw; } else { const nh = bw * want; y0 -= (nh - bh) / 2; bh = nh; }
  const out = document.createElement('canvas'); out.width = Math.round(bw); out.height = Math.round(bh);
  out.getContext('2d').drawImage(cv, x0, y0, bw, bh, 0, 0, out.width, out.height);
  return out.toDataURL('image/png');
}

/* ---------- експорт ---------- */
async function exportPNG(src, fmt = 'png') {
  const sc = src === 'view' ? $('#vwPaper') : $('#consPaper');
  if (!sc) { toast('<b>Відкрийте вкладку «Аркуш A4»</b>', 'bad'); return; }
  const d = src === 'view' ? null : D();
  const num = (d || {}).number || (($('.modal-h h2') || {}).textContent || 'document').split('№ ').pop();
  if (typeof html2canvas !== 'function') { toast('<b>Модуль експорту недоступний</b>', 'bad'); return; }
  toast(fmt === 'pdf' ? '<b>Готуємо PDF…</b><small>A4, висока якість</small>' : '<b>Готуємо PNG…</b><small>2× роздільність, 1588×2246</small>', 'ok');
  try {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const canvas = await html2canvas(sc.querySelector('.paper'), {
      scale: 2, backgroundColor: '#ffffff', logging: false, useCORS: true,
      onclone: doc => {
        doc.querySelectorAll('.paper-scale').forEach(x => { x.style.transform = 'none'; });
        doc.querySelectorAll('.paper').forEach(p => { p.style.boxShadow = 'none'; });
        doc.querySelectorAll('.stamp i').forEach(x => x.remove());
        doc.querySelectorAll('.stamp.sel').forEach(x => x.classList.remove('sel'));
        doc.querySelectorAll('.stamp').forEach(x => { x.style.mixBlendMode = 'normal'; });
        doc.querySelectorAll('.v-empty').forEach(x => { x.className = 'v-blank'; x.textContent = '__________'; });
      },
    });
    const fname = String(num).replace(/[^\wА-Яа-яІіЇїЄєҐґ-]+/g, '_');
    if (fmt === 'pdf') saveBlob(`${fname}.pdf`, canvasToPDF(canvas));
    else canvas.toBlob(b => saveBlob(`${fname}.png`, b), 'image/png');
  } catch (err) { console.error(err); toast('<b>Не вдалося створити PNG</b><small>Скористайтеся «Друк / PDF»</small>', 'bad'); }
}
function printPaper(src) {
  const sc = src === 'view' ? $('#vwPaper') : $('#consPaper');
  if (!sc) { toast('<b>Відкрийте вкладку «Аркуш A4»</b>', 'bad'); return; }
  let host = $('#printHost'); if (!host) { host = document.createElement('div'); host.id = 'printHost'; document.body.appendChild(host); }
  host.innerHTML = sc.innerHTML;
  host.querySelectorAll('.stamp i').forEach(x => x.remove());
  host.querySelectorAll('.stamp.sel').forEach(x => x.classList.remove('sel'));
  host.querySelectorAll('.v-empty').forEach(x => { x.className = 'v-blank'; x.textContent = '__________'; });
  setTimeout(() => { window.print(); }, 60);
}

/* PDF з одним аркушем A4 (JPEG усередині) — без сторонніх бібліотек */
function canvasToPDF(canvas) {
  const jpg = canvas.toDataURL('image/jpeg', 0.92);
  const bin = atob(jpg.split(',')[1]); const img = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) img[i] = bin.charCodeAt(i);
  const W = 595.28, H = 841.89, enc = new TextEncoder(), parts = [], offs = [];
  let len = 0;
  const push = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const obj = (n, body) => { offs[n] = len; push(`${n} 0 obj\n`); body(); push('\nendobj\n'); };
  push('%PDF-1.4\n');
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
  obj(3, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
  obj(4, () => { push(`<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>\nstream\n`); push(img); push('\nendstream'); });
  const content = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
  obj(5, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
  const xref = len;
  push(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map(n => String(offs[n]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}
