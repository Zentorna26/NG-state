/* =====================================================================
   State NG — логіка порталу (тестова версія, стиль NG)
   Дані живуть у localStorage браузера; вхід — тестовий, з вибором ролі.
   ===================================================================== */

const LAW = {
  adv: 'https://ng-gta5.com/laws/zakon-pro-advokaturu-ta-advokatsku-diialnist-shtatu-ng',
  dvv: 'https://ng-gta5.com/laws/zakon-pro-derzhavnu-vykonavchu-vladu-dvv-ta-kabinet-ministriv-sh',
  docs: 'https://ng-gta5.com/laws/zakon-pro-derzhavni-dokumenty-shtatu-ng',
  pros: 'https://ng-gta5.com/laws/zakon-pro-orhany-prokuratury-shtatu-ng',
  court: 'https://ng-gta5.com/laws/zakon-pro-sudoustrii-ta-zdiisnennia-pravosuddia-shtatu-ng',
};
const lawLink = (k, t) => `<a class="law" href="${LAW[k]}" target="_blank" rel="noopener">${esc(t)}</a>`;
const FORUM_URL = 'https://forum.ng-gta5.com';
/* Хостинг у рамці (claude.ai): друк і прямі завантаження заборонені — файли зберігаємо через capability «downloads» */
const IN_FRAME = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
let DL = null;
try { if (window.claude && typeof window.claude.use === 'function') window.claude.use('downloads').then(x => { DL = x; }).catch(() => { }); } catch (e) { }
async function saveBlob(name, blob) {
  if (DL) {
    try { await DL.save({ filename: name, data: blob }); toast(`<b>Збережено: ${esc(name)}</b>`, 'ok'); }
    catch (e) { if (!e || e.code !== 'declined') toast(`<b>Не вдалося зберегти файл</b><small>${esc((e && (e.message || e.code)) || '')}</small>`, 'bad'); }
    return;
  }
  if (IN_FRAME && window.claude) { toast('<b>Збереження файлів у цьому перегляді недоступне</b>', 'bad'); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const RANKS = ['Голова Колегії', 'Заступник Голови', 'Старший адвокат', 'Адвокат'];
const SUSP_REASONS = ['Прострочена медична картка', 'Прострочена місячна ліцензія', 'Дисциплінарне призупинення', 'Обмеження, накладене судом'];
const ADV_LAW = 'Закону штату NG «Про адвокатуру та адвокатську діяльність»';

/* ------------------------- профілі (тестовий вхід) ------------------------- */
const TOP_DVV = 'ДЕРЖАВНА ВИКОНАВЧА ВЛАДА ШТАТУ NG';
const PROFILES = {
  pm: { name: 'Arthur Klein', pos: 'Прем’єр-міністр штату NG', short: 'Прем’єр-міністр', top: TOP_DVV, org: 'ПРЕМ’ЄР-МІНІСТР ШТАТУ NG', seal: 'seal_p_pm', sid: '10001', docs: ['УКЗ', 'ПКМ', 'РОЗ'], reg: 'view', journal: true, ping: ['@ДВВ'] },
  vpm: { name: 'Marta Sydorenko', pos: 'Віцепрем’єр-міністр штату NG', short: 'Віцепрем’єр-міністр', top: TOP_DVV, org: 'КАБІНЕТ МІНІСТРІВ ШТАТУ NG', seal: 'seal_p_vpm', sid: '10002', docs: ['ПКМ', 'РОЗ'], reg: 'view', journal: true, ping: ['@ДВВ'] },
  office: { name: 'Denys Holub', pos: 'Керівник Апарату Уряду', short: 'Керівник Апарату Уряду', top: TOP_DVV, org: 'АПАРАТ УРЯДУ ШТАТУ NG', seal: 'seal_p_office', sid: '10003', docs: ['РОЗ'], reg: 'view', journal: true, ping: ['@ДВВ'] },
  minister: { name: 'Julia Carter', pos: 'Міністр юстиції штату NG', short: 'Міністр юстиції', top: TOP_DVV, org: 'МІНІСТЕРСТВО ЮСТИЦІЇ ШТАТУ NG', seal: 'seal_p_mj', sid: '10004', docs: ['НАК', 'ВИТ', 'ЛПА'], reg: 'full', journal: true, ping: ['@Колегія Адвокатів'] },
  dka_head: { name: 'Daria Moroz', pos: 'Голова Колегії Адвокатів', short: 'Голова Колегії Адвокатів', top: TOP_DVV, org: 'КОЛЕГІЯ АДВОКАТІВ ШТАТУ NG', seal: 'seal_p_dka', sid: '10427', docs: ['РОЗ', 'СВД'], reg: 'state', journal: true, ping: ['@Колегія Адвокатів'] },
  dka_dep: { name: 'Viktor Hale', pos: 'Заступник Голови Колегії Адвокатів', short: 'Заступник Голови Колегії', top: TOP_DVV, org: 'КОЛЕГІЯ АДВОКАТІВ ШТАТУ NG', seal: 'seal_p_dkadep', sid: '11893', docs: ['РОЗ'], reg: 'state', journal: false, ping: ['@Колегія Адвокатів'] },
  advocate: { name: 'Kira Vance', pos: 'Адвокат Колегії Адвокатів', short: 'Адвокат (державний)', sid: '14775', docs: [], reg: 'self' },
  private: { name: 'Andrii Lysenko', pos: 'Приватний адвокат', short: 'Приватний адвокат', sid: '09931', docs: [], reg: 'self' },
  gp: { name: 'Mark Holloway', pos: 'Генеральний прокурор штату NG', short: 'Генеральний прокурор', top: 'ПРОКУРАТУРА ШТАТУ NG', org: 'ОФІС ГЕНЕРАЛЬНОГО ПРОКУРОРА', seal: 'seal_p_gp', sid: '10501', docs: ['ПОСТ', 'ПРП', 'ЗАП'], reg: 'view', journal: true, ping: ['@Прокуратура'] },
  prosecutor: { name: 'Olena Vasylenko', pos: 'Прокурор штату NG', short: 'Прокурор', top: 'ПРОКУРАТУРА ШТАТУ NG', org: 'ОФІС ГЕНЕРАЛЬНОГО ПРОКУРОРА', seal: 'seal_p_pros', sid: '12210', docs: ['ПОСТ', 'ЗАП'], reg: 'view', journal: false, ping: ['@Прокуратура'] },
  judge: { name: 'Roman Zelinsky', pos: 'Суддя Апеляційного суду штату NG', short: 'Суддя Апеляційного суду', top: 'СУДОВА ВЛАДА ШТАТУ NG', org: 'АПЕЛЯЦІЙНИЙ СУД ШТАТУ NG', seal: 'seal_p_court', sid: '10601', docs: ['УХВ'], reg: 'court', journal: false, ping: ['@Суд'] },
  police: { name: 'Ivan Petrenko', pos: 'Сержант Національної поліції', short: 'Офіцер НПУ', sid: '16020', docs: [], reg: 'view' },
  guest: { name: 'Гість', pos: 'Без авторизації', short: 'Гість', docs: [], reg: 'public' },
};
const GROUPS = [
  ['ДВВ · Кабінет Міністрів', ['pm', 'vpm', 'office', 'minister']],
  ['Колегія Адвокатів', ['dka_head', 'dka_dep', 'advocate', 'private']],
  ['Офіс Генерального прокурора', ['gp', 'prosecutor']],
  ['Судова влада', ['judge']],
  ['Інші', ['police', 'guest']],
];
const REG_LABEL = { public: 'перегляд без контактів', view: 'перегляд', self: 'перегляд + свій запис', state: 'державні адвокати', court: 'анулювання за рішенням суду', full: 'повне керування' };
const me = () => PROFILES[S.session] || PROFILES.guest;
const can = {
  manage: () => me().reg === 'full',
  state: () => me().reg === 'full' || me().reg === 'state',
  annul: () => me().reg === 'full' || me().reg === 'court',
  contacts: () => me().reg !== 'public',
  docs: () => me().docs.length > 0,
  journal: () => !!me().journal,
};
const actorName = () => me().name;
function accessTags(p) {
  const t = [`Реєстр: ${REG_LABEL[p.reg]}`];
  t.push(p.docs.length ? `Документи: ${p.docs.join(', ')}` : 'Документи: перегляд');
  if (p.journal) t.push('Журнал дій');
  return t;
}

/* ------------------------- типи документів ------------------------- */
const DOC_TYPES = {
  'НАК': { label: 'Наказ', layout: 'order', docName: 'НАКАЗ', keyword: 'наказую:', seal: 'seal_mj', acc: 'наказ', ft: 'Цей наказ', kind: 'наказ' },
  'РОЗ': { label: 'Розпорядження', layout: 'order', docName: 'РОЗПОРЯДЖЕННЯ', keyword: 'зобов’язую:', seal: 'seal_pm', acc: 'розпорядження', ft: 'Це розпорядження', kind: 'розпорядження' },
  'ПКМ': { label: 'Постанова КМ', layout: 'order', docName: 'ПОСТАНОВА', keyword: 'постановляє:', seal: 'seal_dvv', issuer: 'КАБІНЕТ МІНІСТРІВ ШТАТУ NG', pseal: 'seal_dvv', acc: 'постанову', ft: 'Ця постанова', kind: 'постанова' },
  'УКЗ': { label: 'Указ', layout: 'order', docName: 'УКАЗ', keyword: 'постановляю:', seal: 'seal_pm', acc: 'указ', ft: 'Цей указ', kind: 'указ' },
  'ВИТ': { label: 'Витяг з реєстру', layout: 'order', docName: 'ВИТЯГ', keyword: '', seal: 'seal_mj', acc: 'витяг', ft: 'Цей витяг', kind: 'витяг' },
  'ЛПА': { label: 'Ліцензія адвоката', layout: 'cert', docName: 'ЛІЦЕНЗІЯ', seal: 'seal_mj', acc: 'ліцензію', ft: 'Ця ліцензія', kind: 'ліцензія' },
  'СВД': { label: 'Свідоцтво адвоката', layout: 'cert', docName: 'СВІДОЦТВО', seal: 'seal_dka', acc: 'свідоцтво', ft: 'Це свідоцтво', kind: 'свідоцтво' },
  'ПОСТ': { label: 'Постанова прокурора', layout: 'order', docName: 'ПОСТАНОВА', keyword: 'постановляю:', seal: 'seal_gp', acc: 'постанову', ft: 'Ця постанова', kind: 'постанова' },
  'ПРП': { label: 'Прокурорський припис', layout: 'order', docName: 'ПРИПИС', keyword: 'вимагаю:', seal: 'seal_gp', acc: 'припис', ft: 'Цей припис', kind: 'припис' },
  'ЗАП': { label: 'Запит прокурора', layout: 'order', docName: 'ОФІЦІЙНИЙ ЗАПИТ', keyword: 'прошу:', seal: 'seal_gp', acc: 'запит', ft: 'Цей запит', kind: 'запит' },
  'УХВ': { label: 'Ухвала суду', layout: 'order', docName: 'УХВАЛА', keyword: 'ухвалив:', seal: 'seal_court', acc: 'ухвалу', ft: 'Ця ухвала', kind: 'ухвала' },
};
const VAR_LABELS = {
  holder: 'ПІБ особи', static_id: 'Static ID', cert_no: '№ ліцензії / свідоцтва', until: 'Діє до (дата)', days: 'Строк, діб', reason: 'Підстава / причина', rank: 'Посада',
  addressee_name: 'ПІБ співробітника (щодо кого)', addressee_unit: 'Підрозділ (НПУ, НГУ, СБУ…)', addressee_badge: '№ службового жетона', basis: 'Справа / провадження', time_from: 'З (час або дата)', time_to: 'По (час або дата)',
  event_date: 'Дата події', deadline: 'Строк виконання, годин', channel: 'Куди надати відповідь', amount: 'Сума', exam_date: 'Дата іспиту', address: 'Адреса об’єкта', violation: 'Суть порушення', addressee_static: 'Static ID співробітника',
};
const LONG_VARS = new Set(['basis', 'violation', 'channel', 'reason', 'address', 'addressee_name', 'holder']);
const varLabel = k => VAR_LABELS[k] || k.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());
const LIBRARY = [
  ['Контроль', 'Контроль за виконанням цього документа залишаю за собою.'],
  ['Реєстр', 'Внести відповідні відомості до Реєстру адвокатів штату NG протягом 12 годин.'],
  ['Копія адресату', 'Копію документа направити {{addressee_name}} (static ID {{static_id}}).'],
  ['Звіт у строк', 'Зобов’язати {{addressee_name}} надати письмовий звіт протягом {{deadline}} годин з моменту публікації.'],
  ['Бодікамера', 'Витребувати у співробітника {{addressee_unit}} {{addressee_name}} з номером службового жетона {{addressee_badge}} запис із бодікамери за період з __{{time_from}}__ по __{{time_to}}__ __{{event_date}}__ року.'],
  ['Передача запису', 'Надати запис протягом {{deadline}} годин з моменту публікації цієї постанови через {{channel}}.'],
  ['Оскарження', 'Документ може бути оскаржено до Суду першої інстанції протягом 48 годин з моменту публікації.'],
  ['Відповідальність', 'Невиконання вимог цього документа тягне відповідальність згідно з чинним законодавством штату NG.'],
  ['Втрата чинності', 'Визнати таким, що втратив чинність, {{basis}}.'],
  ['Фінансування', 'Виділити з Державної казни штату NG кошти у розмірі **{{amount}}** для {{addressee_unit}}.'],
  ['Набрання чинності', 'Цей документ набирає чинності з моменту підписання та офіційного оприлюднення.'],
];

/* ------------------------- стрічка з форуму NG ------------------------- */
// Знімок останніх документів з офіційних тем ДВВ на форумі (12.12.2026).
// У робочій версії — автоматичне оновлення парсером форуму / API.
const FORUM = {
  updated: '2026-12-12T19:45:00',
  threads: { 822: 'Укази та розпорядження', 1107: 'Судові рішення, постанови, ухвали та ордери', 1108: 'Офіційні накази Мінфіну', 5469: 'Прокурорський припис', 5477: 'Реєстр розпоряджень Колегії Адвокатів' },
  items: [
    [1108, 15122, 'Мінфін', 'Наказ', 'Oleg Kingsman', '2026-12-12T18:38', 'atpxy8d848904cc57734ca0c4', 117],
    [1107, 15117, 'Апеляційний суд', 'Судове рішення', 'Vito Andolini', '2026-12-12T18:26', 'atpxxod40694dd00fd929345a', 38],
    [1108, 15113, 'Мінфін', 'Наказ', 'Oleg Kingsman', '2026-12-12T18:15', 'atpxx5z219a2a00f692f9cdec', 116],
    [1107, 15060, 'Апеляційний суд', 'Судове рішення', 'Vito Andolini', '2026-12-12T15:08', 'atpxohgfb625c705e42696076', 37],
    [5469, 14992, 'Офіс Генпрокурора', 'Прокурорський припис', 'Vladyslav Cameron', '2026-12-12T01:31', 'atpwmog39f954df3bc560f401', 3],
    [5477, 14792, 'Колегія Адвокатів', 'Розпорядження', 'Alexander Volkov', '2026-12-11T01:10', 'atpur24120cf0f94c7923c0fb', 15],
    [5477, 14791, 'Колегія Адвокатів', 'Розпорядження', 'Alexander Volkov', '2026-12-11T01:10', 'atpur15e6f81e43e556e58217', 14],
    [822, 14781, 'Кабінет Прем’єр-міністра', 'Указ / розпорядження', 'Jones', '2026-12-11T00:18', 'atpuom8ce98c11ec65dadb675', 67],
    [822, 14777, 'Кабінет Прем’єр-міністра', 'Указ / розпорядження', 'Jones', '2026-12-11T00:09', 'atpuo84b50fc662bc10d011fa', 66],
    [5469, 13938, 'Офіс Генпрокурора', 'Прокурорський припис', 'Slavix Swarovski', '2026-12-07T12:00', 'atpolk4e3a157e29d7a7737ab', 2],
  ].map(([t, post, src, kind, author, date, img, num]) => ({ t, post, src, kind, author, date: new Date(date).getTime(), img: `https://cdn.ng-gta5.com/forum/uploads/${img}.webp`, num, url: `${FORUM_URL}/threads/${t}#post-${post}` })),
};

/* ------------------------- сховище ------------------------- */
const KEY = 'state-ng-demo-v6';
let S;
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* приватний режим */ } }
function load() { try { const r = localStorage.getItem(KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } }

function seed() {
  const now = Date.now();
  const A = o => Object.assign({ id: uid(), status: 'active', cases: 0, phone: '', discord: '', note: '', suspendedUntil: null, annulReason: '', expires: null, rank: null }, o);
  const adv = [
    A({ name: 'Daria Moroz', staticId: '10427', type: 'state', rank: 'Голова Колегії', certNo: 'ДКА-001', issued: now - 41 * DAY, med: now + 12 * DAY, phone: '555-0142', discord: 'daria.moroz', cases: 64 }),
    A({ name: 'Viktor Hale', staticId: '11893', type: 'state', rank: 'Заступник Голови', certNo: 'ДКА-002', issued: now - 38 * DAY, med: now + 9 * DAY, phone: '555-0177', discord: 'vhale', cases: 51 }),
    A({ name: 'Sofia Bondar', staticId: '12550', type: 'state', rank: 'Старший адвокат', certNo: 'ДКА-004', issued: now - 27 * DAY, med: now + 15 * DAY, phone: '555-0310', discord: 'sofi.b', cases: 38 }),
    A({ name: 'Maksym Tkach', staticId: '13012', type: 'state', rank: 'Старший адвокат', certNo: 'ДКА-005', issued: now - 22 * DAY, med: now + 3 * DAY, phone: '555-0388', discord: 'tkach', cases: 29 }),
    A({ name: 'Kira Vance', staticId: '14775', type: 'state', rank: 'Адвокат', certNo: 'ДКА-007', issued: now - 12 * DAY, med: now + 20 * DAY, phone: '555-0451', discord: 'kira.v', cases: 14 }),
    A({ name: 'Taras Melnyk', staticId: '15240', type: 'state', rank: 'Адвокат', certNo: 'ДКА-008', issued: now - 9 * DAY, med: now - 1 * DAY, phone: '555-0502', discord: 'taras_m', cases: 9 }),
    A({ name: 'Oleh Rudenko', staticId: '15991', type: 'state', rank: 'Адвокат', certNo: 'ДКА-009', issued: now - 4 * DAY, med: now + 25 * DAY, phone: '555-0619', discord: 'rudenko', cases: 3 }),
    A({ name: 'Andrii Lysenko', staticId: '09931', type: 'private', certNo: 'ЛПА-0009', issued: now - 11 * DAY, expires: addMonth(now - 11 * DAY), med: now + 18 * DAY, phone: '555-0909', discord: 'lysenko.law', cases: 22 }),
    A({ name: 'Yana Shevchuk', staticId: '12208', type: 'private', certNo: 'ЛПА-0011', issued: now - 3 * DAY, expires: addMonth(now - 3 * DAY), med: now + 26 * DAY, phone: '555-1120', discord: 'yana.legal', cases: 7 }),
    A({ name: 'Lucas Grant', staticId: '08814', type: 'private', certNo: 'ЛПА-0006', issued: now - 36 * DAY, expires: addMonth(now - 36 * DAY), med: now + 5 * DAY, phone: '555-0606', discord: 'lgrant', cases: 31 }),
    A({ name: 'Roman Kravets', staticId: '13467', type: 'private', certNo: 'ЛПА-0010', issued: now - 8 * DAY, expires: addMonth(now - 8 * DAY), med: now + 14 * DAY, phone: '555-1010', discord: 'kravets', cases: 11, status: 'suspended', suspendedUntil: now + 3 * DAY, note: 'Дисциплінарне призупинення' }),
    A({ name: 'Eva Morrison', staticId: '07702', type: 'private', certNo: 'ЛПА-0003', issued: now - 50 * DAY, expires: addMonth(now - 50 * DAY), med: now - 10 * DAY, phone: '555-0303', discord: 'evam', cases: 18, status: 'annulled', annulReason: 'Рішення Апеляційного суду — справа № 2-114' }),
  ];
  S = { v: 6, session: null, advocates: adv, docs: [], log: [], dc: { registry: true, docs: true }, draft: null, emblemImg: null };
  const by = n => adv.find(a => a.name === n);
  const pub = (d, t, ping) => { d.status = 'published'; d.publishedAt = t; d.date = isoDay(t); d.ping = ping; S.docs.push(d); return d; };
  const d1 = pub(Object.assign(newDraft('НАК', 'minister', { kind: 'license', a: by('Yana Shevchuk') }), { number: '0013-NG' }), now - 3 * DAY, ['@Колегія Адвокатів']);
  const d2 = pub(Object.assign(newDraft('РОЗ', 'dka_head'), { number: '0007-NG' }), now - 2 * DAY, ['@Колегія Адвокатів']);
  const d3 = pub(Object.assign(newDraft('ПКМ', 'pm'), { number: '0004-NG' }), now - 6 * DAY, ['@ДВВ']);
  const d4 = pub(Object.assign(newDraft('ПРП', 'gp'), { number: '0003-NG' }), now - 1 * DAY, ['@НПУ', '@Прокуратура']);
  S.docs.sort((a, b) => b.publishedAt - a.publishedAt);
  const L = (t, who, role, icon, text, ev) => ({ id: uid(), t, who, role, icon, text, ev });
  S.log = [
    L(now - 1 * DAY, PROFILES.gp.name, 'gp', '📜', `Оприлюднено припис № ${d4.number} «${d4.title}»`, { k: 'doc', ref: d4.id }),
    L(now - 2 * DAY, PROFILES.dka_head.name, 'dka_head', '📜', `Оприлюднено розпорядження № ${d2.number} «${d2.title}»`, { k: 'doc', ref: d2.id }),
    L(now - 3 * DAY, PROFILES.minister.name, 'minister', '📜', `Оприлюднено наказ № ${d1.number} «${d1.title}»`, { k: 'doc', ref: d1.id }),
    L(now - 3 * DAY - 60e3, PROFILES.minister.name, 'minister', '🪪', 'Видано ліцензію ЛПА-0011 — Yana Shevchuk', { k: 'lic_new', ref: by('Yana Shevchuk').id }),
    L(now - 4 * DAY, PROFILES.minister.name, 'minister', '⏸', 'Призупинено право на практику — Roman Kravets', { k: 'susp', ref: by('Roman Kravets').id }),
    L(now - 6 * DAY, PROFILES.pm.name, 'pm', '📜', `Оприлюднено постанову № ${d3.number} «${d3.title}»`, { k: 'doc', ref: d3.id }),
  ];
  return S;
}
function normalize() {
  const now = Date.now();
  for (const a of S.advocates) if (a.status === 'suspended' && a.suspendedUntil && a.suspendedUntil <= now) { a.status = 'active'; a.suspendedUntil = null; }
}

/* ---------------------- статус адвоката ---------------------- */
function stat(a) {
  const now = Date.now();
  if (a.status === 'annulled') return { k: 'bad', t: 'Анульовано', ok: false, why: a.annulReason || 'Свідоцтво/ліцензію анульовано' };
  if (a.status === 'resigned') return { k: 'mut', t: 'Склав повноваження', ok: false, why: a.annulReason || 'Особиста заява' };
  if (a.status === 'suspended' && a.suspendedUntil > now) return { k: 'warn', t: `Призупинено до ${fmtD(a.suspendedUntil)}`, ok: false, why: a.note || 'Призупинення (ст. 10.1)' };
  if (a.type === 'private' && a.expires && a.expires < now) return { k: 'bad', t: 'Ліцензія прострочена', ok: false, why: `Строк дії сплив ${fmtD(a.expires)} — практика заборонена (ст. 9.4)` };
  if (a.med && a.med < now) return { k: 'warn', t: 'Мед. картка прострочена', ok: false, why: 'Підстава для призупинення (ст. 10.1)' };
  return { k: 'ok', t: 'Діє', ok: true, why: '' };
}
const advById = id => S.advocates.find(a => a.id === id);
const myAdv = () => S.advocates.find(a => a.staticId === me().sid);
const typeLabel = a => a.type === 'state' ? (a.rank || 'Державний адвокат') : 'Приватний адвокат';
function findAdvocate(q) {
  q = String(q || '').trim().replace(/^#/, '').toLowerCase();
  if (!q) return null;
  const norm = s => String(s).toLowerCase().replace(/\s+/g, '');
  return S.advocates.find(a => a.staticId === q) || S.advocates.find(a => norm(a.certNo) === norm(q)) ||
    S.advocates.find(a => a.name.toLowerCase() === q) || S.advocates.find(a => a.name.toLowerCase().includes(q)) || null;
}
function nextCert(type) {
  const pre = type === 'private' ? 'ЛПА' : 'ДКА';
  const n = Math.max(0, ...S.advocates.filter(a => a.certNo.startsWith(pre)).map(a => parseInt(a.certNo.split('-')[1]) || 0)) + 1;
  return `${pre}-${pad(n, type === 'private' ? 4 : 3)}`;
}

/* ======================= Discord ======================= */
const CH = { registry: 'реєстр-адвокатів', docs: 'державні-документи' };
const DCK = { lic_new: 'registry', appoint: 'registry', renew: 'registry', susp: 'registry', unsusp: 'registry', annul: 'registry', doc: 'docs', check: null };
const DC_ROLES = [['@everyone', '#c9cdfb'], ['@ДВВ', '#f3c25e'], ['@Кабінет Міністрів', '#f3c25e'], ['@Колегія Адвокатів', '#46ede2'], ['@Прокуратура', '#b79cff'], ['@Суд', '#f58ac7'], ['@НПУ', '#6ea0ff'], ['@НГУ', '#5fdc8a'], ['@СБУ', '#a7b4c4'], ['@ДБР', '#ffa35c'], ['@ЕМД', '#ff7a7a'], ['@ДВК', '#ffd25c']];
const roleColor = r => (DC_ROLES.find(x => x[0] === r) || [0, '#c9cdfb'])[1];
const findDoc = id => S.docs.find(x => x.id === id) || (S.draft && S.draft.id === id ? S.draft : null);

function dcMsg(ev, at) {
  const k = ev.k;
  const a = advById(ev.ref);
  const d = findDoc(ev.ref);
  const foot = 'State NG · Реєстр адвокатів штату NG';
  const m = { at: at || Date.now(), channel: CH[DCK[k]] || 'команди', embeds: [], buttons: [] };
  if ((k === 'lic_new' || k === 'appoint') && a) {
    const priv = a.type === 'private';
    m.embeds.push({ color: '#46ede2', author: priv ? 'Міністерство юстиції штату NG' : 'Колегія Адвокатів штату NG', title: priv ? '🪪 Видано ліцензію приватного адвоката' : '🎖 Призначено державного адвоката', description: `**${a.name}** внесено до ${priv ? 'Реєстру приватних адвокатів' : 'Реєстру державних адвокатів'} штату NG.`, fields: [{ name: priv ? 'Ліцензія' : 'Свідоцтво', value: a.certNo, inline: true }, { name: 'Static ID', value: '#' + a.staticId, inline: true }, { name: priv ? 'Дійсна до' : 'Посада', value: priv ? fmtD(a.expires) : (a.rank || 'Адвокат'), inline: true }], footer: priv ? 'Ліцензія діє один календарний місяць (ст. 8.5)' : 'Службове свідоцтво видається безоплатно (ст. 8.3)' });
    m.buttons = [{ label: 'Переглянути в реєстрі', style: 'link' }];
  } else if (k === 'renew' && a) {
    m.embeds.push({ color: '#46edaa', author: 'Міністерство юстиції штату NG', title: '🔁 Ліцензію продовжено', description: `${a.name} · ${a.certNo}`, fields: [{ name: 'Нова дата закінчення', value: fmtD(a.expires), inline: true }, { name: 'Збір', value: money(50000), inline: true }], footer: 'ст. 8.6 Закону про адвокатуру' });
  } else if (k === 'susp' && a) {
    m.embeds.push({ color: '#f2c94c', author: 'Міністерство юстиції штату NG', title: '⏸ Призупинено право на адвокатську діяльність', description: `**${a.name}** (${a.certNo}) тимчасово не може здійснювати практику.`, fields: [{ name: 'До', value: a.suspendedUntil ? fmtD(a.suspendedUntil) : '—', inline: true }, { name: 'Підстава', value: a.note || '—', inline: true }, { name: 'Оскарження', value: 'Міністру — 24 год; до суду — 48 год', inline: true }], footer: 'ст. 10.1, 27.4 Закону про адвокатуру' });
  } else if (k === 'unsusp' && a) {
    m.embeds.push({ color: '#46edaa', title: '▶️ Призупинення знято', description: `${a.name} (${a.certNo}) знову має право на практику.`, fields: [], footer: foot });
  } else if (k === 'annul' && a) {
    m.embeds.push({ color: '#ff5d73', author: 'Реєстр адвокатів штату NG', title: '❌ Свідоцтво/ліцензію анульовано', description: `**${a.name}** (${a.certNo}) виключено з реєстру.`, fields: [{ name: 'Підстава', value: a.annulReason || '—', inline: false }], footer: 'Виключення з реєстру — протягом 12 год (ст. 10.3)' });
  } else if (k === 'doc' && d) {
    const file = `${String(d.number).replace(/[^\wА-Яа-яІіЇїЄєҐґ-]+/g, '_')}.png`;
    const pings = d.ping || [];
    m.content = `${pings.map(r => `{{@${r.slice(1)}}}`).join(' ')}${pings.length ? ' ' : ''}Оприлюднено ${(DOC_TYPES[d.type] || {}).acc || 'документ'} № ${d.number}`;
    m.embeds.push({ color: '#46ede2', author: d.issuer, title: `📜 ${d.docName} № ${d.number}`, description: `**${d.layout === 'cert' ? DOC_TYPES[d.type].label + ' — ' + (d.cert || {}).holder : plainVars(d.title, d)}**`, fields: [{ name: 'Дата', value: dateWords(d.date), inline: true }, { name: 'Підписав', value: `${d.signerName}`, inline: true }, { name: 'Код перевірки', value: '`' + d.code + '`', inline: true }], footer: 'Оприлюднено на державному порталі State NG', image: { doc: d.id, file } });
    m.buttons = [{ label: 'Відкрити на порталі', style: 'link' }, { label: 'Завантажити PNG', style: 'secondary' }];
    m.docId = d.id;
  } else if (k === 'check') {
    m.channel = 'загальний'; m.ephemeral = true; m.cmd = `/адвокат перевірити запит: ${ev.q}`;
    if (!a) m.embeds.push({ color: '#ff5d73', title: '❔ Не знайдено в реєстрі', description: `За запитом «${ev.q}» адвоката не знайдено. Особа без запису в реєстрі не має права на практику (ст. 9.4).`, fields: [] });
    else { const s = stat(a); m.embeds.push({ color: s.ok ? '#46edaa' : '#ff5d73', title: `${s.ok ? '✅' : '⛔'} ${a.name}`, description: s.ok ? 'Має право на адвокатську діяльність.' : `Не має права на практику: ${s.why}.`, fields: [{ name: 'Документ', value: a.certNo, inline: true }, { name: 'Тип', value: typeLabel(a), inline: true }, { name: 'Статус', value: s.t, inline: true }], footer: 'Дані з Реєстру адвокатів штату NG' }); }
  } else {
    m.embeds.push({ color: '#8d96ab', title: 'Подія', description: 'Дані події недоступні (запис видалено).', fields: [] });
  }
  return m;
}
function mdInline(s) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\{\{@(.+?)\}\}/g, (x, r) => { const c = roleColor('@' + r); return `<span class="mention" style="color:${c};background:${c}22">@${r}</span>`; });
}
const tinyEmb = () => emblem({ fill: '#031414', accent: '#46ede2', stroke: '#46ede2' });
function dcHTML(m) {
  const emb = e => `<div class="dc-emb" style="border-left-color:${e.color}">
    ${e.author ? `<div class="au"><i>${tinyEmb()}</i>${esc(e.author)}</div>` : ''}
    <div class="ti">${mdInline(e.title)}</div>
    ${e.description ? `<div class="de">${mdInline(e.description)}</div>` : ''}
    ${e.fields && e.fields.length ? `<div class="fl">${e.fields.map(f => `<div class="${f.inline ? '' : 'full'}"><b>${mdInline(f.name)}</b>${mdInline(f.value)}</div>`).join('')}</div>` : ''}
    ${e.image ? `<div class="dc-img loading"><img data-docpng="${e.image.doc}" alt="${esc(e.image.file)}"><span class="dc-img-ph">Рендеримо ${esc(e.image.file)}…</span></div>` : ''}
    ${e.footer ? `<div class="fo"><i></i>${esc(e.footer)} • Сьогодні о ${fmtT(m.at)}</div>` : ''}
  </div>`;
  return `<div class="dc">
  <div class="dc-chan"><span>#</span>${esc(m.channel)}<em>NG UA · Discord</em></div>
  <div class="dc-msg"><div class="dc-ava">${tinyEmb()}</div><div class="dc-body">
    ${m.cmd ? `<div class="dc-cmd">↳ ${esc(actorName())} використовує <b>${esc(m.cmd)}</b></div>` : ''}
    <div class="dc-head"><span class="dc-name">State NG</span><span class="dc-app">✓ APP</span><span class="dc-time">Сьогодні о ${fmtT(m.at)}</span></div>
    ${m.content ? `<div class="dc-content">${mdInline(m.content)}</div>` : ''}
    ${m.embeds.map(emb).join('')}
    ${m.buttons && m.buttons.length ? `<div class="dc-btns">${m.buttons.map(b => `<span class="${b.style}">${b.emoji ? b.emoji + ' ' : ''}${esc(b.label)}</span>`).join('')}</div>` : ''}
    ${m.ephemeral ? '<div class="dc-eph">👁 Бачите лише ви • <u>Відхилити повідомлення</u></div>' : ''}
  </div></div></div>`;
}
const roleId = r => r === '@everyone' ? '@everyone' : `<@&${r.slice(1).toUpperCase().replace(/[^A-ZА-ЯІЇЄҐ]+/g, '_')}_ROLE_ID>`;
function dcPayload(m) {
  const conv = s => s == null ? undefined : String(s).replace(/\{\{@(.+?)\}\}/g, (x, r) => roleId('@' + r));
  const style = { primary: 1, secondary: 2, success: 3, danger: 4, link: 5 };
  const files = m.embeds.filter(e => e.image).map(e => e.image.file);
  const pings = (m.content || '').match(/\{\{@(.+?)\}\}/g) || [];
  return {
    content: conv(m.content),
    embeds: m.embeds.map(e => ({ author: e.author ? { name: e.author } : undefined, title: e.title, description: conv(e.description), color: parseInt(e.color.slice(1), 16), fields: e.fields && e.fields.length ? e.fields.map(f => ({ name: f.name, value: conv(f.value), inline: !!f.inline })) : undefined, image: e.image ? { url: `attachment://${e.image.file}` } : undefined, footer: e.footer ? { text: e.footer } : undefined, timestamp: new Date(m.at).toISOString() })),
    attachments: files.length ? files.map((f, i) => ({ id: i, filename: f, description: 'Скан документа (PNG, 1588×2246)' })) : undefined,
    components: m.buttons && m.buttons.length ? [{ type: 1, components: m.buttons.map((b, i) => Object.assign({ type: 2, style: style[b.style], label: b.label }, b.style === 'link' ? { url: 'https://state.ng-gta5.com/…' } : { custom_id: `stateng:${m.channel}:${i}` })) }] : undefined,
    flags: m.ephemeral ? 64 : undefined,
    allowed_mentions: pings.length ? { parse: pings.some(p => p === '{{@everyone}}') ? ['everyone'] : [], roles: pings.filter(p => p !== '{{@everyone}}').map(p => roleId('@' + p.slice(3, -2)).replace(/[<@&>]/g, '')) } : undefined,
  };
}
function jsonHTML(o) {
  return esc(JSON.stringify(o, null, 2))
    .replace(/(&quot;[^&]*?&quot;)(\s*:)/g, '<span class="k">$1</span>$2')
    .replace(/: (&quot;.*?&quot;)(,?)$/gm, ': <span class="s">$1</span>$2')
    .replace(/: (-?\d+\.?\d*)(,?)$/gm, ': <span class="n">$1</span>$2')
    .replace(/: (true|false|null)(,?)$/gm, ': <span class="b">$1</span>$2');
}
const DCB = {};
function dcBlock(ev, at, opts = {}) {
  const id = opts.id || 'dc' + uid();
  DCB[id] = { ev, at, opts };
  const m = dcMsg(ev, at);
  const d = m.docId ? findDoc(m.docId) : null;
  const picker = d && opts.ping !== false ? `<div class="ping-pick"><span>Тегнути ролі:</span>${DC_ROLES.map(([r, c]) => `<button class="pchip ${(d.ping || []).includes(r) ? 'on' : ''}" style="--rc:${c}" data-act="ping" data-doc="${d.id}" data-r="${esc(r)}" data-blk="${id}">${esc(r)}</button>`).join('')}</div>` : '';
  return `<div class="col dcwrap" style="gap:10px" data-dcwrap="${id}">
    ${picker}
    <div class="row" style="justify-content:space-between"><div class="tabs" data-dctabs="${id}"><button class="on" data-act="dctab" data-v="pv">Прев’ю</button><button data-act="dctab" data-v="js">JSON для бота</button></div>
    <button class="btn sm ghost" data-act="copyjson" data-id="${id}">${ic('copy', 15)} Копіювати JSON</button></div>
    <div data-dcpane="${id}" data-v="pv">${dcHTML(m)}</div>
    <div data-dcpane="${id}" data-v="js" hidden>${d ? `<div class="muted" style="font-size:12px;margin-bottom:6px">Надсилається як <b>multipart/form-data</b>: <code class="mono">payload_json</code> + <code class="mono">files[0]</code> = PNG документа.</div>` : ''}<pre class="json" data-raw="${esc(JSON.stringify(dcPayload(m)))}">${jsonHTML(dcPayload(m))}</pre></div>
  </div>`;
}
function refreshDcBlock(id) {
  const box = document.querySelector(`[data-dcwrap="${id}"]`); const b = DCB[id]; if (!box || !b) return;
  const tab = box.querySelector('[data-dctabs] button.on'); const v = tab ? tab.dataset.v : 'pv';
  box.outerHTML = dcBlock(b.ev, b.at, Object.assign({}, b.opts, { id }));
  if (v === 'js') { const nb = document.querySelector(`[data-dcwrap="${id}"]`); nb.querySelectorAll('[data-dctabs] button').forEach(x => x.classList.toggle('on', x.dataset.v === 'js')); nb.querySelectorAll(`[data-dcpane="${id}"]`).forEach(p => p.hidden = p.dataset.v !== 'js'); }
  hydratePNG();
}
/* PNG документа для Discord-вкладення */
const pngCache = new Map();
function docPNG(d) {
  const key = JSON.stringify([d.id, d.type, d.style, d.title, d.preamble, d.keyword, d.items, d.vars, d.table, d.cert, d.validity, d.force, d.number, d.date, d.place, d.classif, d.issuer, d.signerName, d.signerPos, d.fs, d.stamps, S.emblemImg ? S.emblemImg.length : 0]);
  if (pngCache.has(key)) return pngCache.get(key);
  const p = (async () => {
    if (typeof html2canvas !== 'function') throw new Error('no html2canvas');
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:0;top:0;width:794px;height:1123px;z-index:-1;pointer-events:none;clip-path:inset(0 0 100% 0);background:#fff';
    host.className = 'png-host';
    host.innerHTML = paperHTML(d, false);
    document.body.appendChild(host);
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      await Promise.all([...host.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
      const c = await html2canvas(host.querySelector('.paper'), { scale: 0.9, backgroundColor: '#ffffff', logging: false, scrollX: 0, scrollY: -window.scrollY, onclone: doc => {
        doc.querySelectorAll('.stamp').forEach(x => { x.style.mixBlendMode = 'normal'; });
        doc.querySelectorAll('.png-host').forEach(x => { x.style.clipPath = 'none'; x.style.zIndex = '2147483000'; });
        doc.querySelectorAll('.modal-root,.bgfx,.toasts').forEach(x => { x.style.display = 'none'; });
        doc.querySelectorAll('.paper').forEach(p => { p.style.boxShadow = 'none'; });
      } });
      return c.toDataURL('image/png');
    } finally { host.remove(); }
  })();
  pngCache.set(key, p);
  if (pngCache.size > 30) pngCache.delete(pngCache.keys().next().value);
  return p;
}
function hydratePNG(root = document) {
  root.querySelectorAll('img[data-docpng]:not([data-done])').forEach(img => {
    const d = findDoc(img.dataset.docpng); img.dataset.done = '1'; if (!d) return;
    docPNG(d).then(src => { img.src = src; const w = img.closest('.dc-img'); if (w) w.classList.remove('loading'); })
      .catch(() => { const w = img.closest('.dc-img'); if (w) { w.classList.remove('loading'); w.classList.add('fail'); } });
  });
}

/* ---------- журнал + «відправка» в Discord ---------- */
function emit(ev, text, icon) {
  const entry = { id: uid(), t: Date.now(), who: actorName(), role: S.session, icon: icon || '•', text, ev };
  S.log.unshift(entry); if (S.log.length > 300) S.log.length = 300;
  save();
  const chKey = DCK[ev.k];
  if (chKey && S.dc[chKey]) toast(`<b>Надіслано в Discord</b><small>#${CH[chKey]} · демо-режим</small>`, 'dcx', { label: 'Переглянути', fn: () => showDc(entry) });
  else toast(`<b>${esc(text)}</b>`, 'ok');
}
function showDc(entry) {
  modal(`<div class="modal-h"><h2>Повідомлення в Discord</h2><button class="icon-btn" data-act="close">${ic('x')}</button></div>
  <div class="modal-b col">${entry.text ? `<div class="muted" style="font-size:13px">${esc(entry.icon)} ${esc(entry.text)} · ${fmtDT(entry.t)}</div>` : ''}${dcBlock(entry.ev, entry.t)}</div>`, 'wide');
  hydratePNG();
}

/* ======================= каркас ======================= */
const NAV = [
  ['', 'Головна', 'home'], ['dvv', 'ДВВ', 'dvv'], ['registry', 'Реєстр адвокатів', 'reg'], ['docs', 'Конструктор', 'pen', () => can.docs()],
  ['archive', 'Документи', 'folder'], ['discord', 'Discord-бот', 'chat'], ['log', 'Журнал дій', 'list', () => can.journal()],
];
function route() { return (location.hash.replace(/^#\/?/, '').split('?')[0] || '').split('/')[0]; }
function renderSide() {
  const r = route();
  $('#side').innerHTML = `
  <a class="brand" href="#">${emblem({ fill: '#031414', accent: ACC })}<div><b>STATE NG</b><small>портал державних структур</small></div></a>
  <nav class="nav" id="nav">${NAV.filter(n => !n[3] || n[3]()).map(([h, t, i]) => `<a href="#${h}" class="${r === h ? 'on' : ''}">${ic(i)}<span>${t}</span></a>`).join('')}</nav>`;
}
function renderTop() {
  const titles = Object.fromEntries(NAV.map(n => [n[0], n[1]]));
  const r = route(); const p = me();
  $('#top').innerHTML = `
  <div class="crumbs">State NG <span>/</span> ${esc(titles[r] || 'Головна')}</div>
  <span class="demo-pill">ТЕСТОВА ВЕРСІЯ</span>
  <div class="sp"></div>
  <button class="userchip" data-act="login" title="Змінити роль">${ava(p.name, 34)}<span><b>${esc(p.name)}</b><small>${esc(p.short)}</small></span><em>Змінити роль</em></button>
  <button class="btn sm ghost" data-act="about">Про проєкт</button><button class="btn sm ghost" data-act="reset">Скинути демо</button>`;
}
let curPage = null;
function render() {
  normalize();
  document.documentElement.dataset.theme = 'neon';
  const r = route();
  renderSide(); renderTop();
  const view = $('#view');
  view.classList.toggle('wide', r === 'docs');
  const n = NAV.find(x => x[0] === r);
  const P = (n && n[3] && !n[3]()) ? PAGES.locked : (PAGES[r] || PAGES['']);
  curPage = r;
  view.innerHTML = P.html();
  P.mount && P.mount();
  hydratePNG();
  if (window.scrollY > 0 && !render.keepScroll) window.scrollTo(0, 0);
  render.keepScroll = false;
}
function rerender() { render.keepScroll = true; render(); }

/* ---------- modal / toast / confirm ---------- */
let modalClose = null, modalLocked = false;
function modal(html, size, onClose, locked) {
  const root = $('#modal');
  root.innerHTML = `<div class="modal ${size || ''}" role="dialog" aria-modal="true">${html}</div>`;
  root.hidden = false; modalClose = onClose || null; modalLocked = !!locked;
  document.body.style.overflow = 'hidden';
}
function closeModal(force) {
  const root = $('#modal'); if (root.hidden) return;
  if (modalLocked && !force) return;
  root.hidden = true; root.innerHTML = ''; document.body.style.overflow = ''; modalLocked = false;
  const f = modalClose; modalClose = null; f && f();
}
function confirmBox(title, text, yes, opts = {}) {
  modal(`<div class="modal-h"><h2>${esc(title)}</h2><button class="icon-btn" data-act="close">${ic('x')}</button></div>
  <div class="modal-b">${text}</div>
  <div class="modal-f"><button class="btn ghost" data-act="close">Скасувати</button><button class="btn ${opts.danger ? 'danger' : 'primary'}" id="cfYes">${esc(opts.yes || 'Підтвердити')}</button></div>`, opts.size);
  $('#cfYes').onclick = () => { if (yes() !== false) closeModal(true); };
}
function toast(html, kind = 'ok', action) {
  const t = document.createElement('div');
  t.className = 'toast ' + kind;
  t.innerHTML = `<div class="ti">${kind === 'dcx' ? ic('chat', 16) : kind === 'bad' ? ic('x', 16) : ic('shield', 16)}</div><div style="flex:1;min-width:0">${html}</div>${action ? `<button class="btn sm">${esc(action.label)}</button>` : ''}`;
  if (action) t.querySelector('button').onclick = () => { t.remove(); action.fn(); };
  const box = $('#toasts'); while (box.children.length >= 3) box.firstChild.remove();
  box.appendChild(t);
  setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 320); }, action ? 6500 : 3200);
}
async function copyText(s) {
  try { await navigator.clipboard.writeText(s); return true; } catch (e) {
    const ta = document.createElement('textarea'); ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { } ta.remove(); return ok;
  }
}

/* ---------- тестовий вхід ---------- */
function openLogin(closable) {
  modal(`<div class="login">
    <div class="login-h">${emblem({ fill: '#031414', accent: '#46ede2' })}<div><h2>Вхід на портал State NG</h2><p>Тестова версія: оберіть роль, під якою зайти. Доступи відповідають посаді.<br>У робочій версії — вхід через акаунт NG / Discord, роль підтягується автоматично.</p></div>${closable ? `<button class="icon-btn" data-act="close" style="margin-left:auto">${ic('x')}</button>` : ''}</div>
    ${GROUPS.map(([g, keys]) => `<div class="login-g"><div class="login-gt">${esc(g)}</div><div class="login-grid">${keys.map(k => { const p = PROFILES[k]; return `<button class="login-card ${S.session === k ? 'on' : ''}" data-act="signin" data-k="${k}">${ava(p.name, 40)}<div class="lc-main"><b>${esc(p.short)}</b><small>${esc(p.name)}${p.sid ? ` · #${p.sid}` : ''}</small><div class="lc-tags">${accessTags(p).map(t => `<span>${esc(t)}</span>`).join('')}</div></div></button>`; }).join('')}</div></div>`).join('')}
  </div>`, 'xwide login-modal', null, !closable);
}

/* ======================= сторінки ======================= */
const PAGES = {};
PAGES.locked = { html: () => `<div class="card empty" style="padding:60px">${ic('shield', 30)}<h2 style="margin:12px 0 6px">Немає доступу</h2><p class="muted">Ця сторінка недоступна для ролі «${esc(me().short)}».</p><button class="btn primary" data-act="login">Змінити роль</button></div>` };

/* ---------- головна ---------- */
PAGES[''] = {
  html() {
    const act = S.advocates.filter(a => stat(a).ok).length;
    const soon = S.advocates.filter(a => a.type === 'private' && a.status === 'active' && a.expires > Date.now() && a.expires - Date.now() < 7 * DAY).length;
    const p = me(); const mine = myAdv();
    return `
    <section class="hero">
      <div class="emb">${emblem({ fill: '#031414', accent: ACC })}</div>
      <span class="badge blue nodot" style="margin-bottom:14px">NG UA · Державні структури штату</span>
      <h1>Державний портал <em>штату NG</em></h1>
      <p>Реєстр адвокатів, конструктор офіційних документів, публікація в Discord і свіжі документи з форуму — в одному місці.</p>
      <form class="check-box" id="heroCheck"><div class="search" style="flex:1">${ic('search')}<input class="inp" name="q" placeholder="Перевірити адвоката: static ID, № ліцензії або ім’я" autocomplete="off"></div><button class="btn primary">Перевірити</button></form>
      <div class="check-res" id="heroRes"></div>
    </section>
    <div class="grid g4" style="margin-top:16px">
      <div class="card stat"><span class="n">${act}</span><span class="l">адвокатів з правом практики</span><span class="d">з ${S.advocates.length} у реєстрі</span></div>
      <div class="card stat"><span class="n" style="color:${soon ? 'var(--warn)' : ''}">${soon}</span><span class="l">ліцензій спливає за 7 днів</span><span class="d">приватні адвокати</span></div>
      <div class="card stat"><span class="n">${S.docs.length}</span><span class="l">документів на порталі</span><span class="d"><a href="#archive" style="color:var(--accent)">усі документи →</a></span></div>
      <div class="card stat"><span class="n">${FORUM.items.length}</span><span class="l">нових документів на форумі</span><span class="d">за останні дні</span></div>
    </div>
    <div class="card" style="margin-top:16px">
      <div class="card-h"><h3>${ic('folder')} Останні документи з форуму NG</h3><a class="btn sm ghost" href="${FORUM_URL}/forums/33" target="_blank" rel="noopener">Розділ ДВВ на форумі ↗</a></div>
      ${forumGrid(FORUM.items.slice(0, 10))}
      <div class="muted" style="font-size:12px;margin-top:12px">Оновлено ${fmtDT(FORUM.updated ? new Date(FORUM.updated).getTime() : Date.now())} з офіційних тем ДВВ, прокуратури, суду й Колегії Адвокатів. У робочій версії стрічка оновлюється автоматично.</div>
    </div>
    <div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);margin-top:16px">
      <div class="card"><div class="card-h"><h3>${ic('user')} Ваш доступ</h3><button class="btn sm ghost" data-act="login">Змінити роль</button></div>
        <div class="person" style="margin-bottom:14px">${ava(p.name, 46)}<div><b>${esc(p.name)}</b><div class="muted" style="font-size:13px">${esc(p.pos)}</div></div></div>
        <div class="col" style="gap:8px">${accessList(p)}</div>
        ${mine ? `<hr class="sep"><div class="res ${stat(mine).ok ? 'ok' : 'warn'}" data-act="adv" data-id="${mine.id}" style="cursor:pointer">${ava(mine.name)}<div style="flex:1"><b>Мій запис у реєстрі · ${esc(mine.certNo)}</b><small>${mine.type === 'private' ? `Ліцензія діє до ${fmtD(mine.expires)}` : esc(mine.rank)} · мед. картка до ${fmtD(mine.med)}</small></div><span class="badge ${stat(mine).k}">${esc(stat(mine).t)}</span></div>` : ''}
      </div>
      <div class="card"><div class="card-h"><h3>Остання активність порталу</h3>${can.journal() ? '<a href="#log" class="btn sm ghost">Увесь журнал</a>' : ''}</div>
        <div class="feed">${S.log.slice(0, 5).map(feedItem).join('') || '<div class="empty">Поки порожньо</div>'}</div>
      </div>
    </div>`;
  },
  mount() { $('#heroCheck').onsubmit = e => { e.preventDefault(); $('#heroRes').innerHTML = checkResult(e.target.q.value); }; },
};
function accessList(p) {
  const rows = [
    ['Реєстр адвокатів', REG_LABEL[p.reg], p.reg === 'full' || p.reg === 'state' || p.reg === 'court'],
    ['Конструктор документів', p.docs.length ? p.docs.map(t => DOC_TYPES[t].label).join(', ') : 'немає доступу', p.docs.length > 0],
    ['Публікація в Discord', p.docs.length ? 'свої документи + тег ролей' : 'немає', p.docs.length > 0],
    ['Журнал дій', p.journal ? 'доступний' : 'немає доступу', !!p.journal],
  ];
  return rows.map(([a, b, on]) => `<div class="acc-row"><span class="dot ${on ? 'on' : ''}"></span><b>${a}</b><span class="muted">${esc(b)}</span></div>`).join('');
}
function forumGrid(items) {
  return `<div class="fgrid">${items.map(f => `<a class="fdoc" href="${f.url}" target="_blank" rel="noopener" data-act="fview" data-i="${FORUM.items.indexOf(f)}" title="Відкрити документ">
    <div class="fthumb"><img loading="lazy" referrerpolicy="no-referrer" src="${f.img}" alt="" onerror="this.parentNode.classList.add('noimg')"><span class="fsrc">${esc(f.src)}</span><span class="fph">${ic('pen', 28)}</span></div>
    <div class="fmeta"><b>${esc(f.kind)} · #${f.num}</b><small>${esc(f.author)} · ${ago(f.date)}</small></div></a>`).join('')}</div>`;
}
function feedItem(l) {
  return `<div class="feed-i"><span class="ic">${esc(l.icon)}</span><div style="min-width:0"><div>${esc(l.text)}</div><small>${esc(l.who)} · ${ago(l.t)}</small></div>${l.ev && DCK[l.ev.k] !== undefined ? `<button class="btn sm ghost" data-act="dclog" data-id="${l.id}" title="Як це виглядає в Discord">${ic('chat', 15)}</button>` : ''}</div>`;
}
function checkResult(q) {
  if (!String(q).trim()) return '';
  const a = findAdvocate(q);
  if (!a) return `<div class="res bad"><span class="big">❔</span><div><b>Не знайдено в реєстрі</b><small>Особа без запису в реєстрі не має права на адвокатську діяльність (ст. 9.4).</small></div></div>`;
  const s = stat(a);
  return `<div class="res ${s.ok ? 'ok' : s.k === 'warn' ? 'warn' : 'bad'}" style="cursor:pointer" data-act="adv" data-id="${a.id}">${ava(a.name)}<div style="flex:1;min-width:0"><b>${esc(a.name)} · #${esc(a.staticId)}</b><small>${esc(typeLabel(a))} · ${esc(a.certNo)} — ${s.ok ? 'має право на практику' : esc(s.why)}</small></div><span class="badge ${s.k}">${esc(s.t)}</span></div>`;
}

/* ---------- перегляд документа з форуму прямо на сайті ---------- */
let fvIdx = -1;
function forumView(i) {
  const f = FORUM.items[i]; if (!f) return;
  fvIdx = i;
  const n = FORUM.items.length;
  modal(`<div class="modal-h"><span class="tag">${esc(f.src)}</span><h2>${esc(f.kind)} · пост #${f.num}</h2>
    <button class="icon-btn" data-act="fnav" data-d="-1" title="Попередній (←)" ${i ? '' : 'disabled'}>‹</button><span class="muted" style="font-size:12.5px;white-space:nowrap">${i + 1} / ${n}</span><button class="icon-btn" data-act="fnav" data-d="1" title="Наступний (→)" ${i < n - 1 ? '' : 'disabled'}>›</button>
    <button class="icon-btn" data-act="close">${ic('x')}</button></div>
  <div class="modal-b fview"><div class="fv-img" id="fvImg"><div class="fv-load">Завантажуємо документ з форуму…</div><img referrerpolicy="no-referrer" src="${f.img}" alt="${esc(f.kind)}" data-act="fzoom" title="Клікніть, щоб збільшити"></div>
    <div class="col fv-side">
      <dl class="kv" style="grid-template-columns:1fr;gap:2px 0">
        <dt>Тема форуму</dt><dd style="margin-bottom:8px">#${f.t} ${esc(FORUM.threads[f.t] || '')}</dd>
        <dt>Орган</dt><dd style="margin-bottom:8px">${esc(f.src)}</dd>
        <dt>Автор поста</dt><dd style="margin-bottom:8px">${esc(f.author)}</dd>
        <dt>Опубліковано</dt><dd style="margin-bottom:8px">${fmtDT(f.date)}</dd>
      </dl>
      <button class="btn primary" data-act="fzoom">${ic('search', 16)} Збільшити / зменшити</button>
      <a class="btn" href="${f.img}" target="_blank" rel="noopener">${ic('down', 16)} Відкрити зображення</a>
      <a class="btn ghost" href="${f.url}" target="_blank" rel="noopener">Пост на форумі ↗</a>
      <div class="muted" style="font-size:12px">Стрілки ← → — інші документи. Документ завантажується напряму з форуму NG.</div>
    </div></div>`, 'xwide fv-modal');
  const box = $('#fvImg'), img = box.querySelector('img'); img.referrerPolicy = 'no-referrer';
  img.onload = () => box.classList.add('ok');
  img.onerror = () => { box.classList.add('err'); box.querySelector('.fv-load').innerHTML = `${IN_FRAME ? 'У цьому перегляді зображення з форуму NG недоступні (обмеження хостингу).' : 'Не вдалося завантажити зображення (немає зв’язку з форумом).'}<br><a class="law" href="${f.url}" target="_blank" rel="noopener">Відкрити пост на форумі ↗</a>`; };
  if (img.complete && img.naturalWidth) box.classList.add('ok');
}

/* ---------- ДВВ ---------- */
const MINISTRIES = [
  { k: 'МВС', n: 'Міністерство внутрішніх справ', p: 'Політика у сфері правопорядку. Перший заступник міністра — керівник Національної поліції.', who: 'Ruslan Hordiienko' },
  { k: 'МО', n: 'Міністерство оборони', p: 'Оборона штату, взаємодія з НГУ. Може делегувати повноваження наказом «НАК» до 14 днів.', who: 'Nazar Volkov' },
  { k: 'МЮ', n: 'Міністерство юстиції', p: 'Веде реєстри адвокатів, видає та продовжує ліцензії, призупиняє право на практику до 7 діб.', who: PROFILES.minister.name, hl: true },
  { k: 'МФ', n: 'Міністерство фінансів', p: 'Державна казна, бюджет, накази про преміювання державних організацій.', who: 'Ihor Pavlenko' },
  { k: 'МОЗ', n: 'Міністерство охорони здоров’я', p: 'Політика у сфері охорони здоров’я, координація ЕМД, медичні картки.', who: 'Alina Koval' },
  { k: 'МІП', n: 'Міністерство інформаційної політики', p: 'Ліцензування медіа та акредитація журналістів.', who: 'Sam Price' },
];
function orgNode(title, who, tip, cls = '', href) {
  return `<${href ? `a href="${href}" target="_blank" rel="noopener"` : 'div'} class="org-n ${cls}" tabindex="0"><b>${esc(title)}</b><small>${esc(who)}</small><span class="org-tip">${tip}</span></${href ? 'a' : 'div'}>`;
}
PAGES.dvv = {
  html() {
    const marks = [['УКЗ', 'Указ Прем’єр-міністра', 'Прем’єр-міністр'], ['ПКМ', 'Постанова Кабінету Міністрів', 'Прем’єр / Віцепрем’єр'], ['РОЗ', 'Розпорядження', 'Прем’єр, Віцепрем’єр, Керівник Апарату'], ['НАК', 'Службовий наказ', 'Міністр або керівник органу'], ['ПРП', 'Прокурорський припис', 'Офіс Генерального прокурора'], ['УХВ', 'Ухвала суду', 'Суддя']];
    const P = PROFILES;
    return `
    <div class="sec-h"><div><span class="badge ok" style="margin-bottom:10px">Підключено</span><h1>Державна виконавча влада</h1><p>Кабінет Міністрів, Апарат Уряду, міністерства та пов’язані органи: Колегія Адвокатів, Офіс Генерального прокурора, Апеляційний суд. Структура — за ${lawLink('dvv', 'Законом про ДВВ та Кабінет Міністрів')}.</p></div>
      <div class="row"><a class="btn" href="#registry">${ic('reg')} Реєстр адвокатів</a>${can.docs() ? `<a class="btn primary" href="#docs">${ic('pen')} Створити документ</a>` : ''}</div></div>
    <div class="card org-card"><div class="card-h"><h3>Структура</h3><span class="muted" style="font-size:12.5px">наведіть на блок — повноваження</span></div>
      <div class="org">
        ${orgNode('Прем’єр-міністр', P.pm.name, 'Глава виконавчої влади. Видає <b>укази (УКЗ)</b> та <b>розпорядження (РОЗ)</b>, підписує постанови КМ, здійснює помилування.', 'top')}
        <div class="org-v"></div>
        ${orgNode('Віцепрем’єр-міністр', P.vpm.name, 'Заміщує Прем’єр-міністра, підписує <b>постанови КМ (ПКМ)</b> за його відсутності, видає розпорядження.')}
        <div class="org-v"></div>
        ${orgNode('Кабінет Міністрів', '6 міністерств · засідання щотижня', 'Колегіальний орган. Приймає <b>постанови (ПКМ)</b>, обов’язкові для всіх міністерств і відомств.')}
        <div class="org-row">
          ${orgNode('Апарат Уряду', P.office.name, 'Секретаріат Уряду: службові посвідчення ДВВ, <b>розпорядження (РОЗ)</b> з оперативних питань.')}
          ${orgNode('Міністерство юстиції', P.minister.name, 'Реєстри адвокатів, ліцензії, призупинення до 7 діб. Видає <b>накази (НАК)</b> і витяги з реєстру.', 'acc')}
          ${orgNode('УДО', 'Управління державної охорони', 'Охорона вищих посадових осіб штату та урядових об’єктів.')}
        </div>
      </div>
      <div class="org-sub"><span>Пов’язані органи</span></div>
      <div class="org-row flat">
        ${orgNode('Колегія Адвокатів', P.dka_head.name, 'Державні адвокати. Голова проводить іспити разом з Мін’юстом, видає <b>розпорядження Колегії</b> та службові свідоцтва.', 'acc', `${FORUM_URL}/forums/417`)}
        ${orgNode('Офіс Генерального прокурора', P.gp.name, 'Нагляд за законністю. <b>Постанови (ПОСТ)</b>, <b>приписи (ПРП)</b>, <b>запити (ЗАП)</b>.', '', `${FORUM_URL}/forums/411`)}
        ${orgNode('Апеляційний суд', P.judge.name, 'Судова влада: <b>ухвали (УХВ)</b>, ордери, вироки. Анулювання ліцензій адвокатів — за рішенням суду.', '', `${FORUM_URL}/forums/412`)}
      </div>
    </div>
    <h3 style="margin:26px 0 12px;font-size:16px">Міністерства</h3>
    <div class="grid g3">${MINISTRIES.map(m => `<div class="min ${m.hl ? 'hl' : ''}"><div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="tag">${m.k}</span>${m.hl ? '<span class="badge ok">на порталі</span>' : ''}</div><b>${m.n}</b><p>${m.p}</p><div class="who">${ava(m.who, 30)}<div><b style="margin:0;font-size:13px">${esc(m.who)}</b><small>Міністр</small></div></div></div>`).join('')}</div>
    <div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);margin-top:16px">
      <div class="card"><h3 style="margin-bottom:12px">Службові позначки актів</h3>
        <table class="tbl"><tbody>${marks.map(([k, n, w]) => `<tr><td><span class="tag">${k}</span></td><td><b>${n}</b><div class="muted" style="font-size:12px">${w}</div></td></tr>`).join('')}</tbody></table>
        <div class="muted" style="font-size:12px;margin-top:10px">Позначка ставиться перед реєстраційним номером: ${lawLink('docs', 'ст. 53–55 Закону про державні документи')}.</div>
      </div>
      <div class="card"><div class="card-h"><h3>Свіжі акти з форуму</h3><a class="btn sm ghost" href="${FORUM_URL}/forums/33" target="_blank" rel="noopener">Форум ↗</a></div>${forumGrid(FORUM.items.filter(f => f.t === 822 || f.t === 1108).slice(0, 4))}</div>
    </div>`;
  },
};

/* ---------- реєстр ---------- */
const regUI = { tab: 'all', q: '', f: 'all' };
PAGES.registry = {
  html() {
    const cnt = t => S.advocates.filter(a => t === 'all' || a.type === t).length;
    const mine = myAdv();
    return `
    <div class="sec-h"><div><h1>Реєстр адвокатів штату NG</h1><p>Державні адвокати Колегії та приватні адвокати з ліцензією. Веде Міністерство юстиції — ${lawLink('adv', 'ст. 9 Закону про адвокатуру')}.</p></div>
      <div class="row">${can.state() ? `<button class="btn" data-act="newAdv" data-t="state">${ic('plus')} Призначити державного</button>` : ''}${can.manage() ? `<button class="btn primary" data-act="newAdv" data-t="private">${ic('plus')} Видати ліцензію</button>` : ''}${can.contacts() ? `<button class="btn ghost" data-act="csv">${ic('down')} CSV</button>` : ''}</div></div>
    ${mine ? `<div class="res ${stat(mine).ok ? 'ok' : 'warn'}" style="margin-bottom:16px;cursor:pointer" data-act="adv" data-id="${mine.id}">${ava(mine.name)}<div style="flex:1"><b>Ваш запис у реєстрі · ${esc(mine.certNo)}</b><small>${mine.type === 'private' ? `Ліцензія діє до ${fmtD(mine.expires)}` : esc(mine.rank)} · мед. картка до ${fmtD(mine.med)}</small></div><span class="badge ${stat(mine).k}">${esc(stat(mine).t)}</span></div>` : ''}
    <div class="card" style="margin-bottom:16px"><div class="row" style="gap:16px;align-items:flex-start">
      <div style="flex:1;min-width:260px"><div style="font-weight:700;margin-bottom:8px">${ic('shield')} Швидка перевірка</div>
        <form class="row" id="regCheck" style="flex-wrap:nowrap"><input class="inp" name="q" placeholder="Static ID або № документа — напр. 12208 чи ЛПА-0011" autocomplete="off"><button class="btn primary">Перевірити</button></form>
        <div id="regCheckRes" style="margin-top:10px"></div></div>
      <div class="hint" style="flex:1;min-width:260px">${ic('info')}<div>Адвокат зобов’язаний пред’явити посвідчення або ліцензію (ст. 12). Перевірити його можна тут або командою <b>/адвокат перевірити</b> в Discord.${can.contacts() ? '' : ' <b>Контакти адвокатів бачать лише авторизовані посадові особи.</b>'}</div></div>
    </div></div>
    <div class="row" style="justify-content:space-between;margin-bottom:12px">
      <div class="tabs">${[['all', 'Усі'], ['state', 'Державні'], ['private', 'Приватні']].map(([k, t]) => `<button class="${regUI.tab === k ? 'on' : ''}" data-act="regtab" data-v="${k}">${t}<b>${cnt(k)}</b></button>`).join('')}</div>
      <div class="row"><div class="chips">${[['all', 'Усі статуси'], ['ok', 'Діючі'], ['warn', 'Призупинені / увага'], ['bad', 'Недійсні']].map(([k, t]) => `<button class="chip ${regUI.f === k ? 'on' : ''}" data-act="regf" data-v="${k}">${t}</button>`).join('')}</div>
      <div class="search" style="width:260px">${ic('search')}<input class="inp" id="regQ" placeholder="Пошук: ім’я, ID, №" value="${esc(regUI.q)}"></div></div>
    </div>
    <div class="card pad0"><div class="tbl-wrap" id="regList"></div></div>`;
  },
  mount() {
    this.list();
    $('#regQ').oninput = e => { regUI.q = e.target.value; this.list(); };
    $('#regCheck').onsubmit = e => { e.preventDefault(); $('#regCheckRes').innerHTML = checkResult(e.target.q.value); };
  },
  list() {
    const q = regUI.q.trim().toLowerCase().replace(/^#/, '');
    const rows = S.advocates.filter(a => (regUI.tab === 'all' || a.type === regUI.tab) && (regUI.f === 'all' || stat(a).k === regUI.f || (regUI.f === 'bad' && stat(a).k === 'mut'))
      && (!q || a.name.toLowerCase().includes(q) || a.staticId.includes(q) || a.certNo.toLowerCase().includes(q)))
      .sort((x, y) => (x.type === y.type ? 0 : x.type === 'state' ? -1 : 1) || RANKS.indexOf(x.rank) - RANKS.indexOf(y.rank) || x.name.localeCompare(y.name));
    const c = can.contacts(); const mine = myAdv();
    $('#regList').innerHTML = rows.length ? `<table class="tbl"><thead><tr><th>Адвокат</th><th>Тип / посада</th><th>Документ</th><th>Діє до</th><th>Мед. картка</th><th>Статус</th></tr></thead><tbody>
    ${rows.map(a => { const s = stat(a); return `<tr class="click ${mine && mine.id === a.id ? 'mine' : ''}" data-act="adv" data-id="${a.id}">
      <td><div class="who">${ava(a.name)}<div><b>${esc(a.name)}${mine && mine.id === a.id ? ' <span class="tag">ви</span>' : ''}</b><small>#${esc(a.staticId)} · ${c ? esc(a.phone) : '<span class="faint">контакти приховано</span>'}</small></div></div></td>
      <td>${a.type === 'state' ? `<b>${esc(a.rank)}</b><div class="muted" style="font-size:12px">Колегія Адвокатів</div>` : `<b>Приватний</b><div class="muted" style="font-size:12px">Ліцензія Мін’юсту</div>`}</td>
      <td class="mono">${esc(a.certNo)}</td>
      <td>${a.type === 'private' ? `<span style="color:${a.expires < Date.now() ? 'var(--bad)' : 'inherit'}">${fmtD(a.expires)}</span>` : '<span class="muted">на час служби</span>'}</td>
      <td>${c ? `<span style="color:${a.med < Date.now() ? 'var(--warn)' : 'inherit'}">${fmtD(a.med)}</span>` : '<span class="faint">—</span>'}</td>
      <td><span class="badge ${s.k}">${esc(s.t)}</span></td></tr>`; }).join('')}</tbody></table>` : `<div class="empty">Нічого не знайдено</div>`;
  },
};
function advModal(id) {
  const a = advById(id); if (!a) return;
  const s = stat(a); const p = me(); const c = can.contacts();
  const mineRec = myAdv() && myAdv().id === a.id;
  const hist = S.log.filter(l => l.ev && l.ev.ref === a.id).slice(0, 6);
  const acts = [];
  if (can.manage() && a.type === 'private' && a.status !== 'annulled') acts.push(`<button class="btn sm ok" data-act="renew" data-id="${a.id}">🔁 Продовжити ліцензію</button>`);
  if (can.manage() && a.status !== 'annulled' && a.status !== 'resigned') acts.push(a.status === 'suspended' && a.suspendedUntil > Date.now() ? `<button class="btn sm" data-act="unsusp" data-id="${a.id}">▶️ Зняти призупинення</button>` : `<button class="btn sm" data-act="susp" data-id="${a.id}">⏸ Призупинити</button>`);
  if ((can.manage() || (can.state() && a.type === 'state')) && a.status !== 'annulled') acts.push(`<button class="btn sm" data-act="med" data-id="${a.id}">🩺 Оновити мед. картку</button>`);
  if (can.annul() && a.status !== 'annulled' && a.status !== 'resigned') acts.push(`<button class="btn sm danger" data-act="annul" data-id="${a.id}">❌ Анулювати${me().reg === 'court' ? ' (рішення суду)' : ''}</button>`);
  const docs = [];
  if (p.docs.includes('ВИТ')) docs.push(`<button class="btn sm" data-act="mkdoc" data-t="ВИТ" data-id="${a.id}">📄 Витяг з реєстру</button>`);
  if (p.docs.includes('ЛПА') && a.type === 'private') docs.push(`<button class="btn sm" data-act="mkdoc" data-t="ЛПА" data-id="${a.id}">🪪 Бланк ліцензії</button>`);
  if (p.docs.includes('СВД') && a.type === 'state') docs.push(`<button class="btn sm" data-act="mkdoc" data-t="СВД" data-id="${a.id}">🪪 Службове свідоцтво</button>`);
  if (p.docs.includes('НАК')) docs.push(`<button class="btn sm" data-act="mkdoc" data-t="НАК" data-k="${a.status === 'annulled' ? 'annul' : a.status === 'suspended' ? 'suspend' : a.type === 'private' ? 'license' : 'appoint'}" data-id="${a.id}">📜 Наказ щодо адвоката</button>`);
  if (p.docs.includes('РОЗ') && can.state() && a.type === 'state') docs.push(`<button class="btn sm" data-act="mkdoc" data-t="РОЗ" data-k="appoint" data-id="${a.id}">📜 Розпорядження про призначення</button>`);
  modal(`<div class="modal-h">${ava(a.name, 44)}<div style="flex:1;min-width:0"><h2>${esc(a.name)}</h2><div class="muted" style="font-size:13px">${esc(typeLabel(a))} · #${esc(a.staticId)}${mineRec ? ' · це ви' : ''}</div></div><span class="badge ${s.k}">${esc(s.t)}</span><button class="icon-btn" data-act="close">${ic('x')}</button></div>
  <div class="modal-b col" style="gap:16px">
    ${!s.ok ? `<div class="res ${s.k === 'warn' ? 'warn' : 'bad'}"><span class="big">⚠️</span><div><b>Немає права на практику</b><small>${esc(s.why)}</small></div></div>` : ''}
    <dl class="kv">
      <dt>${a.type === 'state' ? 'Службове свідоцтво' : 'Ліцензія'}</dt><dd class="mono">${esc(a.certNo)}</dd>
      <dt>Реєстр</dt><dd>${a.type === 'state' ? 'Державних адвокатів (ст. 9.2)' : 'Приватних адвокатів (ст. 9.3)'}</dd>
      <dt>Дата видачі</dt><dd>${fmtD(a.issued)}</dd>
      <dt>Діє до</dt><dd>${a.type === 'private' ? fmtD(a.expires) + ' · 1 календарний місяць' : 'на час служби'}</dd>
      ${c ? `<dt>Мед. картка до</dt><dd>${fmtD(a.med)}</dd><dt>Телефон</dt><dd>${esc(a.phone || '—')}</dd><dt>Discord</dt><dd>${a.discord ? '@' + esc(a.discord) : '—'}</dd><dt>Справ</dt><dd>${a.cases}</dd>` : `<dt>Контакти</dt><dd class="muted">доступні лише авторизованим посадовим особам</dd>`}
      ${a.note && c ? `<dt>Примітка</dt><dd>${esc(a.note)}</dd>` : ''}
    </dl>
    ${hist.length && c ? `<div><div style="font-weight:700;margin-bottom:4px">Історія</div><div class="feed">${hist.map(feedItem).join('')}</div></div>` : ''}
    ${acts.length ? `<div><div style="font-weight:700;margin-bottom:8px">Дії (${esc(p.short)})</div><div class="row" style="gap:8px">${acts.join('')}</div></div>` : ''}
    ${docs.length ? `<div><div style="font-weight:700;margin-bottom:8px">Сформувати документ</div><div class="row" style="gap:8px">${docs.join('')}</div></div>` : ''}
    ${!acts.length && !docs.length ? `<div class="muted" style="font-size:12.5px">${ic('info', 14)} Роль «${esc(p.short)}» має доступ лише на перегляд.</div>` : ''}
  </div>`, 'wide');
}
function newAdvModal(type) {
  const priv = type === 'private';
  if (priv ? !can.manage() : !can.state()) { toast('<b>Немає прав для цієї дії</b>', 'bad'); return; }
  const next = nextCert(type);
  modal(`<div class="modal-h"><h2>${priv ? 'Видача ліцензії приватного адвоката' : 'Призначення державного адвоката'}</h2><button class="icon-btn" data-act="close">${ic('x')}</button></div>
  <form class="modal-b col" id="advForm" style="gap:14px">
    <div class="grid g2" style="gap:12px">
      <label class="field"><span>Ім’я та прізвище (як у паспорті)</span><input class="inp" name="name" required placeholder="Name Surname"></label>
      <label class="field"><span>Static ID</span><input class="inp" name="staticId" required inputmode="numeric" pattern="\\d{3,7}" placeholder="12345"></label>
      <label class="field"><span>Телефон</span><input class="inp" name="phone" placeholder="555-0000"></label>
      <label class="field"><span>Discord</span><input class="inp" name="discord" placeholder="username"></label>
      ${priv ? '' : `<label class="field"><span>Посада</span><select class="inp" name="rank">${RANKS.slice(1).reverse().map(r => `<option>${r}</option>`).join('')}</select></label>`}
      <label class="field"><span>Мед. картка дійсна до</span><input class="inp" type="date" name="med" required value="${isoDay(Date.now() + 14 * DAY)}"></label>
    </div>
    <div class="req"><div style="font-weight:700;font-size:13px">Вимоги ст. 7.1 ${priv ? 'та 8.4' : ''}</div>
      ${['Повнолітній громадянин штату', 'Має юридичну освіту', 'Немає судимості, відкритих справ і розшуку', 'Кваліфікаційний іспит складено (Голова Колегії + представник Мін’юсту)', ...(priv ? [`Сплачено збір за ліцензію ${money(50000)}`] : [])].map(t => `<label><input type="checkbox" required> ${t}</label>`).join('')}
    </div>
    <div class="row muted" style="font-size:13px">Буде присвоєно номер <b class="mono" style="color:var(--text)">${next}</b>${priv ? ` · дійсна до <b style="color:var(--text)">${fmtD(addMonth(Date.now()))}</b>` : ''}</div>
    ${me().docs.length ? `<label class="row" style="font-size:13.5px;gap:8px;cursor:pointer"><input type="checkbox" name="mk" checked style="accent-color:var(--accent)"> Одразу відкрити ${priv ? 'наказ' : 'розпорядження'} у конструкторі</label>` : ''}
  </form>
  <div class="modal-f"><button class="btn ghost" data-act="close">Скасувати</button><button class="btn primary" id="advSubmit">${priv ? 'Видати ліцензію' : 'Призначити'}</button></div>`, 'wide');
  $('#advSubmit').onclick = () => { const f = $('#advForm'); if (!f.reportValidity()) return; f.requestSubmit(); };
  $('#advForm').onsubmit = e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const sid = String(fd.get('staticId')).trim();
    if (S.advocates.some(a => a.staticId === sid && a.status !== 'annulled')) { toast('<b>Цей static ID вже є в реєстрі</b>', 'bad'); return; }
    const now = Date.now();
    const a = { id: uid(), name: String(fd.get('name')).trim(), staticId: sid, type, rank: priv ? null : fd.get('rank'), certNo: nextCert(type), issued: now, expires: priv ? addMonth(now) : null, med: parseDay(fd.get('med')), phone: String(fd.get('phone') || ''), discord: String(fd.get('discord') || ''), status: 'active', cases: 0, note: '', suspendedUntil: null, annulReason: '' };
    S.advocates.push(a);
    closeModal(true);
    emit({ k: priv ? 'lic_new' : 'appoint', ref: a.id }, priv ? `Видано ліцензію ${a.certNo} — ${a.name}` : `Призначено державного адвоката ${a.certNo} — ${a.name}`, priv ? '🪪' : '🎖');
    const t = priv ? 'НАК' : (me().docs.includes('РОЗ') ? 'РОЗ' : null);
    if (fd.get('mk') && t && me().docs.includes(t)) { S.draft = newDraft(t, S.session, { kind: priv ? 'license' : 'appoint', a }); save(); location.hash = '#docs'; }
    else rerender();
  };
}

/* ---------- архів документів ---------- */
const arcUI = { src: 'portal', t: 'all', q: '' };
const docTitle = d => d.layout === 'cert' ? `${DOC_TYPES[d.type].label} — ${d.cert.holder}` : (plainVars(d.title, d) || d.docName);
function docsTable(list) {
  if (!list.length) return '<div class="empty">Документів ще немає</div>';
  return `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Індекс</th><th>Назва</th><th>Підписав</th><th>Дата</th></tr></thead><tbody>${list.map(d => `<tr class="click" data-act="viewdoc" data-id="${d.id}"><td><span class="tag">${esc(d.type)}</span> <span class="mono">${esc(d.number)}</span></td><td><b>${esc(docTitle(d))}</b><div class="muted" style="font-size:12px">${esc(d.issuer)}</div></td><td>${esc(d.signerName)}<div class="muted" style="font-size:12px">${esc(d.signerPos)}</div></td><td style="white-space:nowrap">${fmtD(parseDay(d.date))}</td></tr>`).join('')}</tbody></table></div>`;
}
PAGES.archive = {
  html() {
    const types = ['all', ...new Set(S.docs.map(d => d.type))];
    return `<div class="sec-h"><div><h1>Державні документи</h1><p>Документи, оприлюднені через портал (з кодом перевірки), і свіжі документи з офіційних тем форуму NG.</p></div>${can.docs() ? `<a class="btn primary" href="#docs">${ic('pen')} Новий документ</a>` : ''}</div>
    <div class="row" style="justify-content:space-between;margin-bottom:12px">
      <div class="tabs"><button class="${arcUI.src === 'portal' ? 'on' : ''}" data-act="arcsrc" data-v="portal">Портал State NG<b>${S.docs.length}</b></button><button class="${arcUI.src === 'forum' ? 'on' : ''}" data-act="arcsrc" data-v="forum">Форум NG<b>${FORUM.items.length}</b></button></div>
      ${arcUI.src === 'portal' ? `<div class="row"><div class="chips">${types.map(t => `<button class="chip ${arcUI.t === t ? 'on' : ''}" data-act="arcf" data-v="${t}">${t === 'all' ? 'Усі' : t}</button>`).join('')}</div>
      <div class="search" style="width:260px">${ic('search')}<input class="inp" id="arcQ" placeholder="Назва, індекс, код" value="${esc(arcUI.q)}"></div></div>` : `<a class="btn sm ghost" href="${FORUM_URL}/forums/33" target="_blank" rel="noopener">Розділ ДВВ на форумі ↗</a>`}
    </div>
    ${arcUI.src === 'portal' ? '<div class="card pad0" id="arcList"></div>' : `<div class="card">${forumGrid(FORUM.items)}</div>`}`;
  },
  mount() { if (arcUI.src !== 'portal') return; this.list(); $('#arcQ').oninput = e => { arcUI.q = e.target.value; this.list(); }; },
  list() {
    const q = arcUI.q.trim().toLowerCase();
    const l = S.docs.filter(d => (arcUI.t === 'all' || d.type === arcUI.t) && (!q || [d.number, docTitle(d), d.code, d.signerName].join(' ').toLowerCase().includes(q)));
    $('#arcList').innerHTML = docsTable(l);
  },
};
function viewDoc(id) {
  const d = S.docs.find(x => x.id === id); if (!d) return;
  const ev = S.log.find(l => l.ev && l.ev.k === 'doc' && l.ev.ref === d.id);
  modal(`<div class="modal-h"><span class="tag">${esc(d.type)}</span><h2>${esc(d.docName)} № ${esc(d.number)}</h2><button class="icon-btn" data-act="close">${ic('x')}</button></div>
  <div class="modal-b"><div class="grid" style="grid-template-columns:minmax(0,1fr) 300px;align-items:start">
    <div id="vwFit"></div>
    <div class="col">
      <dl class="kv" style="grid-template-columns:1fr;gap:2px 0"><dt>Назва</dt><dd style="margin-bottom:8px">${esc(docTitle(d))}</dd><dt>Орган</dt><dd style="margin-bottom:8px">${esc(d.issuer)}</dd><dt>Підписав</dt><dd style="margin-bottom:8px">${esc(d.signerName)} — ${esc(d.signerPos)}</dd><dt>Оприлюднено</dt><dd style="margin-bottom:8px">${fmtDT(d.publishedAt)}</dd><dt>Код перевірки</dt><dd class="mono">${esc(d.code)}</dd></dl>
      <button class="btn primary" data-act="png" data-src="view">${ic('down')} Завантажити PNG</button>
      <button class="btn" data-act="pdf" data-src="view">${ic('down')} Завантажити PDF</button>
      ${me().docs.includes(d.type) ? `<button class="btn" data-act="dupdoc" data-id="${d.id}">${ic('copy')} Створити на основі</button>` : ''}
      <button class="btn ghost" data-act="dcdoc" data-id="${d.id}">${ic('chat')} Як виглядає в Discord</button>
    </div></div></div>`, 'xwide');
  const host = $('#vwFit');
  host.innerHTML = paperWrap(d, false, 'vwPaper');
  fitPaper(host);
}

/* ======================= Конструктор документів ======================= */
function sampleText(type, ctx, P) {
  const a = ctx.a;
  const av = a ? [{ k: 'holder', v: a.name }, { k: 'static_id', v: a.staticId }, { k: 'cert_no', v: a.certNo }] : [];
  const org = (P.org || '');
  if (type === 'НАК') {
    if (ctx.kind === 'license') return { title: 'Про видачу ліцензії на заняття приватною адвокатською діяльністю', preamble: `відповідно до статей 7–9 ${ADV_LAW}, за результатами кваліфікаційного іспиту та на підставі сплаченого збору,`, items: ['Видати {{holder}} (static ID {{static_id}}) ліцензію на заняття приватною адвокатською діяльністю № **{{cert_no}}** строком на один календарний місяць — до {{until}} включно.', 'Внести відомості до Реєстру приватних адвокатів штату NG.', 'Контроль за виконанням цього наказу залишаю за собою.'], vars: [...av, { k: 'until', v: a && a.expires ? fmtD(a.expires) : '' }] };
    if (ctx.kind === 'appoint') return { title: 'Про внесення до Реєстру державних адвокатів', preamble: `відповідно до статей 5, 8.3 та 9.2 ${ADV_LAW}, за поданням Голови Колегії Адвокатів,`, items: ['Внести {{holder}} (static ID {{static_id}}) до Реєстру державних адвокатів штату NG на посаді «{{rank}}».', 'Зареєструвати службове свідоцтво № **{{cert_no}}**.', 'Контроль за виконанням цього наказу залишаю за собою.'], vars: [...av, { k: 'rank', v: a ? a.rank || 'Адвокат' : '' }] };
    if (ctx.kind === 'suspend') return { title: 'Про призупинення права на заняття адвокатською діяльністю', preamble: `відповідно до статей 10.1 та 27 ${ADV_LAW}, на підставі вмотивованого подання Голови Колегії Адвокатів,`, items: ['Призупинити право {{holder}} (static ID {{static_id}}) на заняття адвокатською діяльністю на строк {{days}} діб — до {{until}} у зв’язку з: {{reason}}.', 'Ліцензію/свідоцтво № {{cert_no}} вважати недійсним на час призупинення.', 'Наказ може бути оскаржено Міністру юстиції протягом 24 годин або до Суду першої інстанції протягом 48 годин (ст. 27.4).'], vars: [...av, { k: 'days', v: String(ctx.days || 7) }, { k: 'until', v: a && a.suspendedUntil ? fmtD(a.suspendedUntil) : '' }, { k: 'reason', v: String(ctx.reason || (a && a.note) || '').toLowerCase() }] };
    if (ctx.kind === 'annul') return { title: 'Про виключення з Реєстру адвокатів', preamble: `відповідно до статей 10.2, 10.3 та 27.3 ${ADV_LAW},`, items: ['Виключити {{holder}} (static ID {{static_id}}) з Реєстру адвокатів штату NG, документ № {{cert_no}} анулювати. Підстава: {{reason}}.', 'Внести зміни до реєстру протягом 12 годин.', 'Контроль за виконанням цього наказу залишаю за собою.'], vars: [...av, { k: 'reason', v: a ? a.annulReason : '' }] };
    if (ctx.kind === 'renew') return { title: 'Про продовження строку дії ліцензії', preamble: `відповідно до статті 8.6 ${ADV_LAW}, за наявності підтвердження оплати, дійсної медичної картки та відсутності судимостей,`, items: ['Продовжити строк дії ліцензії № {{cert_no}} {{holder}} (static ID {{static_id}}) до {{until}}.', 'Внести зміни до Реєстру приватних адвокатів штату NG.'], vars: [...av, { k: 'until', v: a && a.expires ? fmtD(a.expires) : '' }] };
    return { title: 'Про проведення кваліфікаційного іспиту на набуття статусу адвоката', preamble: `відповідно до статей 7 та 8 ${ADV_LAW},`, items: ['Провести кваліфікаційний іспит для кандидатів на набуття статусу адвоката **{{exam_date}}** о {{time_from}}.', 'Склад комісії: Голова Колегії Адвокатів та представник Міністерства юстиції.', 'Кандидатам мати при собі паспорт і дійсну медичну картку.', 'Контроль за виконанням цього наказу залишаю за собою.'], vars: [{ k: 'exam_date', v: '' }, { k: 'time_from', v: '' }] };
  }
  if (type === 'РОЗ') {
    if (org.includes('КОЛЕГІЯ')) {
      if (ctx.kind === 'appoint') return { title: 'Про призначення на посаду державного адвоката', preamble: `відповідно до статей 5 та 8.3 ${ADV_LAW},`, items: ['Призначити {{holder}} (static ID {{static_id}}) на посаду «{{rank}}» Колегії Адвокатів штату NG.', 'Видати службове свідоцтво № **{{cert_no}}**.', 'Направити подання до Міністерства юстиції для внесення відомостей до Реєстру державних адвокатів.'], vars: [...av, { k: 'rank', v: a ? a.rank || 'Адвокат' : '' }] };
      return { title: 'Про затвердження графіка чергувань державних адвокатів', preamble: `з метою забезпечення цілодобової первинної правової допомоги, відповідно до статті 4.3 ${ADV_LAW},`, items: ['Затвердити графік чергувань державних адвокатів на період з {{time_from}} по {{time_to}}.', 'Черговим адвокатам відмічатися на порталі State NG на початку та в кінці зміни.', 'Заступнику Голови Колегії Адвокатів щоденно контролювати дотримання графіка.', 'Контроль за виконанням цього розпорядження залишаю за собою.'], vars: [{ k: 'time_from', v: '13.12.2026' }, { k: 'time_to', v: '19.12.2026' }] };
    }
    return { title: 'Про запровадження електронного Реєстру адвокатів на порталі State NG', preamble: 'з метою прозорого обліку адвокатів та оперативної перевірки їхніх повноважень,', items: ['Міністерству юстиції вести Реєстр державних і приватних адвокатів в електронній формі на порталі State NG.', 'Апарату Уряду забезпечити інтеграцію порталу з Discord-сервером ДВВ.', 'Керівникам державних органів довести це розпорядження до відома особового складу.'], vars: [] };
  }
  if (type === 'ПКМ') return { title: 'Про затвердження Порядку публікації державних документів на порталі State NG', preamble: 'відповідно до статті 21.4 Закону штату NG «Про ДВВ та Кабінет Міністрів» та статей 53–55 Закону штату NG «Про державні документи»,', items: ['Затвердити Порядок публікації державних документів на порталі State NG.', 'Установити, що документ вважається оприлюдненим з моменту його публікації на порталі із зазначенням службової позначки.', 'Міністерству юстиції забезпечити облік оприлюднених документів.'], vars: [] };
  if (type === 'УКЗ') return { title: 'Про помилування', preamble: 'керуючись статтею 7 Закону штату NG «Про ДВВ та Кабінет Міністрів», розглянувши клопотання про помилування,', items: ['Помилувати громадянина штату NG {{holder}} (static ID {{static_id}}), звільнивши від подальшого відбування покарання.', 'Державній виправній колонії виконати цей Указ невідкладно.'], vars: [{ k: 'holder', v: '' }, { k: 'static_id', v: '' }] };
  if (type === 'ВИТ') return { title: 'з Реєстру адвокатів штату NG', preamble: `Станом на ${fmtDT(Date.now())} у Реєстрі адвокатів штату NG містяться такі відомості:`, items: [], table: a ? [['Прізвище, ім’я', a.name], ['Static ID', '#' + a.staticId], ['Реєстр', a.type === 'state' ? 'Реєстр державних адвокатів' : 'Реєстр приватних адвокатів'], [a.type === 'state' ? 'Службове свідоцтво' : 'Ліцензія', a.certNo], ['Посада / форма практики', typeLabel(a)], ['Дата видачі', fmtD(a.issued)], ['Діє до', a.type === 'private' ? fmtD(a.expires) : 'на час проходження служби'], ['Статус', stat(a).t]] : [['Прізвище, ім’я', '—'], ['Static ID', '—'], ['Статус', '—']], force: 'Витяг сформовано автоматично з електронного реєстру. Чинний на момент формування.', vars: [] };
  if (type === 'ЛПА') return { cert: { holder: a ? a.name : 'Name Surname', staticId: a ? a.staticId : '00000', from: isoDay(a ? a.issued : Date.now()), to: isoDay(a && a.expires ? a.expires : addMonth(Date.now())), basis: 'ст. 8.4–8.7, 9.3 ' + ADV_LAW, fee: money(50000), rank: '' }, number: a ? a.certNo : nextCert('private'), vars: [] };
  if (type === 'СВД') return { cert: { holder: a ? a.name : 'Name Surname', staticId: a ? a.staticId : '00000', from: isoDay(a ? a.issued : Date.now()), to: '', basis: 'ст. 5, 8.3, 9.2 ' + ADV_LAW, fee: 'безоплатно (ст. 8.3)', rank: a ? (a.rank || 'Адвокат') : 'Адвокат' }, number: a ? a.certNo : nextCert('state'), vars: [] };
  if (type === 'ПОСТ') return { title: 'Про витребування запису з бодікамери', preamble: 'відповідно до статей 9 та 12 Закону штату NG «Про органи прокуратури», в межах {{basis}},', items: [
    'Витребувати у співробітника {{addressee_unit}} {{addressee_name}} з номером службового жетона {{addressee_badge}} запис із бодікамери за період з __{{time_from}}__ по __{{time_to}}__ __{{event_date}}__ року.',
    'Надати запис протягом {{deadline}} годин з моменту публікації цієї постанови через {{channel}}.',
    'Зобов’язати керівництво {{addressee_unit}} забезпечити збереження запису до завершення перевірки.',
    'Забезпечити можливість перегляду та завантаження відеозапису.',
    'У разі відсутності запису надати письмове пояснення в той самий строк.',
    'Копію постанови направити співробітнику з жетоном {{addressee_badge}}.',
    'Контроль за виконанням Постанови залишаю за собою.'],
    vars: [{ k: 'addressee_name', v: 'Ivan Petrenko' }, { k: 'addressee_unit', v: 'НПУ' }, { k: 'addressee_badge', v: '0417' }, { k: 'basis', v: 'кримінального провадження № 12-044' }, { k: 'time_from', v: '' }, { k: 'time_to', v: '' }, { k: 'event_date', v: '' }, { k: 'deadline', v: '24' }, { k: 'channel', v: 'офіційну пошту Офісу Генпрокурора' }], fs: 14.5 };
  if (type === 'ПРП') return { title: 'Про усунення порушень законодавства', preamble: 'відповідно до статей 8 та 10 Закону штату NG «Про органи прокуратури», за результатами перевірки щодо співробітника {{addressee_unit}} {{addressee_name}} (static ID {{addressee_static}}, жетон № {{addressee_badge}}),', items: ['Усунути виявлене порушення: {{violation}}.', 'Керівництву {{addressee_unit}} провести службову перевірку щодо співробітника {{addressee_name}}.', 'Про вжиті заходи письмово повідомити Офіс Генерального прокурора протягом {{deadline}} годин.', 'Невиконання вимог цього припису тягне відповідальність згідно з чинним законодавством штату NG.'], vars: [{ k: 'addressee_name', v: 'Ivan Petrenko' }, { k: 'addressee_unit', v: 'НПУ' }, { k: 'addressee_static', v: '16020' }, { k: 'addressee_badge', v: '0417' }, { k: 'violation', v: 'недопуск адвоката до затриманої особи (ст. 18–19 Закону про адвокатуру)' }, { k: 'deadline', v: '48' }] };
  if (type === 'ЗАП') return { title: 'Про надання інформації', preamble: 'відповідно до статті 9 Закону штату NG «Про органи прокуратури», в межах {{basis}},', items: ['Надати Офісу Генерального прокурора відомості щодо {{addressee_name}} (static ID {{static_id}}): службові рапорти, протоколи затримання та записи бодікамер за {{event_date}}.', 'Відповідь надати протягом {{deadline}} годин з моменту публікації цього запиту.'], vars: [{ k: 'basis', v: 'кримінального провадження № 12-051' }, { k: 'addressee_name', v: '' }, { k: 'static_id', v: '' }, { k: 'event_date', v: '' }, { k: 'deadline', v: '24' }] };
  if (type === 'УХВ') return { title: 'Про надання дозволу на проведення обшуку', preamble: 'розглянувши клопотання Офісу Генерального прокурора в межах {{basis}}, керуючись Процесуальним кодексом штату NG,', items: ['Надати дозвіл на проведення обшуку за адресою: {{address}}.', 'Строк дії дозволу — {{deadline}} годин з моменту публікації ухвали.', 'Ухвала може бути оскаржена в установленому законом порядку.'], vars: [{ k: 'basis', v: 'кримінального провадження № 12-044' }, { k: 'address', v: '' }, { k: 'deadline', v: '24' }] };
  return { vars: [] };
}
function nextNumber(type) {
  if (type === 'ЛПА') return nextCert('private');
  if (type === 'СВД') return nextCert('state');
  const n = Math.max(0, ...S.docs.filter(d => d.type === type).map(d => parseInt((String(d.number).match(/\d+/) || ['0'])[0], 10) || 0)) + 1;
  return `${pad(n, 4)}-NG`;
}
const vcode = () => Array.from({ length: 3 }, () => Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X')).join('-');
function newDraft(type, pkey, ctx = {}) {
  const P = PROFILES[pkey] || PROFILES.minister;
  const T = DOC_TYPES[type];
  const d = { id: uid(), type, owner: pkey, layout: T.layout, style: 'ng', issuerTop: P.top || TOP_DVV, issuer: T.issuer || P.org || '', docName: T.docName, number: '', date: isoDay(Date.now()), place: 'м. Лос-Сантос, Капітолій', classif: 'ОФІЦІЙНИЙ', title: '', preamble: '', keyword: T.keyword || '', items: [''], table: null, validity: '', force: `${T.ft || 'Цей документ'} набуває чинності з моменту публікації.`, signerPos: P.pos, signerName: P.name, fs: 15, code: vcode(), cert: null, vars: [], stamps: [], status: 'draft', ping: (P.ping || []).slice() };
  if (type === 'СВД' || type === 'ЛПА') d.force = '';
  Object.assign(d, sampleText(type, ctx, P));
  if (!d.number) d.number = nextNumber(type);
  // набрання чинності — останнім пунктом, як у документах на форумі
  if (d.layout === 'order' && type !== 'ВИТ') { d.items = (d.items || []).filter(x => x.trim()); if (!d.items.some(x => /(набуває|набирає) чинності/i.test(x))) d.items.push(`${T.ft || 'Цей документ'} набуває чинності з моменту публікації.`); if (!d.items.length) d.items = ['']; d.force = ''; }
  d.vars = (d.vars || []).map(v => ({ k: v.k, v: v.v || '' }));
  syncVars(d);
  d.stamps = defaultStamps(d);
  return d;
}
function defaultStamps(d) {
  const T = DOC_TYPES[d.type]; const P = PROFILES[d.owner] || {};
  if (d.layout === 'cert') return [
    { id: uid(), kind: T.seal, x: 150, y: 846, w: 156, rot: -11, op: 0.9, seed: 3 },
    { id: uid(), kind: 'sign', x: 322, y: 870, w: 168, rot: -4, op: 1, seed: 1 },
  ];
  if ((d.style || 'ng') === 'ng') return [
    { id: uid(), kind: T.pseal || P.seal || T.seal, x: 70, y: 946, w: 150, rot: 0, op: 0.95, seed: 4 },
    { id: uid(), kind: 'sign', x: 506, y: 886, w: 200, rot: -2, op: 1, seed: 1 },
  ];
  return [
    { id: uid(), kind: T.seal, x: 108, y: 878, w: 148, rot: -9, op: 0.9, seed: 7 },
    { id: uid(), kind: 'sign', x: 336, y: 866, w: 168, rot: -4, op: 1, seed: 1 },
  ];
}
function usedVars(d) {
  const set = new Set();
  [d.title, d.preamble, d.validity, d.force, ...(d.items || [])].forEach(s => String(s || '').replace(VAR_RE, (m, k) => { set.add(k); return m; }));
  return [...set];
}
function syncVars(d) {
  d.vars = d.vars || [];
  for (const k of usedVars(d)) if (!d.vars.some(v => v.k === k)) d.vars.push({ k, v: '' });
}
function ensureDraft() {
  const p = me();
  if (!p.docs.length) return;
  if (!S.draft || S.draft.owner !== S.session || !p.docs.includes(S.draft.type) || !DOC_TYPES[S.draft.type]) S.draft = newDraft(p.docs[0], S.session);
  S.draft.date = isoDay(Date.now()); // дата — завжди сьогоднішня
  S.draft.signerName = p.name; S.draft.signerPos = p.pos; // підписант — з профілю
}

let consZoom = 0;
const ZOOMS = [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.6];
let selStamp = null, consScale = 1, consTab = 'paper', itemEdit = -1, lastSink = null, dragFrom = -1;
const D = () => S.draft;
PAGES.docs = {
  html() {
    ensureDraft();
    const d = D();
    return `<div class="sec-h"><div><h1>Конструктор документів</h1><p>Бланк — як у документах на форумі NG, реквізити — за ${lawLink('docs', 'Законом про державні документи')} (ст. 5.1, 54). Дата й підписант підтягуються автоматично з профілю.</p></div>
      <div class="row"><button class="btn ghost" data-act="resetDraft">${ic('reset')} Новий бланк</button></div></div>
    <div class="cons"><div class="cons-form" id="consForm">${consForm(d)}</div>
      <div class="stage"><div class="stage-bar">
        <div class="tabs">${[['paper', 'Аркуш A4'], ['discord', 'Discord'], ['forum', 'Форум (BBCode)']].map(([k, t]) => `<button class="${consTab === k ? 'on' : ''}" data-act="ctab" data-v="${k}">${t}</button>`).join('')}</div>
        <div class="zoomctl" id="zoomCtl"><button data-act="czoom" data-d="-1" title="Зменшити">−</button><button data-act="czoom" data-d="0" class="zl" title="Вмістити по ширині">Вмістити</button><button data-act="czoom" data-d="1" title="Збільшити">+</button></div>
        <div class="row" style="gap:8px"><button class="btn sm" data-act="pdf" data-src="cons">${ic('down', 16)} PDF</button><button class="btn sm" data-act="png" data-src="cons">${ic('down', 16)} PNG</button>
        <button class="btn sm primary" data-act="publish">${ic('send', 16)} Оприлюднити</button></div></div>
        <div id="consOver"></div>
        <div id="consStage"></div>
        <div class="row muted" style="font-size:12px;margin-top:14px;justify-content:center;gap:14px" id="consKeys">Клік по печатці — виділити · <span><span class="kbd">←↑→↓</span> зсув (Shift ×10)</span> <span><span class="kbd">[</span> <span class="kbd">]</span> поворот</span> <span><span class="kbd">Del</span> видалити</span></div>
      </div></div>`;
  },
  mount() { renderStage(); bindForm(); },
};
function varChips(d) {
  return `<div class="vars-hint">Поля (клацніть, щоб вставити в текст): ${d.vars.map(v => `<button class="vchip ${v.v ? 'set' : ''}" data-act="insVar" data-k="${v.k}" title="${esc(varLabel(v.k))}${v.v ? ' = ' + esc(v.v) : ' — не заповнено'}">${esc(varLabel(v.k))}</button>`).join('')}${d.vars.length ? ' · ' : ''}<code>**жирний**</code> · <code>__підкреслений__</code></div>`;
}
const prevHTML = s => esc(s).replace(/\{\{([A-Za-z_]\w*)\}\}/g, (m, k) => { const v = varVal(D && S && S.draft ? S.draft : null, k); return v ? `<span class="vk set">${esc(v)}</span>` : `<span class="vk">‹${esc(varLabel(k))}›</span>`; }).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') || '<span class="faint">порожній пункт</span>';
function itemsHTML(d) {
  return `<div class="its" id="its">${d.items.map((it, i) => i === itemEdit
    ? `<div class="it open" data-i="${i}"><span class="grip">⋮⋮</span><b>${i + 1}.</b><div class="it-ed"><textarea class="inp grow" data-it="${i}" data-sink rows="3">${esc(it)}</textarea>
        <div class="it-ctl"><button class="btn sm ghost" data-act="itUp" data-i="${i}" ${i ? '' : 'disabled'}>↑</button><button class="btn sm ghost" data-act="itDn" data-i="${i}" ${i < d.items.length - 1 ? '' : 'disabled'}>↓</button><button class="btn sm ghost" data-act="itDup" data-i="${i}">${ic('copy', 14)} Дублювати</button><span style="flex:1"></span><button class="btn sm danger" data-act="itDel" data-i="${i}">Видалити</button><button class="btn sm primary" data-act="itDone">✓ Готово</button></div></div></div>`
    : `<div class="it" draggable="true" data-i="${i}"><span class="grip" title="Перетягніть">⋮⋮</span><b>${i + 1}.</b><span class="it-txt" data-act="itEdit" data-i="${i}">${prevHTML(it)}</span><button class="it-ic" data-act="itEdit" data-i="${i}" title="Редагувати">✎</button><button class="it-ic del" data-act="itDel" data-i="${i}" title="Видалити">✕</button></div>`).join('')}</div>
    <div class="row" style="gap:14px;margin-top:8px"><button class="link-btn" data-act="itAdd">+ Додати пункт</button><button class="link-btn" data-act="itLib">+ Додати пункт з бібліотеки</button></div>
    ${varChips(d)}`;
}
function consForm(d) {
  const p = me();
  const f = (k, label, extra = '') => `<label class="field"><span>${label}</span><input class="inp" data-f="${k}" value="${esc(d[k])}" ${extra}></label>`;
  const fillable = ['ВИТ', 'ЛПА', 'СВД', 'НАК'].includes(d.type) || (d.type === 'РОЗ' && (d.issuer || '').includes('КОЛЕГІЯ'));
  const advOpts = `<option value="">— обрати з реєстру —</option>${S.advocates.filter(a => d.type === 'ЛПА' ? a.type === 'private' : d.type === 'СВД' || d.type === 'РОЗ' ? a.type === 'state' : true).map(a => `<option value="${a.id}">${esc(a.name)} · ${esc(a.certNo)}</option>`).join('')}`;
  const sel = d.stamps.find(s => s.id === selStamp);
  const unused = new Set(d.vars.map(v => v.k)); usedVars(d).forEach(k => unused.delete(k));
  return `
  <div class="card cf"><div class="cf-h">Тип документа <span class="muted">доступно для «${esc(p.short)}»</span></div>
    <div class="types">${p.docs.map(k => `<button class="${d.type === k ? 'on' : ''}" data-act="dtype" data-v="${k}"><span class="tag">${k}</span>${DOC_TYPES[k].label}</button>`).join('')}</div>
    ${fillable ? `<label class="field" style="margin-top:12px"><span>Заповнити з реєстру адвокатів</span><select class="inp" id="fillAdv">${advOpts}</select></label>` : ''}
  </div>
  ${d.layout === 'order' ? `<div class="card cf fields-card" id="varsCard">${varsCardHTML(d)}</div>` : ''}
  <div class="card cf"><div class="cf-h">Реквізити</div><div class="col" style="gap:10px">
    <div class="signer">${ava(p.name, 40)}<div style="flex:1;min-width:0"><b>${esc(p.name)}</b><small>${esc(p.pos)}</small></div><span class="lock">${ic('shield', 14)} з профілю</span></div>
    <div class="grid g2" style="gap:10px">
      <div class="field"><span>Орган</span><div class="ro">${esc(d.issuer)}</div></div>
      <div class="field"><span>Дата</span><div class="ro">${esc(dateWords(d.date))} <em>авто</em></div></div>
    </div>
    <div class="grid g3" style="gap:10px">${f('docName', 'Назва документа')}${f('number', 'Реєстраційний індекс')}${d.layout === 'order' ? f('classif', 'Класифікація') : `<div class="field"><span>Код перевірки</span><div class="ro mono">${esc(d.code)}</div></div>`}</div>
    ${d.layout === 'order' ? `<div class="grid g2" style="gap:10px">${f('place', 'Місце видачі')}<div class="field"><span>Оформлення</span><div class="tabs" style="display:flex"><button style="flex:1" class="${(d.style || 'ng') === 'ng' ? 'on' : ''}" data-act="dstyle" data-v="ng">Як на форумі</button><button style="flex:1" class="${d.style === 'classic' ? 'on' : ''}" data-act="dstyle" data-v="classic">Класичний</button></div></div></div>` : ''}
  </div></div>
  ${d.layout === 'order' ? `<div class="card cf"><div class="cf-h">Зміст</div><div class="col" style="gap:12px">
    <label class="field"><span>Заголовок</span><textarea class="inp" data-f="title" data-sink rows="2">${esc(d.title)}</textarea></label>
    <label class="field"><span>${(d.style || 'ng') === 'ng' && d.type !== 'ВИТ' ? (d.type === 'ПКМ' ? 'Підстава (після «Кабінет Міністрів штату NG, …»)' : `Підстава (після «Я, ${esc(p.short)} ${esc(p.name)}, …»)`) : 'Преамбула (підстава)'}</span><textarea class="inp" data-f="preamble" data-sink rows="3">${esc(d.preamble)}</textarea></label>
    ${d.table ? `<div class="field"><span>Таблиця відомостей</span><div class="col" style="gap:6px">${d.table.map((r, i) => `<div class="tblrow"><input class="inp" data-tk="${i}" value="${esc(r[0])}"><textarea class="inp grow" rows="1" data-tv="${i}">${esc(r[1])}</textarea></div>`).join('')}</div></div>` : ''}
    ${f('keyword', 'Розпорядча частина', 'placeholder="напр. наказую:"')}
    <div class="field"><div class="row" style="justify-content:space-between"><span>Пункти</span><small>перетягуйте ⋮⋮ для зміни порядку · клік — редагувати</small></div>${itemsHTML(d)}</div>
    <div class="grid g2" style="gap:10px"><label class="field"><span>Термін дії (якщо є)</span><textarea class="inp grow" rows="1" data-f="validity" data-sink placeholder="напр. 72 години">${esc(d.validity)}</textarea></label><div class="rng" style="align-self:end;padding-bottom:10px"><span>Шрифт</span><input type="range" min="12" max="17" step="0.5" data-f="fs" value="${d.fs}"><output>${d.fs}px</output></div></div>
    ${d.force ? `<label class="field"><span>Примітка під текстом</span><textarea class="inp" data-f="force" data-sink rows="2">${esc(d.force)}</textarea></label>` : ''}
  </div></div>
` : `<div class="card cf"><div class="cf-h">Дані ${d.type === 'ЛПА' ? 'ліцензії' : 'свідоцтва'}</div><div class="col" style="gap:10px">
    <div class="grid g2" style="gap:10px"><label class="field"><span>Власник</span><input class="inp" data-c="holder" value="${esc(d.cert.holder)}"></label><label class="field"><span>Static ID</span><input class="inp" data-c="staticId" value="${esc(d.cert.staticId)}"></label></div>
    ${d.type === 'СВД' ? `<label class="field"><span>Посада</span><select class="inp" data-c="rank">${RANKS.map(r => `<option ${d.cert.rank === r ? 'selected' : ''}>${r}</option>`).join('')}</select></label>` : ''}
    <div class="grid g2" style="gap:10px"><label class="field"><span>Дата видачі</span><input class="inp" type="date" data-c="from" value="${esc(d.cert.from)}"></label><label class="field"><span>${d.type === 'ЛПА' ? 'Дійсна до' : 'Строк (порожньо — на час служби)'}</span><input class="inp" type="date" data-c="to" value="${esc(d.cert.to)}"></label></div>
    ${d.type === 'ЛПА' ? `<label class="field"><span>Збір</span><input class="inp" data-c="fee" value="${esc(d.cert.fee)}"></label>` : ''}
    <label class="field"><span>Правова підстава</span><textarea class="inp" data-c="basis" rows="2">${esc(d.cert.basis)}</textarea></label>
  </div></div>`}
  <div class="card cf"><div class="cf-h">Герб на бланку ${S.emblemImg ? '<button class="btn sm ghost" data-act="embReset">Скинути</button>' : ''}</div>
    <div class="row" style="flex-wrap:nowrap"><div style="width:52px;height:56px;flex:none;background:#fff;border-radius:8px;display:grid;place-items:center;padding:4px">${S.emblemImg ? `<img src="${S.emblemImg}" style="max-width:100%;max-height:100%">` : emblem({ fill: '#fff', accent: '#4b5563', stroke: '#6b7280' })}</div>
    <div class="col" style="gap:4px"><label class="btn sm" style="cursor:pointer;align-self:flex-start">Завантажити герб (PNG/SVG)<input type="file" id="embFile" accept="image/*" hidden></label><small class="muted" style="font-size:11.5px">Наприклад, офіційний герб з форуму. Зберігається лише у вашому браузері.</small></div></div>
  </div>
  <div class="card cf"><div class="cf-h">Печатки, штампи, підпис <span class="muted">клік — додати</span></div>
    <div class="lib">${Object.entries(STAMPS).filter(([k, s]) => s.type !== 'pseal' || k === p.seal || k === DOC_TYPES[d.type].pseal).map(([k, s]) => `<button data-act="addStamp" data-k="${k}"><span class="pv">${s.type === 'sign' ? `<span class="sigpv">${esc(sigText(d.signerName))}</span>` : `<img src="${stampSrc(k, 1, s.date ? d.date : '')}" alt="">`}</span>${esc(s.n)}</button>`).join('')}</div>
    <div id="selPanel" style="margin-top:12px">${selPanel(sel)}</div>
  </div>`;
}
function varsCardHTML(d) {
  const used = usedVars(d);
  const order = [...used, ...d.vars.map(v => v.k).filter(k => !used.includes(k))];
  const empty = d.vars.filter(v => !String(v.v).trim() && used.includes(v.k)).length;
  return `<div class="cf-h">Дані документа <span class="muted">${empty ? `${empty} не заповнено` : 'усе заповнено'}</span></div>
    <div class="muted" style="font-size:12.5px;margin:-4px 0 12px">Заповніть поля — вони автоматично підставляться в текст документа. Нове поле з’являється тут саме, коли в тексті є <code>{{назва}}</code>.</div>
    ${order.length ? `<div class="fields">${order.map(k => { const v = d.vars.find(x => x.k === k) || { v: '' }; const un = !used.includes(k); const wide = LONG_VARS.has(k) || String(v.v).length > 24; return `<label class="fld ${wide ? 'wide' : ''} ${un ? 'unused' : ''} ${String(v.v).trim() ? '' : 'emptyf'}" title="У тексті: {{${k}}}"><span>${esc(varLabel(k))}${un ? `<button type="button" class="it-ic del" data-act="varDel" data-k="${k}" title="Прибрати поле">✕</button>` : ''}</span><textarea class="inp grow" rows="1" data-var="${k}" placeholder="${un ? 'не використовується в тексті' : 'введіть значення'}">${esc(v.v)}</textarea></label>`; }).join('')}</div>` : '<div class="muted" style="font-size:12.5px">У цьому шаблоні полів немає.</div>'}
    <details class="addfld"><summary>+ Додати своє поле</summary><form class="row" id="varAdd" style="margin-top:10px;flex-wrap:nowrap"><input class="inp" name="k" placeholder="назва латиницею, напр. witness_name" style="flex:1"><button class="btn sm">Додати</button></form><div class="muted" style="font-size:12px;margin-top:6px">Потім вставте його в текст кнопкою-чіпом під пунктами.</div></details>`;
}
let varsT;
function scheduleVarsUI() { clearTimeout(varsT); varsT = setTimeout(updateVarsUI, 350); }
function updateVarsUI() {
  const d = D(); if (!d || d.layout !== 'order') return;
  const before = d.vars.map(v => v.k).join(',');
  syncVars(d);
  const card = $('#varsCard'); const hint = $('#consForm .vars-hint');
  if (!card) return;
  const act = document.activeElement;
  if (card.contains(act)) return; // не чіпаємо поле, в якому пишуть
  card.innerHTML = varsCardHTML(d); bindVars();
  if (hint) hint.outerHTML = varChips(d);
  if (before !== d.vars.map(v => v.k).join(',')) saveSoon();
}
function autosize(el) { if (!el || el.tagName !== 'TEXTAREA') return; el.style.height = 'auto'; el.style.height = (el.scrollHeight + 2) + 'px'; }
function autosizeAll(root) { (root || document).querySelectorAll('textarea.grow, #consForm textarea.inp').forEach(autosize); }
function bindVars() {
  const d = D(); const card = $('#varsCard'); if (!card) return;
  autosizeAll(card);
  card.querySelectorAll('[data-var]').forEach(el => el.addEventListener('input', () => { autosize(el); const fl = el.closest('.fld'); if (fl && el.value.length > 24) fl.classList.add('wide'); const v = d.vars.find(x => x.k === el.dataset.var); if (v) v.v = el.value; refreshPaper(); saveSoon(); const used = usedVars(d); const n = d.vars.filter(x => !x.v.trim() && used.includes(x.k)).length; const h = card.querySelector('.cf-h .muted'); if (h) h.textContent = n ? `${n} не заповнено` : 'усе заповнено'; const lab = el.closest('.fld'); if (lab) lab.classList.toggle('emptyf', !el.value.trim()); const chip = $(`#consForm .vchip[data-k="${el.dataset.var}"]`); if (chip) chip.classList.toggle('set', !!el.value.trim()); }));
  const va = $('#varAdd'); if (va) va.onsubmit = e => { e.preventDefault(); const k = e.target.k.value.trim(); if (!/^[A-Za-z_]\w*$/.test(k)) { toast('<b>Назва змінної — латиницею, без пробілів</b><small>Напр. addressee_name</small>', 'bad'); return; } if (d.vars.some(v => v.k === k)) { toast('<b>Така змінна вже є</b>', 'bad'); return; } d.vars.push({ k, v: '' }); save(); card.innerHTML = varsCardHTML(d); bindVars(); const hint = $('#consForm .vars-hint'); if (hint) hint.outerHTML = varChips(d); const nf = card.querySelector(`[data-var="${k}"]`); if (nf) nf.focus(); };
}
function selPanel(s) {
  if (!s) return `<div class="muted" style="font-size:12.5px">Виділіть печатку на аркуші, щоб змінити розмір, кут чи прозорість.</div>`;
  const st = STAMPS[s.kind];
  return `<div class="sel-panel"><div class="row" style="justify-content:space-between"><b style="font-size:13px">${esc(st.n)}</b><div class="row" style="gap:4px"><button class="btn sm ghost" data-act="stDup">Дублювати</button><button class="btn sm ghost" data-act="stFront">Наверх</button><button class="btn sm danger" data-act="stDel">Видалити</button></div></div>
    <div class="rng"><span>Розмір</span><input type="range" min="50" max="400" data-s="w" value="${s.w}"><output>${s.w}px</output></div>
    <div class="rng"><span>Поворот</span><input type="range" min="-180" max="180" data-s="rot" value="${s.rot}"><output>${s.rot}°</output></div>
    <div class="rng"><span>Насиченість</span><input type="range" min="30" max="100" data-s="op" value="${Math.round((s.op ?? 1) * 100)}"><output>${Math.round((s.op ?? 1) * 100)}%</output></div>
    ${st.type === 'sign' ? `<div class="row" style="gap:6px"><input class="inp" data-s="text" placeholder="${esc(sigText(D().signerName))}" value="${esc(s.text || '')}" style="flex:1" ${s.src ? 'disabled' : ''}><button class="btn sm" data-act="drawSig">${ic('sig', 15)} Намалювати</button>${s.src ? '<button class="btn sm ghost" data-act="sigText">Текстом</button>' : ''}</div>` : `<button class="btn sm ghost" data-act="stReseed" style="align-self:flex-start">🎲 Інший відбиток</button>`}
  </div>`;
}
function renderStage() {
  const host = $('#consStage'); if (!host) return;
  const d = D();
  $('#consKeys').style.display = consTab === 'paper' ? '' : 'none';
  zoomLabel();
  if (consTab === 'paper') {
    host.innerHTML = paperWrap(d, true, 'consPaper');
    consScale = fitPaper(host, consZoom); zoomLabel();
    bindPaper(); checkOverflow();
  } else if (consTab === 'discord') {
    $('#consOver').innerHTML = '';
    host.innerHTML = `<div style="max-width:640px;margin:0 auto" class="col"><div class="hint">${ic('info')}<div>Після оприлюднення бот публікує документ у <b>#державні-документи</b>: PNG аркуша у вкладенні + тег обраних ролей. Ролі можна змінити тут або у вікні публікації.</div></div>${dcBlock({ k: 'doc', ref: d.id }, Date.now(), { id: 'dcDraft' })}</div>`;
    hydratePNG(host);
  } else {
    $('#consOver').innerHTML = '';
    host.innerHTML = `<div style="max-width:720px;margin:0 auto" class="col"><div class="hint">${ic('info')}<div>Текстова версія для теми на форумі. Додайте до повідомлення PNG аркуша — кнопка «PNG» вгорі.</div></div><pre class="json" style="white-space:pre-wrap;max-height:none" id="bb">${esc(bbcode(d))}</pre><button class="btn primary" data-act="copybb" style="align-self:flex-start">${ic('copy')} Скопіювати BBCode</button></div>`;
  }
}
function zoomLabel() {
  const z = $('#zoomCtl'); if (!z) return;
  z.style.visibility = consTab === 'paper' ? '' : 'hidden';
  z.querySelector('.zl').textContent = consZoom ? Math.round(consZoom * 100) + '%' : `Вмістити · ${Math.round(consScale * 100)}%`;
}
function checkOverflow() {
  const fl = $('#consPaper .o-flow'); const el = $('#consOver'); if (!el) return;
  el.innerHTML = fl && fl.scrollHeight > fl.clientHeight + 2 ? `<div class="warn-line" style="margin-bottom:12px">⚠️ Текст не вміщується на аркуш — скоротіть пункти або зменште шрифт.</div>` : '';
}
let paperT;
function refreshPaper() {
  if (consTab !== 'paper') { clearTimeout(paperT); paperT = setTimeout(renderStage, 250); return; }
  const sc = $('#consPaper'); if (!sc) return;
  sc.innerHTML = paperHTML(D(), true);
  bindPaper(); checkOverflow();
}
function refreshForm() { const f = $('#consForm'); if (!f) return; const st = f.scrollTop, ws = window.scrollY; syncVars(D()); f.innerHTML = consForm(D()); f.scrollTop = st; window.scrollTo(0, ws); bindForm(); }
function refreshSel() {
  $$('#consPaper .stamp').forEach(el => el.classList.toggle('sel', el.dataset.sid === selStamp));
  const p = $('#selPanel'); if (p) { p.innerHTML = selPanel(D().stamps.find(s => s.id === selStamp)); bindSel(); }
}
function refreshItems() { const box = $('#its'); if (!box) { refreshForm(); return; } const fld = box.parentNode; const ws = window.scrollY; box.nextElementSibling.remove(); box.nextElementSibling.remove(); box.outerHTML = itemsHTML(D()); window.scrollTo(0, ws); bindItems(fld); autosizeAll(fld); }
let saveT;
const saveSoon = () => { clearTimeout(saveT); saveT = setTimeout(save, 300); };
function trackSink(el) {
  const upd = () => { lastSink = { el, s: el.selectionStart, e: el.selectionEnd }; };
  ['focus', 'keyup', 'click', 'select', 'input'].forEach(ev => el.addEventListener(ev, upd));
}
function bindItems(root) {
  const d = D();
  root.querySelectorAll('[data-it]').forEach(el => { trackSink(el); el.addEventListener('input', () => { d.items[+el.dataset.it] = el.value; refreshPaper(); saveSoon(); scheduleVarsUI(); }); });
  root.querySelectorAll('.it[draggable]').forEach(row => {
    row.addEventListener('dragstart', e => { dragFrom = +row.dataset.i; row.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', String(dragFrom)); } catch (_) { } });
    row.addEventListener('dragend', () => { row.classList.remove('drag'); $$('.it.over-top,.it.over-bot').forEach(x => x.classList.remove('over-top', 'over-bot')); });
    row.addEventListener('dragover', e => { if (dragFrom < 0) return; e.preventDefault(); const r = row.getBoundingClientRect(); const top = e.clientY < r.top + r.height / 2; row.classList.toggle('over-top', top); row.classList.toggle('over-bot', !top); });
    row.addEventListener('dragleave', () => row.classList.remove('over-top', 'over-bot'));
    row.addEventListener('drop', e => {
      e.preventDefault(); if (dragFrom < 0) return;
      const r = row.getBoundingClientRect(); let to = +row.dataset.i + (e.clientY < r.top + r.height / 2 ? 0 : 1);
      const from = dragFrom; dragFrom = -1;
      const [x] = d.items.splice(from, 1); if (to > from) to--; d.items.splice(to, 0, x);
      save(); refreshItems(); refreshPaper();
    });
  });
  const ta = root.querySelector('[data-it]'); if (ta && itemEdit >= 0) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
}
function bindForm() {
  const form = $('#consForm'); if (!form) return;
  const d = D();
  autosizeAll(form);
  if (!form.dataset.grow) { form.dataset.grow = '1'; form.addEventListener('input', e => { if (e.target.tagName === 'TEXTAREA') autosize(e.target); }); }
  form.querySelectorAll('[data-f]').forEach(el => el.addEventListener('input', () => {
    const k = el.dataset.f; d[k] = k === 'fs' ? +el.value : el.value;
    if (k === 'fs') el.nextElementSibling.textContent = el.value + 'px';
    refreshPaper(); saveSoon();
    if (el.hasAttribute('data-sink')) scheduleVarsUI();
  }));
  form.querySelectorAll('[data-f][data-sink],[data-sink]').forEach(el => { if (!el.dataset.it) trackSink(el); });
  bindItems(form);
  bindVars();
  form.querySelectorAll('[data-tk],[data-tv]').forEach(el => el.addEventListener('input', () => { const i = +(el.dataset.tk ?? el.dataset.tv); d.table[i][el.dataset.tk != null ? 0 : 1] = el.value; refreshPaper(); saveSoon(); }));
  form.querySelectorAll('[data-c]').forEach(el => el.addEventListener('input', () => { d.cert[el.dataset.c] = el.value; refreshPaper(); saveSoon(); }));
  const ef = $('#embFile'); if (ef) ef.onchange = e => { const f = e.target.files[0]; if (!f) return; if (f.size > 1.5e6) { toast('<b>Файл завеликий (до 1,5 МБ)</b>', 'bad'); return; } const r = new FileReader(); r.onload = () => { S.emblemImg = r.result; save(); refreshForm(); refreshPaper(); toast('<b>Герб оновлено</b>', 'ok'); }; r.readAsDataURL(f); };
  const fa = $('#fillAdv'); if (fa) fa.onchange = () => {
    const a = advById(fa.value); if (!a) return;
    let type = d.type;
    if (DOC_TYPES[type].layout === 'cert') type = a.type === 'private' && me().docs.includes('ЛПА') ? 'ЛПА' : me().docs.includes('СВД') ? 'СВД' : type;
    const kind = type === 'НАК' ? (a.status === 'annulled' ? 'annul' : a.status === 'suspended' ? 'suspend' : a.type === 'private' ? 'license' : 'appoint') : type === 'РОЗ' ? 'appoint' : null;
    itemEdit = -1; loadDraft(newDraft(type, S.session, { a, kind, reason: a.note, days: 7 }));
    toast(`<b>Заповнено з реєстру</b><small>${esc(a.name)} · ${esc(a.certNo)}</small>`, 'ok');
  };
  bindSel();
}
function bindSel() {
  const p = $('#selPanel'); if (!p) return;
  p.querySelectorAll('[data-s]').forEach(el => el.addEventListener('input', () => {
    const s = D().stamps.find(x => x.id === selStamp); if (!s) return;
    const k = el.dataset.s;
    if (k === 'text') { s.text = el.value; refreshPaper(); saveSoon(); return; }
    const v = +el.value;
    if (k === 'w') { const cx = s.x + s.w / 2, cy = s.y + s.w * stampRatio(s.kind) / 2; s.w = v; s.x = Math.round(cx - v / 2); s.y = Math.round(cy - v * stampRatio(s.kind) / 2); clampPos(s); }
    if (k === 'rot') s.rot = v;
    if (k === 'op') s.op = v / 100;
    el.nextElementSibling.textContent = k === 'w' ? v + 'px' : k === 'rot' ? v + '°' : v + '%';
    const node = $(`#consPaper .stamp[data-sid="${s.id}"]`); if (node) applyStamp(node, s);
    saveSoon();
  }));
}
function insertVar(k) {
  const d = D();
  let el = lastSink && document.body.contains(lastSink.el) ? lastSink.el : null;
  if (!el) { if (d.layout !== 'order') return; itemEdit = itemEdit >= 0 ? itemEdit : d.items.length - 1; refreshItems(); el = $('#its [data-it]'); lastSink = { el, s: el.value.length, e: el.value.length }; }
  const s = lastSink.s ?? el.value.length, e = lastSink.e ?? s, tok = `{{${k}}}`;
  el.value = el.value.slice(0, s) + tok + el.value.slice(e);
  el.focus(); el.setSelectionRange(s + tok.length, s + tok.length);
  lastSink = { el, s: s + tok.length, e: s + tok.length };
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
function libModal() {
  modal(`<div class="modal-h"><h2>Бібліотека пунктів</h2><button class="icon-btn" data-act="close">${ic('x')}</button></div>
  <div class="modal-b col" style="gap:8px">${LIBRARY.map(([t, s], i) => `<button class="lib-it" data-act="libAdd" data-i="${i}"><b>${esc(t)}</b><span>${prevHTML(s)}</span></button>`).join('')}
  <div class="muted" style="font-size:12px">Змінні <code>{{…}}</code> з пункту автоматично з’являться в блоці «Змінні».</div></div>`, 'wide');
}
function bbcode(d) {
  const T = s => plainVars(s, d);
  const L = [];
  L.push(`[CENTER][SIZE=2]${d.issuerTop}[/SIZE]`, `[B][SIZE=5]${d.issuer}[/SIZE][/B]`, '', `[B][SIZE=6]${d.docName}[/SIZE][/B]`, `№ ${d.number}`, `${dateWords(d.date)}${d.layout === 'order' ? '  •  ' + d.place : ''}[/CENTER]`, '');
  if (d.layout === 'cert') {
    const c = d.cert;
    L.push(`[B]Власник:[/B] ${c.holder} (static ID ${c.staticId})`);
    if (c.rank) L.push(`[B]Посада:[/B] ${c.rank}`);
    L.push(`[B]Дата видачі:[/B] ${c.from ? fmtD(parseDay(c.from)) : '—'}`, `[B]Дійсна до:[/B] ${c.to ? fmtD(parseDay(c.to)) : 'на час проходження служби'}`);
    if (d.type === 'ЛПА') L.push(`[B]Збір:[/B] ${c.fee}`);
    L.push(`[B]Підстава:[/B] ${c.basis}`);
  } else {
    if (d.title) L.push(`[B]${T(d.title)}[/B]`, '');
    if (d.preamble) L.push(d.type === 'ВИТ' ? T(d.preamble) : `Я, ${d.signerPos} [B]${d.signerName}[/B], ${T(lcFirst(d.preamble))}`, '');
    if (d.table) { d.table.forEach(([k, v]) => L.push(`[B]${k}:[/B] ${v}`)); L.push(''); }
    if (d.keyword) L.push(`[B]${d.keyword}[/B]`);
    d.items.filter(x => x.trim()).forEach((it, i) => L.push(`${i + 1}. ${T(it).replace(/\*\*(.+?)\*\*/g, '[B]$1[/B]').replace(/__(.+?)__/g, '[U]$1[/U]')}`));
    if (d.validity) L.push('', `[B]Термін дії:[/B] ${T(d.validity)}`);
    if (d.force) L.push('', `[I]${T(d.force)}[/I]`);
  }
  L.push('', `${d.signerPos}`, `[B]${d.signerName}[/B]`, `[SIZE=1]Код перевірки: ${d.code}[/SIZE]`);
  return L.join('\n');
}
function publishDraft() {
  const d = D();
  d.date = isoDay(Date.now());
  const errs = [];
  if (!d.docName.trim()) errs.push('назва документа');
  if (!d.number.trim()) errs.push('реєстраційний індекс');
  if (d.layout === 'order' && !d.title.trim()) errs.push('заголовок');
  if (d.layout === 'cert' && !(d.cert.holder || '').trim()) errs.push('власник');
  if (!d.stamps.some(s => STAMPS[s.kind] && (['seal', 'pseal'].includes(STAMPS[s.kind].type) || s.kind === 'sign'))) errs.push('підпис або печатка (ст. 5.1)');
  if (S.docs.some(x => x.type === d.type && x.number.trim().toLowerCase() === d.number.trim().toLowerCase() && x.id !== d.id)) errs.push(`індекс ${d.number} вже використано`);
  const empty = d.layout === 'order' ? usedVars(d).filter(k => !varVal(d, k)) : [];
  if (empty.length) errs.push(`не заповнені поля: ${empty.map(varLabel).join(', ')}`);
  if (errs.length) { toast(`<b>Не можна оприлюднити</b><small>${esc(errs.join('; '))}</small>`, 'bad'); return; }
  confirmBox('Оприлюднити документ?', `<div class="col" style="gap:14px"><p style="margin:0">${esc(d.docName)} № <b>${esc(d.number)}</b> — «${esc(docTitle(d))}» буде опубліковано на порталі та надіслано в Discord <b>#державні-документи</b> з PNG документа.</p>
    <div><div style="font-weight:700;font-size:13px;margin-bottom:8px">Тегнути ролі в Discord</div><div class="ping-pick">${DC_ROLES.map(([r, c]) => `<button class="pchip ${(d.ping || []).includes(r) ? 'on' : ''}" style="--rc:${c}" data-act="pingPub" data-r="${esc(r)}">${esc(r)}</button>`).join('')}</div></div>
    <div class="muted" style="font-size:12.5px">Після оприлюднення документ не редагується — лише створюється новий на його основі.</div></div>`, () => {
    d.status = 'published'; d.publishedAt = Date.now();
    S.docs.unshift(d);
    S.draft = newDraft(d.type, S.session);
    selStamp = null; itemEdit = -1;
    emit({ k: 'doc', ref: d.id }, `Оприлюднено ${(DOC_TYPES[d.type] || {}).acc || 'документ'} № ${d.number} «${docTitle(d)}»`, '📜');
    rerender();
  }, { yes: 'Оприлюднити', size: 'wide' });
}

/* ---------- Discord-сторінка ---------- */
const dcUI = { ev: 'doc' };
PAGES.discord = {
  html() {
    const samples = [['doc', '📜 Новий документ + PNG'], ['lic_new', '🪪 Нова ліцензія'], ['renew', '🔁 Продовження'], ['susp', '⏸ Призупинення'], ['annul', '❌ Анулювання'], ['check', '🔎 /адвокат перевірити']];
    return `<div class="sec-h"><div><h1>Інтеграція з Discord</h1><p>Події порталу йдуть у канали сервера NG через бота: документи з PNG у вкладенні й тегом потрібних ролей, зміни в реєстрі адвокатів. Нижче — прев’ю та готовий JSON для discord.js / API.</p></div></div>
    <div class="grid" style="grid-template-columns:340px minmax(0,1fr);align-items:start">
      <div class="col">
        <div class="card"><h3 style="margin-bottom:12px">Канали сповіщень</h3>
          ${Object.entries(CH).map(([k, ch]) => `<div class="duty-i"><div style="flex:1"><b style="font-size:13.5px"># ${ch}</b><div class="muted" style="font-size:12px">${{ registry: 'Ліцензії, призупинення, анулювання', docs: 'Документи (PNG) з тегом ролей' }[k]}</div></div><button class="switch ${S.dc[k] ? 'on' : ''}" data-act="dcsw" data-k="${k}" aria-label="Увімкнути"></button></div>`).join('')}
        </div>
        <div class="card"><h3 style="margin-bottom:10px">Slash-команди бота</h3>
          <div class="col" style="gap:8px;font-size:13px">${[['/адвокат перевірити', 'static ID або № — статус у реєстрі'], ['/документ', 'знайти акт за індексом або кодом перевірки'], ['/реєстр', 'список адвокатів з правом практики']].map(([c, t]) => `<div><code class="mono" style="color:var(--accent)">${c}</code><div class="muted">${t}</div></div>`).join('')}</div>
        </div>
        <div class="hint">${ic('info')}<div>У робочій версії вхід — через <b>Discord OAuth</b>, ролі на порталі синхронізуються з ролями сервера.</div></div>
      </div>
      <div class="col">
        <div class="chips">${samples.map(([k, t]) => `<button class="chip ${dcUI.ev === k ? 'on' : ''}" data-act="dcev" data-v="${k}">${t}</button>`).join('')}</div>
        <div id="dcSample">${sampleBlock(dcUI.ev)}</div>
      </div>
    </div>`;
  },
};
function sampleBlock(k) {
  if (k === 'check') { const a = S.advocates.find(x => x.type === 'private' && stat(x).ok) || S.advocates[0]; return dcBlock({ k: 'check', ref: a.id, q: a.staticId }, Date.now(), { id: 'dcSample1' }); }
  const ref = { lic_new: (S.advocates.find(a => a.type === 'private' && stat(a).ok) || {}).id, renew: (S.advocates.find(a => a.type === 'private' && stat(a).ok) || {}).id, susp: (S.advocates.find(a => a.status === 'suspended') || S.advocates[0]).id, annul: (S.advocates.find(a => a.status === 'annulled') || S.advocates[0]).id, doc: (S.docs[0] || {}).id }[k];
  return dcBlock({ k, ref }, Date.now(), { id: 'dcSample1' });
}

/* ---------- журнал ---------- */
PAGES.log = {
  html() {
    return `<div class="sec-h"><div><h1>Журнал дій</h1><p>Кожна зміна фіксується: хто, коли і що зробив. У робочій версії журнал зберігається на сервері й не редагується.</p></div><button class="btn" data-act="csvlog">${ic('down')} Експорт CSV</button></div>
    <div class="card pad0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Час</th><th>Подія</th><th>Хто</th><th>Роль</th><th></th></tr></thead><tbody>
    ${S.log.map(l => `<tr><td style="white-space:nowrap">${fmtDT(l.t)}</td><td>${esc(l.icon)} ${esc(l.text)}</td><td>${esc(l.who)}</td><td><span class="tag">${esc((PROFILES[l.role] || {}).short || l.role)}</span></td><td style="text-align:right">${l.ev && DCK[l.ev.k] !== undefined ? `<button class="btn sm ghost" data-act="dclog" data-id="${l.id}">${ic('chat', 15)} Discord</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">Порожньо</td></tr>'}
    </tbody></table></div></div>`;
  },
};

/* ======================= дії ======================= */
function downloadText(name, text, type = 'text/csv') {
  saveBlob(name, new Blob(['\ufeff' + text], { type: type + ';charset=utf-8' }));
}
const csvCell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
const ACT = {
  close: () => closeModal(),
  login: () => openLogin(true),
  signin: b => { S.session = b.dataset.k; selStamp = null; itemEdit = -1; save(); closeModal(true); toast(`<b>Ви увійшли як ${esc(me().short)}</b><small>${esc(me().name)} · ${esc(accessTags(me()).join(' · '))}</small>`, 'ok'); const n = NAV.find(x => x[0] === route()); if (n && n[3] && !n[3]()) location.hash = '#'; render(); },
  about: () => modal(`<div class="modal-h"><h2>Про тестову версію State NG</h2><button class="icon-btn" data-act="close">${ic('x')}</button></div>
    <div class="modal-b col" style="gap:14px;font-size:14px">
      <p style="margin:0">Прототип порталу державних структур NG UA: реєстр адвокатів, конструктор документів у форматі форуму, публікація в Discord з PNG і тегом ролей, стрічка документів з форуму.</p>
      <div><b>Уже працює</b><ul style="margin:6px 0 0;padding-left:20px;color:var(--muted)"><li>Тестовий вхід з ${Object.keys(PROFILES).length} ролями й різними правами доступу</li><li>Реєстри державних і приватних адвокатів: видача, продовження, призупинення, анулювання</li><li>Конструктор: ${Object.keys(DOC_TYPES).length} типів документів, змінні, бібліотека пунктів, печатки й підпис, PNG, PDF, BBCode</li><li>Прев’ю Discord з PNG-вкладенням і тегом ролей, JSON для бота; журнал дій</li></ul></div>
      <div><b>Наступні кроки</b><ul style="margin:6px 0 0;padding-left:20px;color:var(--muted)"><li>Бекенд, вхід через акаунт NG / Discord, профілі гравців</li><li>Автоматична стрічка документів з форуму</li><li>Бот на discord.js; інші фракції</li></ul></div>
      <div class="muted" style="font-size:12.5px">Неофіційний концепт. Імена посадових осіб вигадані; дані зберігаються тільки у вашому браузері.</div>
    </div>`, 'wide'),
  reset: () => confirmBox('Скинути демо-дані?', '<p style="margin:0">Усі зміни (адвокати, документи, журнал, вхід) буде повернуто до початкового стану.</p>', () => { try { localStorage.removeItem(KEY); } catch (e) { } seed(); save(); selStamp = null; itemEdit = -1; render(); setTimeout(() => openLogin(false), 50); }, { danger: true, yes: 'Скинути' }),
  dctab: b => { const box = b.closest('[data-dctabs]'); const id = box.dataset.dctabs; box.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); $$(`[data-dcpane="${id}"]`).forEach(p => p.hidden = p.dataset.v !== b.dataset.v); },
  copyjson: async b => { const p = $(`[data-dcwrap="${b.dataset.id}"] pre.json`); const ok = await copyText(JSON.stringify(JSON.parse(p.dataset.raw), null, 2)); toast(ok ? '<b>JSON скопійовано</b>' : '<b>Не вдалося скопіювати</b>', ok ? 'ok' : 'bad'); },
  dclog: b => { const l = S.log.find(x => x.id === b.dataset.id); if (l) showDc(l); },
  dcdoc: b => showDc({ ev: { k: 'doc', ref: b.dataset.id }, t: Date.now(), text: '', icon: '' }),
  ping: b => { const d = findDoc(b.dataset.doc); if (!d) return; const r = b.dataset.r; d.ping = d.ping || []; d.ping = d.ping.includes(r) ? d.ping.filter(x => x !== r) : [...d.ping, r]; save(); refreshDcBlock(b.dataset.blk); },
  pingPub: b => { const d = D(); const r = b.dataset.r; d.ping = d.ping || []; d.ping = d.ping.includes(r) ? d.ping.filter(x => x !== r) : [...d.ping, r]; b.classList.toggle('on', d.ping.includes(r)); save(); },
  adv: b => advModal(b.dataset.id),
  regtab: b => { regUI.tab = b.dataset.v; rerender(); },
  regf: b => { regUI.f = b.dataset.v; rerender(); },
  newAdv: b => newAdvModal(b.dataset.t),
  csv: () => { const rows = [['Ім’я', 'Static ID', 'Тип', 'Посада', 'Документ', 'Видано', 'Діє до', 'Статус'], ...S.advocates.map(a => [a.name, a.staticId, a.type === 'state' ? 'Державний' : 'Приватний', a.rank || '', a.certNo, fmtD(a.issued), a.expires ? fmtD(a.expires) : '', stat(a).t])]; downloadText('reiestr-advokativ.csv', rows.map(r => r.map(csvCell).join(';')).join('\n')); },
  csvlog: () => downloadText('zhurnal.csv', [['Час', 'Подія', 'Хто', 'Роль'], ...S.log.map(l => [fmtDT(l.t), l.text, l.who, (PROFILES[l.role] || {}).short || l.role])].map(r => r.map(csvCell).join(';')).join('\n')),
  renew: b => {
    const a = advById(b.dataset.id); if (!can.manage()) return;
    const base = Math.max(Date.now(), a.expires || 0);
    confirmBox('Продовжити ліцензію?', `<div class="col" style="gap:12px"><div>${esc(a.name)} · <span class="mono">${esc(a.certNo)}</span><br>Нова дата закінчення: <b>${fmtD(addMonth(base))}</b></div><div class="req">${[`Підтверджено оплату ${money(50000)}`, 'Медична картка дійсна', 'Немає судимостей і заборон'].map(t => `<label><input type="checkbox" class="rq"> ${t}</label>`).join('')}</div><div class="muted" style="font-size:12.5px">Повторний іспит не потрібен, якщо ліцензію не анулював суд (ст. 8.6).</div></div>`, () => {
      if ($$('.rq').some(x => !x.checked)) { toast('<b>Позначте всі умови ст. 8.6</b>', 'bad'); return false; }
      if (a.med < Date.now()) { toast('<b>Мед. картка прострочена</b><small>Спершу оновіть її</small>', 'bad'); return false; }
      a.expires = addMonth(base);
      emit({ k: 'renew', ref: a.id }, `Продовжено ліцензію ${a.certNo} до ${fmtD(a.expires)} — ${a.name}`, '🔁');
      setTimeout(() => advModal(a.id), 0); rerender();
    }, { yes: 'Продовжити' });
  },
  susp: b => {
    const a = advById(b.dataset.id); if (!can.manage()) return;
    confirmBox('Призупинення права на практику', `<div class="col" style="gap:12px"><div>${esc(a.name)} · <span class="mono">${esc(a.certNo)}</span></div>
      <label class="field"><span>Підстава (ст. 10.1)</span><select class="inp" id="spR">${SUSP_REASONS.map(r => `<option>${r}</option>`).join('')}</select></label>
      <label class="field"><span>Строк, діб (до 7)</span><input class="inp" type="number" id="spD" min="1" max="7" value="3"></label>
      <label class="row" style="gap:8px;font-size:13.5px;cursor:pointer"><input type="checkbox" id="spDoc" checked style="accent-color:var(--accent)"> Сформувати наказ у конструкторі</label></div>`, () => {
      const days = clamp(parseInt($('#spD').value) || 1, 1, 7), reason = $('#spR').value, mk = $('#spDoc').checked;
      a.status = 'suspended'; a.suspendedUntil = Date.now() + days * DAY; a.note = reason;
      emit({ k: 'susp', ref: a.id }, `Призупинено право на практику на ${days} діб — ${a.name}`, '⏸');
      if (mk) { S.draft = newDraft('НАК', S.session, { kind: 'suspend', a, days, reason }); itemEdit = -1; save(); setTimeout(() => { location.hash = '#docs'; }, 0); } else { setTimeout(() => advModal(a.id), 0); rerender(); }
    }, { yes: 'Призупинити' });
  },
  unsusp: b => { const a = advById(b.dataset.id); if (!can.manage()) return; a.status = 'active'; a.suspendedUntil = null; a.note = ''; emit({ k: 'unsusp', ref: a.id }, `Знято призупинення — ${a.name}`, '▶️'); advModal(a.id); rerender(); },
  med: b => { const a = advById(b.dataset.id); a.med = Date.now() + 14 * DAY; S.log.unshift({ id: uid(), t: Date.now(), who: actorName(), role: S.session, icon: '🩺', text: `Оновлено мед. картку — ${a.name}`, ev: null }); save(); toast(`<b>Мед. картку оновлено</b><small>${esc(a.name)} — до ${fmtD(a.med)}</small>`, 'ok'); advModal(a.id); rerender(); },
  annul: b => {
    const a = advById(b.dataset.id); if (!can.annul()) return;
    const court = me().reg === 'court';
    confirmBox('Анулювати свідоцтво/ліцензію?', `<div class="col" style="gap:12px"><div class="res bad"><span class="big">⚠️</span><div><b>${esc(a.name)} · ${esc(a.certNo)}</b><small>Повне позбавлення права — лише за рішенням суду або за власною заявою (ст. 10.2, 27.3).</small></div></div>
      ${court ? '' : `<label class="field"><span>Підстава</span><select class="inp" id="anT"><option value="court">Рішення суду</option><option value="self">Особиста заява адвоката</option></select></label>`}
      <label class="field"><span>${court ? '№ справи / рішення суду' : '№ рішення суду або заяви'}</span><input class="inp" id="anN" placeholder="напр. справа № 2-118"></label></div>`, () => {
      const n = $('#anN').value.trim(); if (!n) { toast('<b>Вкажіть номер рішення або заяви</b>', 'bad'); return false; }
      const self = !court && $('#anT').value === 'self';
      a.status = self ? 'resigned' : 'annulled'; a.annulReason = (self ? 'Особиста заява — ' : (court ? 'Рішення Апеляційного суду — ' : 'Рішення суду — ')) + n;
      emit({ k: 'annul', ref: a.id }, `${self ? 'Припинено' : 'Анульовано'} ${a.certNo} — ${a.name}`, '❌');
      setTimeout(() => advModal(a.id), 0); rerender();
    }, { danger: true, yes: 'Анулювати' });
  },
  mkdoc: b => { const a = advById(b.dataset.id); if (!me().docs.includes(b.dataset.t)) return; closeModal(true); S.draft = newDraft(b.dataset.t, S.session, { a, kind: b.dataset.k }); selStamp = null; itemEdit = -1; consTab = 'paper'; save(); if (curPage === 'docs') rerender(); else location.hash = '#docs'; },
  viewdoc: b => viewDoc(b.dataset.id),
  fview: (b, e) => { if (e && (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1)) { window.open(b.href, '_blank', 'noopener'); return; } forumView(+b.dataset.i); },
  fnav: b => forumView(clamp(fvIdx + +b.dataset.d, 0, FORUM.items.length - 1)),
  fzoom: () => { const box = $('#fvImg'); if (!box) return; box.classList.toggle('zoom'); requestAnimationFrame(() => { box.scrollLeft = box.classList.contains('zoom') ? (box.scrollWidth - box.clientWidth) / 2 : 0; }); },
  dupdoc: b => { const src = S.docs.find(x => x.id === b.dataset.id); if (!me().docs.includes(src.type)) return; const d = JSON.parse(JSON.stringify(src)); Object.assign(d, { id: uid(), owner: S.session, status: 'draft', publishedAt: null, number: nextNumber(d.type), date: isoDay(Date.now()), code: vcode(), signerName: me().name, signerPos: me().pos }); d.stamps.forEach(s => s.id = uid()); closeModal(true); S.draft = d; selStamp = null; itemEdit = -1; consTab = 'paper'; save(); location.hash = '#docs'; },
  arcf: b => { arcUI.t = b.dataset.v; rerender(); },
  arcsrc: b => { arcUI.src = b.dataset.v; rerender(); },
  dtype: b => {
    const t = b.dataset.v; if (t === D().type) return;
    confirmBox('Змінити тип документа?', '<p style="margin:0">Поточний бланк буде замінено шаблоном нового типу.</p>', () => { itemEdit = -1; loadDraft(newDraft(t, S.session)); }, { yes: 'Змінити' });
  },
  dstyle: b => {
    const d = D(); if ((d.style || 'ng') === b.dataset.v) return;
    const old = d.stamps.find(s => s.kind === 'sign');
    d.style = b.dataset.v; d.stamps = defaultStamps(d);
    const ns = d.stamps.find(s => s.kind === 'sign'); if (old && ns) { if (old.src) ns.src = old.src; if (old.text) ns.text = old.text; }
    selStamp = null; save(); refreshForm(); refreshPaper();
  },
  embReset: () => { S.emblemImg = null; save(); refreshForm(); refreshPaper(); },
  resetDraft: () => confirmBox('Новий бланк?', '<p style="margin:0">Поточну чернетку буде замінено чистим шаблоном.</p>', () => { itemEdit = -1; loadDraft(newDraft(D().type, S.session)); }, { yes: 'Очистити' }),
  czoom: b => {
    const dlt = +b.dataset.d; const host = $('#consStage'); if (!host) return;
    if (!dlt) consZoom = 0;
    else { const cur = consZoom || consScale; let i = ZOOMS.findIndex(z => z > cur + 0.001); if (dlt < 0) { i = ZOOMS.length - 1; while (i >= 0 && ZOOMS[i] >= cur - 0.001) i--; } consZoom = ZOOMS[clamp(i < 0 ? 0 : i, 0, ZOOMS.length - 1)]; }
    consScale = fitPaper(host, consZoom); zoomLabel();
  },
  ctab: b => { consTab = b.dataset.v; $$('.stage-bar .tabs button').forEach(x => x.classList.toggle('on', x === b)); renderStage(); },
  itEdit: b => { itemEdit = +b.dataset.i; refreshItems(); },
  itDone: () => { itemEdit = -1; refreshItems(); updateVarsUI(); },
  itAdd: () => { const d = D(); d.items.push(''); itemEdit = d.items.length - 1; save(); refreshItems(); refreshPaper(); },
  itLib: () => libModal(),
  libAdd: b => { const d = D(); const s = LIBRARY[+b.dataset.i][1]; if (d.items.length === 1 && !d.items[0].trim()) d.items[0] = s; else d.items.push(s); itemEdit = -1; syncVars(d); save(); closeModal(true); refreshForm(); refreshPaper(); toast('<b>Пункт додано</b>', 'ok'); },
  itDel: b => { const d = D(); d.items.splice(+b.dataset.i, 1); if (!d.items.length) d.items.push(''); itemEdit = -1; save(); refreshItems(); refreshPaper(); },
  itDup: b => { const d = D(), i = +b.dataset.i; d.items.splice(i + 1, 0, d.items[i]); itemEdit = i + 1; save(); refreshItems(); refreshPaper(); },
  itUp: b => { const d = D(), i = +b.dataset.i; if (i < 1) return;[d.items[i - 1], d.items[i]] = [d.items[i], d.items[i - 1]]; itemEdit = i - 1; save(); refreshItems(); refreshPaper(); },
  itDn: b => { const d = D(), i = +b.dataset.i; if (i >= d.items.length - 1) return;[d.items[i + 1], d.items[i]] = [d.items[i], d.items[i + 1]]; itemEdit = i + 1; save(); refreshItems(); refreshPaper(); },
  insVar: b => insertVar(b.dataset.k),
  varDel: b => { const d = D(); const k = b.dataset.k; if (usedVars(d).includes(k)) { toast(`<b>{{${esc(k)}}} використовується в тексті</b><small>Спершу приберіть її з пунктів</small>`, 'bad'); return; } d.vars = d.vars.filter(v => v.k !== k); save(); refreshForm(); },
  addStamp: b => addStamp(b.dataset.k),
  stDel: () => selStamp && removeStamp(selStamp),
  stDup: () => { const d = D(); const s = d.stamps.find(x => x.id === selStamp); if (!s) return; const n = Object.assign({}, s, { id: uid(), x: s.x + 24, y: s.y + 24 }); clampPos(n); d.stamps.push(n); selStamp = n.id; save(); refreshPaper(); refreshSel(); },
  stFront: () => { const d = D(); const i = d.stamps.findIndex(x => x.id === selStamp); if (i < 0) return; d.stamps.push(d.stamps.splice(i, 1)[0]); save(); refreshPaper(); },
  stReseed: () => { const s = D().stamps.find(x => x.id === selStamp); if (!s) return; s.seed = 1 + Math.floor(Math.random() * 900); save(); refreshPaper(); },
  drawSig: () => drawSigModal(),
  sigText: () => { const s = D().stamps.find(x => x.id === selStamp); if (!s) return; delete s.src; save(); refreshPaper(); refreshSel(); },
  png: b => exportPNG(b.dataset.src),
  pdf: b => exportPNG(b.dataset.src, 'pdf'),
  print: b => printPaper(b.dataset.src),
  publish: () => publishDraft(),
  copybb: async () => { const ok = await copyText(bbcode(D())); toast(ok ? '<b>BBCode скопійовано</b><small>Вставте в тему на форумі</small>' : '<b>Не вдалося скопіювати</b>', ok ? 'ok' : 'bad'); },
  dcsw: b => { const k = b.dataset.k; S.dc[k] = !S.dc[k]; b.classList.toggle('on', S.dc[k]); save(); },
  dcev: b => { dcUI.ev = b.dataset.v; $$('.chips .chip[data-act="dcev"]').forEach(x => x.classList.toggle('on', x === b)); $('#dcSample').innerHTML = sampleBlock(dcUI.ev); hydratePNG(); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) { if (e.target.id === 'modal') closeModal(); return; }
  if (b.disabled) return;
  const f = ACT[b.dataset.act]; if (!f) return;
  if (b.tagName === 'A') e.preventDefault();
  f(b, e);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#modal').hidden) { closeModal(); return; }
  if (!$('#modal').hidden && $('#fvImg') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); forumView(clamp(fvIdx + (e.key === 'ArrowLeft' ? -1 : 1), 0, FORUM.items.length - 1)); return; }
  if (curPage !== 'docs' || !selStamp || consTab !== 'paper' || !$('#modal').hidden) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
  const s = D().stamps.find(x => x.id === selStamp); if (!s) return;
  const st = e.shiftKey ? 10 : 1; let hit = true;
  if (e.key === 'ArrowLeft') s.x -= st; else if (e.key === 'ArrowRight') s.x += st; else if (e.key === 'ArrowUp') s.y -= st; else if (e.key === 'ArrowDown') s.y += st;
  else if (e.key === '[') s.rot = normAng(s.rot - (e.shiftKey ? 15 : 2)); else if (e.key === ']') s.rot = normAng(s.rot + (e.shiftKey ? 15 : 2));
  else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeStamp(s.id); return; }
  else hit = false;
  if (!hit) return;
  e.preventDefault(); clampPos(s);
  const node = $(`#consPaper .stamp[data-sid="${s.id}"]`); if (node) applyStamp(node, s);
  saveSoon();
});
let rzT;
window.addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { const h = $('#consStage'); if (h && consTab === 'paper') { consScale = fitPaper(h, consZoom); zoomLabel(); } const v = $('#vwFit'); if (v) fitPaper(v); }, 80); });
window.addEventListener('hashchange', () => { if (!modalLocked) closeModal(true); render(); });
window.addEventListener('afterprint', () => { const h = $('#printHost'); if (h) h.innerHTML = ''; });

/* ---------- фон у стилі ng-gta5.com ---------- */
function neonBg() {
  const W = 1600, H = 1000, pts = [];
  let seedN = 7; const rnd = () => (seedN = (seedN * 9301 + 49297) % 233280) / 233280;
  const cols = 9, rows = 6;
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) pts.push([i * W / cols + (i && i < cols ? (rnd() - .5) * 140 : 0), j * H / rows + (j && j < rows ? (rnd() - .5) * 120 : 0)]);
  const P = (i, j) => pts[j * (cols + 1) + i]; let lines = '';
  const seg = (a, b) => { lines += `M${a[0].toFixed(0)} ${a[1].toFixed(0)}L${b[0].toFixed(0)} ${b[1].toFixed(0)}`; };
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
    if (i < cols) seg(P(i, j), P(i + 1, j));
    if (j < rows) seg(P(i, j), P(i, j + 1));
    if (i < cols && j < rows) { if ((i + j) % 2) seg(P(i, j), P(i + 1, j + 1)); else seg(P(i + 1, j), P(i, j + 1)); }
  }
  const wave = (x0, amp, ph, n) => { let d = ''; for (let k = 0; k < n; k++) { let s = ''; for (let y = -20; y <= H + 20; y += 10) { const x = x0 + Math.sin(y / 150 + ph + k * .18) * (amp - k * 3); s += (y === -20 ? 'M' : 'L') + x.toFixed(1) + ' ' + y; } d += `<path d="${s}"/>`; } return d; };
  const el = document.createElement('div'); el.className = 'bgfx'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs><filter id="glw"><feGaussianBlur stdDeviation="14"/></filter><radialGradient id="vg" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#020202" stop-opacity="0"/><stop offset="1" stop-color="#020202" stop-opacity=".85"/></radialGradient></defs>
  <path d="${lines}" fill="none" stroke="#46ede2" stroke-opacity=".16" stroke-width="1"/>
  <g fill="none" stroke="#1a8f88" stroke-width="22" opacity=".22" filter="url(#glw)">${wave(90, 70, 0, 1)}${wave(W - 90, 70, 2, 1)}</g>
  <g fill="none" stroke="#46ede2" stroke-opacity=".34" stroke-width="1.4" stroke-dasharray="1.2 5">${wave(90, 70, 0, 7)}${wave(W - 90, 70, 2, 7)}</g>
  <rect width="${W}" height="${H}" fill="url(#vg)"/></svg>`;
  document.body.prepend(el);
}

/* ---------- старт ---------- */
(function boot() {
  neonBg();
  S = load();
  if (!S || S.v !== 6 || !Array.isArray(S.advocates)) seed();
  normalize(); save();
  render();
  if (!S.session) openLogin(false);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { const h = $('#consStage'); if (h && consTab === 'paper') { consScale = fitPaper(h, consZoom); zoomLabel(); checkOverflow(); } });
})();
