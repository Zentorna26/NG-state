/* ---------- печатки (SVG → data URL, тому однаково виглядають у PNG і друці) ---------- */
const STAMPS = {
  seal_dvv: { n: 'Печатка ДВВ', type: 'seal', ring: 'ДЕРЖАВНА ВИКОНАВЧА ВЛАДА ★ ШТАТ NG ★ ', big: 'ДВВ', lines: ['КАБІНЕТ', 'МІНІСТРІВ'], code: 'ІК 0001', color: '#1f3fa3' },
  seal_mj: { n: 'Печатка Мін’юсту', type: 'seal', ring: 'МІНІСТЕРСТВО ЮСТИЦІЇ ★ ШТАТ NG ★ ДВВ ★ ', big: 'МЮ', lines: ['ДЛЯ', 'ДОКУМЕНТІВ'], code: 'ІК 0027', color: '#1f3fa3' },
  seal_dka: { n: 'Печатка ДКА', type: 'seal', ring: 'ДЕРЖАВНА КОЛЕГІЯ АДВОКАТІВ ★ ШТАТ NG ★ ', big: 'ДКА', lines: ['ДВВ', 'ШТАТУ NG'], code: 'ІК 0112', color: '#1f3fa3' },
  seal_pm: { n: 'Гербова печатка', type: 'seal', ring: 'ПРЕМ’ЄР-МІНІСТР ШТАТУ NG ★ ДВВ ★ ', big: '', lines: [], code: 'ГЕРБОВА', color: '#1f3fa3', emblem: true },
  seal_p_mj: { n: 'Особова: Міністр юстиції', type: 'pseal', top: 'МІНІСТР ЮСТИЦІЇ', bottom: 'ШТАТУ NG', color: '#1e3a78' },
  seal_p_pm: { n: 'Особова: Прем’єр-міністр', type: 'pseal', top: 'ПРЕМ’ЄР-МІНІСТР', bottom: 'ШТАТУ NG', color: '#1e3a78' },
  seal_p_dka: { n: 'Особова: Голова Колегії', type: 'pseal', top: 'ГОЛОВА КОЛЕГІЇ', bottom: 'АДВОКАТІВ NG', color: '#1e3a78' },
  seal_p_dkadep: { n: 'Особова: Заст. Голови Колегії', type: 'pseal', top: 'ЗАСТУПНИК ГОЛОВИ', bottom: 'КОЛЕГІЇ АДВОКАТІВ', color: '#1e3a78' },
  seal_p_vpm: { n: 'Особова: Віцепрем’єр', type: 'pseal', top: 'ВІЦЕПРЕМ’ЄР-МІНІСТР', bottom: 'ШТАТУ NG', color: '#1e3a78' },
  seal_p_office: { n: 'Особова: Апарат Уряду', type: 'pseal', top: 'КЕРІВНИК АПАРАТУ', bottom: 'УРЯДУ NG', color: '#1e3a78' },
  seal_p_gp: { n: 'Особова: Генпрокурор', type: 'pseal', top: 'ГЕНЕРАЛЬНИЙ ПРОКУРОР', bottom: 'ШТАТУ NG', color: '#1e3a78' },
  seal_p_pros: { n: 'Особова: Прокурор', type: 'pseal', top: 'ПРОКУРАТУРА', bottom: 'ШТАТУ NG', color: '#1e3a78' },
  seal_p_court: { n: 'Особова: Апеляційний суд', type: 'pseal', top: 'АПЕЛЯЦІЙНИЙ СУД', bottom: 'ШТАТУ NG', color: '#1e3a78' },
  seal_gp: { n: 'Печатка Офісу ГП', type: 'seal', ring: 'ОФІС ГЕНЕРАЛЬНОГО ПРОКУРОРА ★ ШТАТ NG ★ ', big: 'ОГП', lines: ['ПРОКУРАТУРА', 'ШТАТУ NG'], code: 'ІК 0301', color: '#1f3fa3' },
  seal_court: { n: 'Печатка суду', type: 'seal', ring: 'АПЕЛЯЦІЙНИЙ СУД ШТАТУ NG ★ СУДОВА ВЛАДА ★ ', big: 'АС', lines: ['ДЛЯ', 'ДОКУМЕНТІВ'], code: 'ІК 0401', color: '#1f3fa3' },
  st_ok: { n: '«ЗАТВЕРДЖЕНО»', type: 'rect', l1: 'ЗАТВЕРДЖЕНО', l2: 'Міністерство юстиції штату NG', date: true, color: '#1f3fa3' },
  st_copy: { n: '«КОПІЯ ВІРНА»', type: 'rect', l1: 'КОПІЯ ВІРНА', l2: 'Апарат Уряду · ДВВ', date: true, color: '#1f3fa3' },
  st_in: { n: 'Вхідний штамп', type: 'rect', l1: 'ОТРИМАНО', l2: 'вх. № ______', date: true, color: '#5a2a8f' },
  st_susp: { n: '«ПРИЗУПИНЕНО»', type: 'rect', l1: 'ПРИЗУПИНЕНО', l2: 'ст. 10.1 Закону про адвокатуру', color: '#b3261e' },
  st_annul: { n: '«АНУЛЬОВАНО»', type: 'rect', l1: 'АНУЛЬОВАНО', l2: 'ст. 10.2 Закону про адвокатуру', color: '#b3261e' },
  sign: { n: 'Підпис', type: 'sign' },
};
const stampRatio = k => STAMPS[k].type === 'seal' || STAMPS[k].type === 'pseal' ? 1 : STAMPS[k].type === 'rect' ? 0.46 : 0.42;
const svgCache = new Map();
function inkFilter(id, seed, strength = 1) {
  return `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="2" seed="${seed}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${-2.6 * strength} ${2.05 + (1 - strength)}" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>`;
}
function stampSrc(kind, seed, dateStr) {
  const key = kind + '|' + seed + '|' + (dateStr || '');
  if (svgCache.has(key)) return svgCache.get(key);
  const st = STAMPS[kind]; const c = st.color; let svg;
  const F = 'Arial, Helvetica, sans-serif';
  if (st.type === 'pseal') {
    const emb = `<g transform="translate(66 50) scale(.68)"><path d="M50 4 L92 17 V52 C92 79 72 96 50 105 C28 96 8 79 8 52 V17 Z" fill="${c}"/><path d="M50 13 L84 23.5 V52 C84 73 68 87 50 95 C32 87 16 73 16 52 V23.5 Z" fill="#fff"/><path d="M50 25 l3.3 6.7 7.4 1.1 -5.35 5.2 1.26 7.36 -6.6-3.47 -6.6 3.47 1.26-7.36 -5.35-5.2 7.4-1.1z" fill="${c}"/><text x="50" y="76" text-anchor="middle" font-family="${F}" font-weight="900" font-size="27" fill="${c}">NG</text></g>`;
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400"><defs>
      <path id="t" d="M 31,100 A 69,69 0 0,1 169,100"/><path id="b" d="M 19,100 A 81,81 0 0,0 181,100"/>${inkFilter('f', seed, 0.35)}</defs>
      <g filter="url(#f)">
        <circle cx="100" cy="100" r="96" fill="none" stroke="${c}" stroke-width="4"/>
        <circle cx="100" cy="100" r="62" fill="none" stroke="${c}" stroke-width="2"/>
        <text font-family="${F}" font-weight="800" font-size="${Math.max(11, Math.min(17, Math.floor(205 / st.top.length)))}" fill="${c}" letter-spacing=".6"><textPath href="#t" startOffset="50%" text-anchor="middle">${st.top}</textPath></text>
        <text font-family="${F}" font-weight="800" font-size="${Math.max(11, Math.min(17, Math.floor(205 / st.bottom.length)))}" fill="${c}" letter-spacing="1.5"><textPath href="#b" startOffset="50%" text-anchor="middle">${st.bottom}</textPath></text>
        <circle cx="31" cy="104" r="3" fill="${c}"/><circle cx="169" cy="104" r="3" fill="${c}"/>
        ${emb}
      </g></svg>`;
  } else if (st.type === 'seal') {
    const R = 74, circ = 2 * Math.PI * R;
    const center = st.emblem
      ? `<g transform="translate(70 62) scale(.6)"><path d="M50 4 L92 17 V52 C92 79 72 96 50 105 C28 96 8 79 8 52 V17 Z" fill="none" stroke="${c}" stroke-width="5"/><path d="M50 25 l3.3 6.7 7.4 1.1 -5.35 5.2 1.26 7.36 -6.6-3.47 -6.6 3.47 1.26-7.36 -5.35-5.2 7.4-1.1z" fill="${c}"/><text x="50" y="80" text-anchor="middle" font-family="${F}" font-weight="900" font-size="30" fill="${c}">NG</text></g>`
      : `<text x="100" y="${st.lines.length ? 98 : 110}" text-anchor="middle" font-family="${F}" font-weight="900" font-size="30" fill="${c}" letter-spacing="1">${st.big}</text>
         ${st.lines.map((l, i) => `<text x="100" y="${116 + i * 12}" text-anchor="middle" font-family="${F}" font-weight="700" font-size="10" fill="${c}" letter-spacing=".8">${l}</text>`).join('')}`;
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400"><defs>
      <path id="r" d="M100,100 m-${R},0 a${R},${R} 0 1,1 ${2 * R},0 a${R},${R} 0 1,1 -${2 * R},0"/>${inkFilter('f', seed)}</defs>
      <g filter="url(#f)">
        <circle cx="100" cy="100" r="96" fill="none" stroke="${c}" stroke-width="3.4"/>
        <circle cx="100" cy="100" r="90.5" fill="none" stroke="${c}" stroke-width="1.2"/>
        <circle cx="100" cy="100" r="60" fill="none" stroke="${c}" stroke-width="1.8"/>
        <circle cx="100" cy="100" r="56" fill="none" stroke="${c}" stroke-width=".8" stroke-dasharray="2 2.2"/>
        <text font-family="${F}" font-weight="700" font-size="15.5" fill="${c}"><textPath href="#r" startOffset="0" textLength="${(circ - 4).toFixed(1)}" lengthAdjust="spacing">${st.ring}</textPath></text>
        ${center}
        <text x="100" y="${st.emblem ? 146 : 154}" text-anchor="middle" font-family="${F}" font-weight="700" font-size="8.5" fill="${c}" letter-spacing="1">${st.code}</text>
      </g></svg>`;
  } else {
    const d = dateStr ? fmtD(parseDay(dateStr)) : '';
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 138" width="600" height="276"><defs>${inkFilter('f', seed, 0.85)}</defs>
      <g filter="url(#f)">
        <rect x="4" y="4" width="292" height="130" rx="10" fill="none" stroke="${c}" stroke-width="5"/>
        <rect x="12" y="12" width="276" height="114" rx="5" fill="none" stroke="${c}" stroke-width="1.6"/>
        <text x="150" y="${st.date ? 58 : 70}" text-anchor="middle" font-family="${F}" font-weight="900" font-size="${st.l1.length > 10 ? 31 : 36}" fill="${c}" letter-spacing="2">${st.l1}</text>
        <text x="150" y="${st.date ? 84 : 100}" text-anchor="middle" font-family="${F}" font-weight="700" font-size="13" fill="${c}">${st.l2}</text>
        ${st.date ? `<text x="150" y="112" text-anchor="middle" font-family="${F}" font-weight="700" font-size="15" fill="${c}" letter-spacing="1.5">«${d.slice(0, 2)}» ${d.slice(3, 5)}.${d.slice(6)}</text>` : ''}
      </g></svg>`;
  }
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/\s{2,}/g, ' '));
  svgCache.set(key, url);
  return url;
}
const sigText = name => { const p = String(name || '').trim().split(/\s+/); return p.length > 1 ? `${p[0][0]}. ${p.slice(1).join(' ')}` : (p[0] || 'Підпис'); };

/* ---------- рендер аркуша ---------- */
const MONTHS_GEN = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
const dateWords = iso => { const [y, m, dd] = String(iso).split('-').map(Number); return y ? `${pad(dd)} ${MONTHS_GEN[m - 1]} ${y} року` : ''; };
const lcFirst = s => { s = String(s || ''); return /^[А-ЯІЇЄҐ](?![А-ЯІЇЄҐA-Z])/.test(s) ? s[0].toLowerCase() + s.slice(1) : s; };
let RV = { d: null, ed: false };
const VAR_RE = /\{\{([A-Za-z_][\w]*)\}\}/g;
const varVal = (d, k) => { const v = d && (d.vars || []).find(x => x.k === k); return v && String(v.v).trim() ? String(v.v) : ''; };
const fmtB = s => {
  const parts = [];
  let h = esc(s).replace(VAR_RE, (m, k) => { const v = varVal(RV.d, k); parts.push(v ? `<span class="v-fill">${esc(v)}</span>` : RV.ed ? `<span class="v-empty">${k}</span>` : '<span class="v-blank">__________</span>'); return '\u0001' + (parts.length - 1) + '\u0002'; });
  h = h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/__(.+?)__/g, '<u>$1</u>');
  return h.replace(/\u0001(\d+)\u0002/g, (m, i) => parts[+i]);
};
const plainVars = (s, d) => String(s || '').replace(VAR_RE, (m, k) => varVal(d, k) || '__________');
function paperHTML(d, editable) {
  RV = { d, ed: !!editable };
  const T = DOC_TYPES[d.type];
  const embN = S.emblemImg ? `<img class="n-emb" src="${S.emblemImg}" alt="">` : `<div class="n-emb">${emblem({ fill: '#ffffff', accent: '#4b5563', stroke: '#6b7280' })}</div>`;
  const emb = S.emblemImg ? `<img class="o-emb" src="${S.emblemImg}" alt="" style="object-fit:contain">` : `<div class="o-emb">${emblem({ fill: '#1b2a4a', accent: '#c9973a', stroke: '#1b2a4a' })}</div>`;
  const signBlock = `<div class="o-sign"><div class="o-sign-pos">${esc(d.signerPos)}</div><div></div><div class="o-sign-name">${esc(d.signerName)}</div></div><div class="o-mp">М.П.</div>`;
  const foot = `<div class="o-foot"><span>State NG · ${esc(d.issuer)} · ${esc(d.number)}</span><span>Код перевірки: ${esc(d.code)}</span></div>`;
  let body;
  if (d.layout === 'cert') {
    const c = d.cert || {};
    const lic = d.type === 'ЛПА';
    const rows = lic
      ? [['Static ID власника', '#' + (c.staticId || '—')], ['Дата видачі', c.from ? fmtD(parseDay(c.from)) : '—'], ['Дійсна до (включно)', c.to ? fmtD(parseDay(c.to)) : '—'], ['Державний збір', c.fee || '—'], ['Правова підстава', c.basis || '—']]
      : [['Посада', c.rank || '—'], ['Static ID', '#' + (c.staticId || '—')], ['Дата видачі', c.from ? fmtD(parseDay(c.from)) : '—'], ['Строк дії', c.to ? 'до ' + fmtD(parseDay(c.to)) : 'на час проходження служби'], ['Правова підстава', c.basis || '—']];
    body = `<div class="c-frame"></div><div class="c-body">${emb}
      <div class="o-top">${esc(d.issuerTop)}</div><div class="o-org">${esc(d.issuer)}</div>
      <div class="c-title">${esc(d.docName)}</div>
      <div class="c-sub">${lic ? 'на заняття приватною адвокатською діяльністю' : 'державного адвоката Державної Колегії Адвокатів'}</div>
      <div class="c-no">№ ${esc(d.number)}</div>
      <p class="c-given">${lic ? 'Видана громадянину(-ці) штату NG' : 'Видане громадянину(-ці) штату NG'}</p>
      <div class="c-holder">${esc(c.holder || '')}</div><div class="c-line"></div>
      <table class="c-tbl"><tbody>${rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</tbody></table>
      <p class="c-note">${lic ? 'Ліцензія підлягає пред’явленню на вимогу посадових осіб. Практика без запису в реєстрі або з простроченою ліцензією тягне відповідальність (ст. 9.4).' : 'Свідоцтво підтверджує право представляти інтереси затриманих і обвинувачених від імені Державної Колегії Адвокатів.'}</p>
    </div>${signBlock}${foot}`;
  } else if ((d.style || 'ng') === 'ng') {
    const intro = d.type === 'ВИТ' ? fmtB(d.preamble)
      : d.type === 'ПКМ' ? `Кабінет Міністрів штату NG, ${fmtB(lcFirst(d.preamble))}`
      : `Я, ${esc(d.signerPos)} <b>${esc(d.signerName)}</b>, ${fmtB(lcFirst(d.preamble))}`;
    body = `<div class="o-flow n-flow">
      <div class="n-head">${embN}<div class="n-l1">ШТАТ NG</div><div class="n-l2">${esc(d.issuerTop)}</div><div class="n-l3">${esc(d.issuer)}</div></div>
      <div class="n-rule"></div>
      <div class="n-name">${esc(d.docName)}</div><div class="n-no">№ ${esc(d.number)}</div>
      <div class="n-date">${d.date ? dateWords(d.date) : ''}</div>
      <div class="n-meta"><span>КЛАСИФІКАЦІЯ: ${esc(d.classif || 'ОФІЦІЙНИЙ')} · ${esc(d.type)}</span><span>${esc(d.place)}</span></div>
      ${d.title ? `<div class="n-title">${fmtB(d.title)}</div>` : ''}
      ${d.preamble ? `<div class="n-p">${intro}</div>` : ''}
      ${d.table && d.table.length ? `<table class="o-tbl"><tbody>${d.table.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</tbody></table>` : ''}
      ${d.keyword ? `<div class="n-kw">${esc(d.keyword)}</div>` : ''}
      ${d.items.filter(x => x.trim()).length ? `<ol class="n-ol">${d.items.filter(x => x.trim()).map(i => `<li>${fmtB(i)}</li>`).join('')}</ol>` : ''}
      ${d.validity ? `<div class="n-p"><b>Термін дії:</b> ${fmtB(d.validity)}</div>` : ''}
      ${d.force ? `<div class="n-force">${fmtB(d.force)}</div>` : ''}
    </div>
    <div class="n-sign"><div>${esc(d.signerPos)}</div><b>${esc(d.signerName)}</b></div>
    <div class="n-sigline">особистий підпис</div>
    <div class="n-foot">Код перевірки: ${esc(d.code)}</div>`;
  } else {
    body = `<div class="o-flow">
      <div class="o-head">${emb}<div class="o-top">${esc(d.issuerTop)}</div><div class="o-org">${esc(d.issuer)}</div><div class="o-rule"></div><div class="o-name">${esc(d.docName)}</div>
      <div class="o-meta"><span>${d.date ? fmtD(parseDay(d.date)) : ''}</span><span>${esc(d.place)}</span><span>№ ${esc(d.number)}</span></div></div>
      ${d.title ? `<div class="o-title" ${d.type === 'ВИТ' ? 'style="text-align:center;max-width:none;margin-top:-8px"' : ''}>${fmtB(d.title)}</div>` : ''}
      ${d.preamble ? `<p>${fmtB(d.preamble)}</p>` : ''}
      ${d.table && d.table.length ? `<table class="o-tbl"><tbody>${d.table.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</tbody></table>` : ''}
      ${d.keyword ? `<p class="o-kw">${esc(d.keyword).toUpperCase()}</p>` : ''}
      ${d.items.filter(x => x.trim()).length ? `<ol>${d.items.filter(x => x.trim()).map(i => `<li>${fmtB(i)}</li>`).join('')}</ol>` : ''}
      ${d.validity ? `<p class="o-valid"><b>Термін дії:</b> ${fmtB(d.validity)}</p>` : ''}
      ${d.force ? `<p class="o-force">${fmtB(d.force)}</p>` : ''}
    </div>${signBlock}${foot}`;
  }
  return `<div class="paper ${d.layout} ${editable ? '' : 'paper-ro'}" style="--fs:${d.fs || 15}px">${body}<div class="stamps">${d.stamps.map(s => stampHTML(s, d, editable)).join('')}</div></div>`;
}
function stampHTML(s, d, editable) {
  const st = STAMPS[s.kind]; if (!st) return '';
  const h = Math.round(s.w * stampRatio(s.kind));
  let inner;
  if (st.type === 'sign') inner = s.src ? `<img src="${s.src}" alt="" draggable="false">` : `<span class="sig" style="font-size:${Math.round(s.w * 0.27)}px">${esc(s.text || sigText(d.signerName))}</span>`;
  else inner = `<img src="${stampSrc(s.kind, s.seed || 1, st.date ? d.date : '')}" alt="" draggable="false">`;
  return `<div class="stamp ${editable && selStamp === s.id ? 'sel' : ''}" data-sid="${s.id}" style="left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${h}px;transform:rotate(${s.rot}deg);opacity:${s.op ?? 1}">${inner}${editable ? '<i class="h-rot" data-h="rot" title="Повернути (Shift — крок 15°)"></i><i class="h-res" data-h="res" title="Розмір"></i><i class="h-del" data-h="del" title="Видалити">×</i>' : ''}</div>`;
}
function paperWrap(d, editable, id) { return `<div class="paper-fit"><div class="paper-scale" id="${id}">${paperHTML(d, editable)}</div></div>`; }
function fitPaper(host, zoom) {
  const fit = host.querySelector('.paper-fit'), sc = host.querySelector('.paper-scale'); if (!fit) return 1;
  const s = zoom || Math.min(1, (host.clientWidth || PAGE_W) / PAGE_W);
  sc.style.transform = `scale(${s})`; fit.style.width = PAGE_W * s + 'px'; fit.style.height = PAGE_H * s + 'px';
  return s;
}

