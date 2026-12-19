/* Moneta — 로컬 우선 가계부 PWA (저장소 이름 salim-*은 기존 데이터 호환 위해 유지) */
(function () {
  'use strict';

  // ---------- 기본값 ----------
  const GROUPS = {
    fixed:    { name: '고정',      color: 'var(--g-fixed)',    spend: true },
    living:   { name: '생활',      color: 'var(--g-living)',   spend: true },
    reserve:  { name: '적립',      color: 'var(--g-reserve)',  spend: true },
    saving:   { name: '저축·투자', color: 'var(--g-saving)',   spend: false },
    income:   { name: '수입',      color: 'var(--g-income)',   spend: false },
    transfer: { name: '이체·제외', color: 'var(--g-transfer)', spend: false }
  };
  const TYPE_GROUPS = { expense: ['living', 'fixed', 'reserve'], income: ['income'], saving: ['saving'], transfer: ['transfer'] };

  const DEFAULT_CATS = [
    ['lv_food', '식비', 'living', 450000, ['배달', '외식', '구내식당', '카페', '디저트', '장보기', '편의점']],
    ['lv_life', '생활', 'living', 150000, ['생필품', '의료·약국', '기타']],
    ['lv_pocket', '용돈', 'living', 250000, ['쇼핑', '뷰티', '여가·문화', '도서', '앱결제', '선물']],
    ['fx_loan', '대출이자', 'fixed', 220000, []],
    ['fx_mgmt', '관리비', 'fixed', 130000, []],
    ['fx_util', '공과금', 'fixed', 10000, ['도시가스', '전기·수도']],
    ['fx_tel', '통신', 'fixed', 6050, []],
    ['fx_ins', '보험', 'fixed', 180000, []],
    ['fx_sub', '구독', 'fixed', 30000, ['AI·앱', 'OTT', '기타']],
    ['fx_trans', '교통', 'fixed', 100000, ['대중교통', '택시']],
    ['fx_dona', '기부', 'fixed', 80000, []],
    ['fx_gye', '모임계', 'fixed', 20000, []],
    ['fx_union', '노조비', 'fixed', 41000, []],
    ['rs_gym', '운동', 'reserve', 420000, ['PT', '기타운동']],
    ['rs_irr', '비정기', 'reserve', 360000, ['의료', '선물·경조사', '공연·문화', '가전·IT', '여행', '미로', '기타']],
    ['sv_youth', '청년도약', 'saving', 700000, []],
    ['sv_house', '주택청약', 'saving', 20000, []],
    ['sv_pension', '연금저축', 'saving', 250000, []],
    ['sv_isa', 'ISA', 'saving', 714000, []],
    ['in_salary', '급여', 'income', 0, []],
    ['in_bonus', '성과급', 'income', 0, []],
    ['in_welfare', '복지포인트', 'income', 0, []],
    ['in_etc', '기타수입', 'income', 0, ['환급·캐시백', '중고판매', '정산받음', '기타']],
    ['tr_card', '카드대금', 'transfer', 0, []],
    ['tr_self', '내 계좌 이체', 'transfer', 0, []],
    ['tr_settle', '정산·송금', 'transfer', 0, []]
  ];

  const DEFAULT_METHODS = [
    ['m_money', '머니카드', 'check'],
    ['m_shinhan', '신한 신용', 'credit'],
    ['m_woori', '우리 교통', 'credit'],
    ['m_welfare', '복지카드', 'credit'],
    ['m_hana', '하나 이체', 'transfer'],
    ['m_ibk', '기업 이체', 'transfer'],
    ['m_irr', '우리(비정기) 이체', 'transfer'],
    ['m_moneyacct', '머니통장 이체', 'transfer'],
    ['m_cash', '현금', 'cash'],
    ['m_payroll', '급여 공제', 'cash']
  ];

  // [키워드, 카테고리, 하위]  위에서부터 먼저 맞는 규칙 적용
  const DEFAULT_RULES = [
    ['쿠팡이츠', 'lv_food', '배달'], ['우아한형제들', 'lv_food', '배달'], ['배달의민족', 'lv_food', '배달'], ['요기요', 'lv_food', '배달'],
    ['OPENAI', 'fx_sub', 'AI·앱'], ['CHATGPT', 'fx_sub', 'AI·앱'], ['ANTHROPIC', 'fx_sub', 'AI·앱'], ['CLAUDE', 'fx_sub', 'AI·앱'],
    ['Prime Video', 'fx_sub', 'OTT'], ['NETFLIX', 'fx_sub', 'OTT'], ['넷플릭스', 'fx_sub', 'OTT'], ['유튜브', 'fx_sub', 'OTT'], ['티빙', 'fx_sub', 'OTT'],
    ['도시가스', 'fx_util', '도시가스'], ['텔레콤', 'fx_tel', ''],
    ['멜론티켓', 'rs_irr', '공연·문화'], ['인터파크', 'rs_irr', '공연·문화'], ['트래블월렛', 'rs_irr', '여행'],
    ['주식회사 카카오', 'rs_irr', '선물·경조사'],
    ['필라테스', 'rs_gym', 'PT'], ['밸런스홈', 'rs_gym', 'PT'], ['피트니스', 'rs_gym', 'PT'],
    ['커피', 'lv_food', '카페'], ['카페', 'lv_food', '카페'], ['폴바셋', 'lv_food', '카페'], ['할리스', 'lv_food', '카페'],
    ['투썸', 'lv_food', '카페'], ['공차', 'lv_food', '카페'], ['에스씨케이', 'lv_food', '카페'], ['스타벅스', 'lv_food', '카페'],
    ['에스프레소', 'lv_food', '카페'], ['베이커리', 'lv_food', '디저트'], ['쁘띠정동', 'lv_food', '디저트'], ['디저트', 'lv_food', '디저트'], ['케이크', 'lv_food', '디저트'], ['도넛', 'lv_food', '디저트'], ['성심당', 'lv_food', '디저트'], ['로쏘', 'lv_food', '디저트'],
    ['GS25', 'lv_food', '편의점'], ['이마트24', 'lv_food', '편의점'], ['씨유', 'lv_food', '편의점'], ['세븐일레븐', 'lv_food', '편의점'],
    ['하나로마트', 'lv_food', '장보기'], ['제로스토어', 'lv_food', '장보기'], ['컬리', 'lv_food', '장보기'], ['농라', 'lv_food', '장보기'],
    ['이마트', 'lv_food', '장보기'], ['홈플러스', 'lv_food', '장보기'],
    ['맥도날드', 'lv_food', '외식'], ['김밥', 'lv_food', '외식'], ['우동', 'lv_food', '외식'], ['식당', 'lv_food', '외식'], ['곱창', 'lv_food', '외식'], ['버거', 'lv_food', '외식'],
    ['다이소', 'lv_life', '생필품'],
    ['약국', 'lv_life', '의료·약국'], ['의원', 'lv_life', '의료·약국'], ['의윈', 'lv_life', '의료·약국'], ['병원', 'lv_life', '의료·약국'], ['이비인후과', 'lv_life', '의료·약국'],
    ['외과', 'lv_life', '의료·약국'], ['내과', 'lv_life', '의료·약국'], ['피부과', 'lv_life', '의료·약국'], ['치과', 'lv_life', '의료·약국'], ['한의원', 'lv_life', '의료·약국'],
    ['카카오T', 'fx_trans', '택시'], ['택시', 'fx_trans', '택시'], ['고속버스', 'fx_trans', '대중교통'], ['티머니', 'fx_trans', '대중교통'], ['코레일', 'fx_trans', '대중교통'],
    ['아모레', 'lv_pocket', '뷰티'], ['올리브영', 'lv_pocket', '뷰티'],
    ['리디', 'lv_pocket', '도서'], ['알라딘', 'lv_pocket', '도서'], ['교보문고', 'lv_pocket', '도서'], ['예스24', 'lv_pocket', '도서'],
    ['워프스페이스', 'lv_pocket', '앱결제'],
    ['PC', 'lv_pocket', '여가·문화'], ['뮤지엄', 'lv_pocket', '여가·문화'], ['CGV', 'lv_pocket', '여가·문화'], ['메가박스', 'lv_pocket', '여가·문화'], ['동행복권', 'lv_pocket', '여가·문화'],
    ['롯데쇼핑', 'lv_pocket', '쇼핑'], ['현대백화점', 'lv_pocket', '쇼핑'], ['신세계', 'lv_pocket', '쇼핑'], ['아이파크몰', 'lv_pocket', '쇼핑'],
    ['쿠팡', 'lv_pocket', '쇼핑'], ['네이버페이', 'lv_pocket', '쇼핑'], ['당근', 'lv_pocket', '쇼핑'], ['Amazon', 'lv_pocket', '쇼핑'], ['AMAZON', 'lv_pocket', '쇼핑'],
    ['에이에이치', 'lv_pocket', '쇼핑'], ['11번가', 'lv_pocket', '쇼핑'], ['G마켓', 'lv_pocket', '쇼핑'],
    // 통장 내역 전용
    ['롯손', 'fx_ins', ''], ['DB손', 'fx_ins', ''], ['손해보험', 'fx_ins', ''], ['생명', 'fx_ins', ''],
    ['고보협', 'fx_dona', ''], ['나비야', 'fx_dona', ''],
    ['신한카드', 'tr_card', ''], ['우리카드결제', 'tr_card', ''], ['삼성카드', 'tr_card', ''], ['현대카드', 'tr_card', ''], ['KB카드', 'tr_card', ''], ['카드결제', 'tr_card', ''],
    ['급여', 'in_salary', ''], ['캐시백', 'in_etc', '환급·캐시백'], ['포인트', 'in_etc', '환급·캐시백'], ['환불', 'in_etc', '환급·캐시백']
  ];
  // 반복 기록: [이름, 카테고리, 하위, 금액, 매월 일, 결제수단, 'fixed'=확정 | 'estimate'=예정(금액 확인 필요)]
  const DEFAULT_RECURRING = [
    ['급여', 'in_salary', '', 4150000, 20, 'm_hana', 'fixed'],
    ['구내식당·카페', 'lv_food', '구내식당', 80000, 20, 'm_payroll', 'fixed'],
    ['노조비', 'fx_union', '', 41000, 20, 'm_payroll', 'fixed'],
    ['나비야사랑해', 'fx_dona', '', 30000, 1, 'm_hana', 'fixed'],
    ['모임계', 'fx_gye', '', 20000, 1, 'm_hana', 'fixed'],
    ['전세대출 이자', 'fx_loan', '', 220000, 12, 'm_hana', 'fixed'],
    ['우리카드 교통', 'fx_trans', '대중교통', 100000, 14, 'm_woori', 'fixed'],
    ['통신비', 'fx_tel', '', 6050, 15, 'm_shinhan', 'fixed'],
    ['도시가스', 'fx_util', '도시가스', 10000, 19, 'm_shinhan', 'fixed'],
    ['DB손해보험', 'fx_ins', '', 30880, 21, 'm_hana', 'fixed'],
    ['DB손해보험(2)', 'fx_ins', '', 14220, 21, 'm_hana', 'fixed'],
    ['관리비(다빈치)', 'fx_mgmt', '', 25000, 21, 'm_hana', 'fixed'],
    ['청년도약계좌', 'sv_youth', '', 700000, 21, 'm_ibk', 'fixed'],
    ['주택청약', 'sv_house', '', 20000, 21, 'm_hana', 'fixed'],
    ['연금저축', 'sv_pension', '', 250000, 21, 'm_hana', 'fixed'],
    ['ISA', 'sv_isa', '', 714000, 21, 'm_hana', 'fixed'],
    ['관리비', 'fx_mgmt', '', 100000, 22, 'm_hana', 'fixed'],
    ['롯데손해보험', 'fx_ins', '', 134012, 26, 'm_hana', 'fixed'],
    ['고보협', 'fx_dona', '', 50000, 26, 'm_hana', 'fixed']
  ];
  const defaultRecurring = (startYm) => DEFAULT_RECURRING.map(([name, c, sub, amount, day, m, mode]) => ({ id: 'rc_' + c + '_' + day + '_' + name.length, name, cat: c, sub, amount, day, method: m, mode, active: true, startYm, updatedAt: 1 }));

  // 자산: kind = cash(현금성) reserve(적립 통장, 앱이 계산) saving(적금·청약) invest(투자) deposit(보증금) debt(부채)
  // link가 있으면 기준 금액 + 기준일 이후 그 카테고리로 넣은 돈을 더해서 현재 금액을 계산
  const DEFAULT_ASSETS = [
    ['a_emergency', '비상금 (파킹)', 'cash', ''], ['a_gym', '적립 통장 (운동+비정기)', 'reserve', 'rs_gym,rs_irr'],
    ['a_youth', '청년도약계좌', 'saving', 'sv_youth'], ['a_house', '주택청약', 'saving', 'sv_house'],
    ['a_pension', '연금저축', 'invest', 'sv_pension'], ['a_isa', 'ISA', 'invest', 'sv_isa'],
    ['a_deposit', '전세보증금', 'deposit', ''], ['a_loan', '전세대출', 'debt', '']
  ];
  const ASSET_KIND = { cash: ['현금성', 'var(--g-living)'], reserve: ['적립 통장', 'var(--g-reserve)'], saving: ['적금·청약', 'var(--g-fixed)'], invest: ['투자', 'var(--g-saving)'], deposit: ['보증금', 'var(--g-transfer)'], debt: ['부채', 'var(--bad)'] };
  const defaultAssets = () => DEFAULT_ASSETS.map(([id, name, kind, link], i) => ({ id, name, kind, link, base: 0, baseDate: todayStr(), order: i, updatedAt: 0 }));

  // 수입 행에서만 쓰는 규칙 대상 / 출금 행에서만 쓰는 대상
  const INCOME_ONLY = new Set(['in_salary', 'in_etc', 'in_bonus', 'in_welfare']);

  // ---------- 유틸 ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const won = n => (Math.round(n) || 0).toLocaleString('ko-KR');
  const man = n => { const v = n / 10000; return (Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 10) / 10).toLocaleString('ko-KR') + '만'; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const now = () => Date.now();
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const todayStr = () => ymd(new Date());

  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; t.setAttribute('role', 'status');
    document.body.appendChild(t); setTimeout(() => t.remove(), 2400);
  }

  // ---------- 저장소 (IndexedDB, 실패 시 localStorage) ----------
  const DB_NAME = 'salim-ledger', STORE = 'kv';
  function idb() {
    return new Promise((res, rej) => {
      try {
        const r = indexedDB.open(DB_NAME, 1);
        r.onupgradeneeded = () => r.result.createObjectStore(STORE);
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
  }
  async function kvGet(k) {
    try { const db = await idb(); return await new Promise((res, rej) => { const q = db.transaction(STORE).objectStore(STORE).get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
    catch (e) { try { const v = localStorage.getItem(DB_NAME + ':' + k); return v ? JSON.parse(v) : undefined; } catch (e2) { return undefined; } }
  }
  async function kvSet(k, v) {
    try { const db = await idb(); await new Promise((res, rej) => { const t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); }); }
    catch (e) { try { localStorage.setItem(DB_NAME + ':' + k, JSON.stringify(v)); } catch (e2) {} }
  }

  // ---------- 상태 ----------
  let S = null;      // 동기화되는 데이터
  let L = null;      // 이 기기에만 있는 설정
  const UI = { tab: 'home', ym: null, filter: 'all', q: '', importRows: null, page: 0, spage: 0, lgroup: 'date', lsort: 'new' };

  function freshState() {
    const t = now();
    return {
      v: 1,
      cats: DEFAULT_CATS.map(([id, name, group, budget, subs], i) => ({ id, name, group, budget, subs, order: i, updatedAt: 0 })),
      methods: DEFAULT_METHODS.map(([id, name, kind], i) => ({ id, name, kind, order: i, updatedAt: 0 })),
      rules: [],   // 사용자 규칙 (기본 규칙보다 먼저 적용)
      recurring: defaultRecurring(todayStr().slice(0, 7)),
      assets: defaultAssets(),
      tx: [],
      settings: { startDay: 1, myName: '', reserveStart: todayStr().slice(0, 7), reserveOpening: { rs_gym: 0, rs_irr: 0 }, updatedAt: 0 }
    };
  }

  async function load() {
    S = (await kvGet('state')) || freshState();
    L = (await kvGet('local')) || { deviceId: uid(), clientId: '', lastSync: 0 };
    UI.freshDevice = !(await kvGet('state'));
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    // 새 기본 카테고리가 추가된 경우 보충
    if (!S.recurring) S.recurring = defaultRecurring(todayStr().slice(0, 7));
    if (!S.assets) S.assets = defaultAssets();
    const have = new Set(S.cats.map(c => c.id));
    DEFAULT_CATS.forEach(([id, name, group, budget, subs], i) => { if (!have.has(id)) S.cats.push({ id, name, group, budget, subs, order: i, updatedAt: 0 }); });
    normalizeDefaults(S);
    migrateSavingSplit(S);
    migrateFoodSubs(S);
    // 새로 생긴 기본 결제수단·반복 기록 보충
    const hm = new Set(S.methods.map(m => m.id));
    DEFAULT_METHODS.forEach(([id, name, kind], i) => { if (!hm.has(id)) S.methods.push({ id, name, kind, order: i, updatedAt: 0 }); });
    const hr = new Set(S.recurring.map(r => r.id));
    defaultRecurring(todayStr().slice(0, 7)).forEach(r => { if (!hr.has(r.id)) S.recurring.push(r); });
    migratePayroll(S);
    migrateV17(S);
    migrateV26(S);
  }
  let saveTimer = null;
  function persist(changed = true) {
    kvSet('state', S);
    if (changed) { clearTimeout(saveTimer); saveTimer = setTimeout(() => Sync.auto(), 800); }
  }
  function saveLocal() { kvSet('local', L); }

  const cat = id => S.cats.find(c => c.id === id);
  const method = id => S.methods.find(m => m.id === id);
  const liveTx = () => S.tx.filter(t => !t.deleted);
  const catsOf = groups => S.cats.filter(c => !c.deleted && groups.includes(c.group)).sort((a, b) => a.order - b.order);

  // ---------- 기간 ----------
  function period(ym) {
    const [y, m] = ym.split('-').map(Number);
    const sd = Math.min(Math.max(parseInt(S.settings.startDay, 10) || 1, 1), 28);
    const start = new Date(y, m - 1, sd);
    const end = new Date(y, m, sd - 1);
    return { ym, start: ymd(start), end: ymd(end), days: Math.round((end - start) / 864e5) + 1, startD: start };
  }
  function curYm() {
    const d = new Date(); const sd = parseInt(S.settings.startDay, 10) || 1;
    if (d.getDate() < sd) d.setMonth(d.getMonth() - 1);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1);
  }
  function shiftYm(ym, k) { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + k, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  // 반영 기간(bm)이 지정된 내역은 날짜와 상관없이 그 달 예산에 잡힘
  const inPeriod = (t, p) => t.bm ? t.bm === p.ym : t.date >= p.start && t.date <= p.end;

  // ---------- 분류 ----------
  function classify(text, dir) {
    const s = String(text || '');
    const all = S.rules.filter(r => !r.deleted).map(r => [r.kw, r.cat, r.sub]).concat(DEFAULT_RULES);
    for (const [kw, c, sub] of all) {
      if (!kw || !s.toUpperCase().includes(String(kw).toUpperCase())) continue;
      const g = cat(c) && cat(c).group;
      if (dir === 'in' && g !== 'income' && g !== 'transfer') continue;
      if (dir === 'out' && INCOME_ONLY.has(c)) continue;
      return { cat: c, sub: sub || '' };
    }
    return null;
  }

  // ---------- 가져오기 파서 ----------
  function cellStr(v) { return v == null ? '' : String(v).trim(); }
  function parseAmount(v) { if (typeof v === 'number') return v; const n = Number(String(v || '').replace(/[,\s원]/g, '')); return isNaN(n) ? 0 : n; }
  function parseDate(v) {
    if (typeof v === 'number' && v > 20000 && v < 80000) {
      const d = new Date(Math.round((v - 25569) * 864e5)); const t = new Date(d.getTime() + d.getTimezoneOffset() * 6e4);
      return { date: ymd(t), time: pad(t.getHours()) + ':' + pad(t.getMinutes()) };
    }
    const m = /(\d{4})[.\-/년\s]*(\d{1,2})[.\-/월\s]*(\d{1,2})[^\d]*(?:(\d{1,2}):(\d{2}))?/.exec(String(v || ''));
    if (!m) return null;
    return { date: m[1] + '-' + pad(m[2]) + '-' + pad(m[3]), time: m[4] ? pad(m[4]) + ':' + m[5] : '' };
  }
  function findHeader(rows, need) {
    for (let i = 0; i < Math.min(rows.length, 20); i++) {
      const r = (rows[i] || []).map(cellStr);
      if (need.every(alts => alts.some(a => r.some(c => c.replace(/\s/g, '') === a)))) return { idx: i, cols: r };
    }
    return null;
  }
  const colOf = (cols, names) => { for (const n of names) { const i = cols.findIndex(c => c.replace(/\s/g, '') === n); if (i >= 0) return i; } return -1; };

  function parseImport(rows) {
    // 카드 이용내역
    let h = findHeader(rows, [['가맹점명', '이용가맹점', '가맹점', '이용하신곳'], ['금액', '이용금액', '결제금액', '승인금액'], ['거래일', '이용일', '이용일자', '거래일자', '승인일자', '이용일시']]);
    if (h) {
      const c = h.cols;
      const iD = colOf(c, ['거래일', '이용일', '이용일자', '거래일자', '승인일자', '이용일시']);
      const iM = colOf(c, ['가맹점명', '이용가맹점', '가맹점', '이용하신곳']);
      const iA = colOf(c, ['금액', '이용금액', '결제금액', '승인금액']);
      const iN = colOf(c, ['승인번호']);
      const iC = colOf(c, ['취소상태', '취소여부']);
      const out = [];
      for (const r of rows.slice(h.idx + 1)) {
        const dt = parseDate(r[iD]); if (!dt) continue;
        const merchant = cellStr(r[iM]); let amt = parseAmount(r[iA]);
        if (!merchant && !amt) continue;
        const cancel = iC >= 0 && /취소/.test(cellStr(r[iC]));
        if (cancel && amt > 0) amt = -amt;
        const k = classify(merchant, 'out');
        out.push({ date: dt.date, time: dt.time, merchant, amount: amt, dir: 'out', cat: k ? k.cat : '', sub: k ? k.sub : '',
          key: ['card', dt.date, dt.time, merchant, amt, iN >= 0 ? cellStr(r[iN]) : ''].join('|') });
      }
      return { kind: 'card', label: '카드 이용내역', rows: out, defaultMethod: 'm_shinhan' };
    }
    // 은행 거래내역
    h = findHeader(rows, [['출금', '출금액', '찾으신금액', '출금금액'], ['입금', '입금액', '맡기신금액', '입금금액'], ['거래일시', '거래일', '거래일자']]);
    if (h) {
      const c = h.cols;
      const iD = colOf(c, ['거래일시', '거래일', '거래일자']);
      const iT = colOf(c, ['거래시간']);
      const iO = colOf(c, ['출금', '출금액', '찾으신금액', '출금금액']);
      const iI = colOf(c, ['입금', '입금액', '맡기신금액', '입금금액']);
      const iB = colOf(c, ['거래후잔액', '잔액', '거래후잔고']);
      const iDesc = colOf(c, ['거래내용', '적요', '내용', '기재내용']);
      const iWho = colOf(c, ['상대계좌예금주명', '받는분', '보낸분', '예금주명', '거래점']);
      const iMemo = colOf(c, ['송금메시지', '메모']);
      const me = (S.settings.myName || '').trim();
      const out = [];
      for (const r of rows.slice(h.idx + 1)) {
        const dt = parseDate(cellStr(r[iD]) + (iT >= 0 ? ' ' + cellStr(r[iT]) : '')); if (!dt) continue;
        const o = parseAmount(r[iO]), inc = parseAmount(r[iI]);
        if (!o && !inc) continue;
        const desc = cellStr(r[iDesc]), who = iWho >= 0 ? cellStr(r[iWho]) : '';
        const merchant = desc || who;
        const text = desc + ' ' + who + ' ' + (iMemo >= 0 ? cellStr(r[iMemo]) : '');
        const dir = o ? 'out' : 'in';
        let k = null;
        if (me && (desc.includes(me) || who.replace(/\s/g, '').includes(me)) && !/급여/.test(desc)) k = { cat: 'tr_self', sub: '' };
        if (!k) k = classify(text, dir);
        if (!k && dir === 'in') k = { cat: 'in_etc', sub: '기타' };
        if (dir === 'in' && inc <= 10) k = { cat: 'tr_self', sub: '' };   // 1원 인증 등
        out.push({ date: dt.date, time: dt.time, merchant, memo: who && who !== desc ? who : '', amount: o || inc, dir, cat: k ? k.cat : '', sub: k ? k.sub : '',
          key: ['bank', dt.date, dt.time, merchant, o, inc, iB >= 0 ? cellStr(r[iB]) : ''].join('|') });
      }
      return { kind: 'bank', label: '통장 거래내역', rows: out, defaultMethod: 'm_ibk' };
    }
    throw new Error('형식을 알아보지 못했어요. 카드 이용내역(가맹점명·금액·거래일) 또는 통장 거래내역(출금·입금·거래일시) 엑셀을 올려주세요.');
  }

  // ---------- 반복 기록 생성 ----------
  function monthDate(ym, day) { const [y, m] = ym.split('-').map(Number); const last = new Date(y, m, 0).getDate(); return ym + '-' + pad(Math.min(day, last)); }
  function generateRecurring() {
    const today = todayStr(); const thisYm = today.slice(0, 7);
    const byId = new Set(S.tx.map(t => t.id));
    let n = 0;
    for (const r of (S.recurring || [])) {
      if (r.deleted || !r.active) continue;
      for (let ym = r.startYm || thisYm; ym <= thisYm; ym = shiftYm(ym, 1)) {
        const date = monthDate(ym, r.day);
        if (date > today) break;
        const id = 'r_' + r.id + '_' + ym;          // 기기마다 같은 ID → 동기화 시 중복 없음
        if (byId.has(id)) continue;
        const ts = new Date(date).getTime();        // 고정 타임스탬프 → 사용자가 고치거나 지운 쪽이 항상 이김
        S.tx.push({ id, recurId: r.id, recurYm: ym, source: 'recurring', pending: r.mode === 'estimate', createdAt: ts, updatedAt: ts,
          date, time: '', merchant: r.name, memo: '', amount: r.amount, cat: r.cat, sub: r.sub || '', method: r.method });
        byId.add(id); n++;
      }
    }
    if (n) persist();
    return n;
  }
  // 가져온 실제 내역과 반복 기록 맞추기: 같은 카테고리(수입은 수입끼리) + 날짜 ±10일 + 금액 차이(확정 ±10%, 예정 ±50%)
  function findRecurringMatch(row, used) {
    const d0 = new Date(row.date).getTime();
    const g = cat(row.cat) ? cat(row.cat).group : null;
    let best = null, bestScore = 1e9;
    for (const t of liveTx()) {
      if (t.source !== 'recurring' || t.importKey || used.has(t.id)) continue;
      const tg = cat(t.cat) ? cat(t.cat).group : null;
      if (!((row.cat && t.cat === row.cat) || (g === 'income' && tg === 'income'))) continue;
      const days = Math.abs(new Date(t.date).getTime() - d0) / 864e5;
      const diff = Math.abs(row.amount - t.amount) / Math.max(Math.abs(t.amount), 1);
      const rec = (S.recurring || []).find(r => r.id === t.recurId);
      const tol = rec && rec.mode === 'fixed' ? 0.1 : g === 'income' ? 0.3 : 0.5;
      if (days > 10 || diff > tol) continue;
      const score = days / 10 + diff;
      if (score < bestScore) { best = t; bestScore = score; }
    }
    return best;
  }

  // ---------- 집계 ----------
  function stats(ym) {
    const p = period(ym);
    const txs = liveTx().filter(t => inPeriod(t, p));
    const byCat = {};
    let income = 0, spend = 0, saving = 0;
    for (const t of txs) {
      const c = cat(t.cat); const g = c ? c.group : 'living';
      const a = t.amount;
      if (g === 'income') income += a;
      else if (g === 'saving') saving += a;
      else if (g === 'transfer') { /* 제외 */ }
      else spend += a;
      const id = c ? c.id : '_unc';
      byCat[id] = (byCat[id] || 0) + a;
    }
    return { p, txs, byCat, income, spend, saving };
  }
  function reserveBalance(cid) {
    const c = cat(cid); if (!c) return 0;
    const start = S.settings.reserveStart || todayStr().slice(0, 7);
    // 적립일(기본 21일)이 지난 달만 적립된 것으로 계산 (달력 기준 월)
    const today = todayStr(), thisYm = today.slice(0, 7), day = reserveDay();
    let months = 0;
    for (let ym = start; ym <= thisYm; ym = shiftYm(ym, 1)) { if (ym < thisYm || Number(today.slice(8)) >= day) months++; }
    const p0 = period(start);
    const used = liveTx().filter(t => t.cat === cid && t.date >= p0.start).reduce((s, t) => s + t.amount, 0);
    return (Number((S.settings.reserveOpening || {})[cid]) || 0) + months * (c.budget || 0) - used;
  }
  // 머니통장 흐름: 생활비 카테고리 지출 + 머니통장(머니카드·머니통장 이체)으로 낸 다른 지출(구독 등) − 머니통장으로 들어온 수입(이자·환불 등)
  const isWallet = t => t.method === 'm_money' || t.method === 'm_moneyacct';
  function walletFlow(st) {
    const living = catsOf(['living']).reduce((s, c) => s + (st.byCat[c.id] || 0), 0);
    let extra = 0, inc = 0;
    for (const t of st.txs) {
      if (!isWallet(t)) continue;
      const c = cat(t.cat); const g = c ? c.group : 'living';
      if (g === 'income') inc += t.amount;
      else if (g !== 'living' && GROUPS[g].spend) extra += t.amount;
    }
    return { living, extra, inc, spent: living + extra };
  }
  // 생활비 이월: 시작 월부터 지난달까지 (예산 − 쓴 돈)을 누적. 설정에서 끌 수 있음
  function livingCarry(ym) {
    if (S.settings.carry === false) return 0;
    const start = S.settings.carryStart || S.settings.reserveStart || ym;
    const living = catsOf(['living']);
    const base = living.reduce((s, c) => s + (c.budget || 0), 0);
    let carry = 0;
    for (let m = start; m < ym; m = shiftYm(m, 1)) {
      const w = walletFlow(stats(m));
      carry += base + w.inc - w.spent;
    }
    return carry;
  }
  // 적립 통장 잔액: 시작 잔액 + 매달 적립(기본은 예산, 그 달에 실제로 넣은 금액을 입력했으면 그 금액) − 쓴 돈
  function reserveDeposit(ym, ids) {
    const act = (S.settings.reserveActual || {})[ym];
    return act != null ? Number(act) || 0 : ids.reduce((t, id) => { const c = cat(id); return t + (c ? c.budget || 0 : 0); }, 0);
  }
  function reserveAuto(a) {
    const ids = String(a.link).split(',').filter(Boolean);
    const start = S.settings.reserveStart || todayStr().slice(0, 7), today = todayStr(), thisYm = today.slice(0, 7);
    let dep = 0;
    for (let ym = start; ym <= thisYm; ym = shiftYm(ym, 1)) { if (ym < thisYm || Number(today.slice(8)) >= reserveDay()) dep += reserveDeposit(ym, ids); }
    const p0 = period(start);
    const used = liveTx().filter(t => ids.includes(t.cat) && t.date >= p0.start).reduce((t, x) => t + x.amount, 0);
    const open = ids.reduce((t, id) => t + (Number((S.settings.reserveOpening || {})[id]) || 0), 0);
    return open + dep - used;
  }
  function assetValue(a) {
    if (a.kind === 'reserve' && a.link) return reserveAuto(a) + (Number(a.adjust) || 0);
    let v = Number(a.base) || 0;
    if (a.link) v += liveTx().filter(t => t.cat === a.link && t.date >= (a.baseDate || '0000') && !t.pending).reduce((s, t) => s + t.amount, 0);
    return a.kind === 'debt' ? -Math.abs(v) : v;
  }
  const liveAssets = () => (S.assets || []).filter(a => !a.deleted).sort((a, b) => a.order - b.order);
  function reserveDay() { return Math.min(Math.max(parseInt(S.settings.reserveDay, 10) || 21, 1), 31); }
  function reservedThisMonth() { return todayStr().slice(0, 7) >= (S.settings.reserveStart || '') && Number(todayStr().slice(8)) >= reserveDay(); }
  function stateOf(spent, budget, pacePct) {
    if (!budget) return 'ok';
    const r = spent / budget;
    if (r > 1) return 'bad';
    if (r > Math.max(pacePct + 0.1, 0.85)) return 'warn';
    return 'ok';
  }

  // ---------- 급여 공제 (구내식당·노조비) ----------
  // 급여 기록 = 하나 입금액 + 구내식당 + 노조비 (공제 항목은 '급여 공제' 결제수단 지출로 따로 기록돼 생활비·고정지출에 잡힘)
  function payRecs() {
    const live = (S.recurring || []).filter(r => !r.deleted);
    return { sal: live.find(r => r.cat === 'in_salary'), can: live.find(r => r.cat === 'lv_food' && r.method === 'm_payroll'), uni: live.find(r => r.cat === 'fx_union' && r.method === 'm_payroll') };
  }
  function payInfo(ym) {
    const R = payRecs(); if (!R.sal || !R.can || !R.uni) return null;
    const p = period(ym), T = {}, D = {};
    ['sal', 'can', 'uni'].forEach(k => {
      T[k] = liveTx().find(t => t.recurId === R[k].id && inPeriod(t, p));
      const d1 = monthDate(ym, R[k].day); D[k] = d1 >= p.start && d1 <= p.end ? d1 : monthDate(shiftYm(ym, 1), R[k].day);   // 이 기간의 급여일
    });
    // 급여일이 지났는데 기록이 없으면(지웠으면) 0원, 아직 안 지났으면 반복 기록의 예정 금액
    const amt = k => T[k] ? T[k].amount : D[k] <= todayStr() ? 0 : R[k].amount;
    const sal = amt('sal'), can = amt('can'), uni = amt('uni');
    return { R, T, D, sal, can, uni, net: sal - can - uni, live: !!(T.sal || T.can || T.uni) };
  }
  // v = { net, can, uni } 중 고친 것만. 입금액(net)은 그대로 두고 급여 기록을 맞춤. 최신 기간이면 다음 달 기본값도 같이 갱신
  function setPay(ym, v) {
    const I = payInfo(ym); if (!I) return;
    const can = v.can != null ? v.can : I.can, uni = v.uni != null ? v.uni : I.uni, net = v.net != null ? v.net : I.net;
    const vals = { can, uni, sal: net + can + uni }, t = now(), latest = ym >= curYm();
    Object.keys(vals).forEach(k => {
      const r = I.R[k]; let x = I.T[k];
      if (latest) { r.amount = vals[k]; r.updatedAt = Math.max(t, (r.updatedAt || 0) + 1); }
      if (!x && vals[k]) {   // 기록이 없으면(지웠거나 급여일 전이면) 되살리거나 급여일 날짜로 미리 만듦 → 예산 탭에 바로 반영
        const id = 'r_' + r.id + '_' + I.D[k].slice(0, 7); x = S.tx.find(y => y.id === id);
        if (x) x.deleted = false;
        else { const ts = new Date(I.D[k]).getTime(); x = { id, recurId: r.id, recurYm: I.D[k].slice(0, 7), source: 'recurring', pending: false, createdAt: ts, updatedAt: ts, date: I.D[k], time: '', merchant: r.name, memo: '', amount: vals[k], cat: r.cat, sub: r.sub || '', method: r.method }; S.tx.push(x); }
      }
      if (x) { x.amount = vals[k]; x.pending = false; x.updatedAt = Math.max(t, (x.updatedAt || 0) + 1); }
    });
    persist();
  }
  // 설정 > 기본 첫 줄. 급여가 곧 들어오는 시기(기간 끝 5일 전부터)에는 다음 기간을 먼저 보여줌
  function payYm() {
    if (UI.payYm) return UI.payYm;
    const c = curYm(), p = period(c);
    return (new Date(p.end) - new Date(todayStr())) / 864e5 <= 5 ? shiftYm(c, 1) : c;
  }
  function payCard() {
    const ym = payYm(), I = payInfo(ym); if (!I) return '';
    const p = period(ym), lBase = catsOf(['living']).reduce((s, c) => s + (c.budget || 0), 0);
    const f = (k, v, n) => `<label>${n}<input class="num" inputmode="numeric" data-pay="${k}" value="${won(v)}" aria-label="${n}"></label>`;
    return `<h2>급여 공제</h2><div class="card set pay">
      <div class="pay-h"><span class="pay-m"><button data-paym="-1" aria-label="이전 급여">‹</button><b>${p.start.slice(5).replace('-', '.')} ~ ${p.end.slice(5).replace('-', '.')} 기간</b><button data-paym="1" aria-label="다음 급여">›</button></span><span class="muted small">${I.live ? '고치면 바로 반영' : '급여일에 자동 반영'}</span></div>
      <div class="pay-g">${f('net', I.net, '하나 입금액')}${f('can', I.can, '구내식당·카페')}${f('uni', I.uni, '노조비')}</div>
      <div class="pay-t"><span class="pay-l">머니통장 이체<small class="muted">생활비 ${man(lBase)} − 구내식당 ${man(I.can)}</small></span><b class="num">${won(Math.max(lBase - I.can, 0))}원</b></div>
    </div>`;
  }
  function bindPay(el) {
    $$('[data-pay]', el).forEach(inp => inp.onchange = () => { const v = Number(inp.value.replace(/[^\d]/g, '')) || 0; setPay(payYm(), { [inp.dataset.pay]: v }); renderSettings(); toast('급여 공제를 반영했어요'); });
    $$('[data-paym]', el).forEach(b => b.onclick = () => { UI.payYm = shiftYm(payYm(), +b.dataset.paym); renderSettings(); });
  }

  // ---------- 렌더: 홈 ----------
  function renderHome() {
    const el = $('#view-home');
    const st = stats(UI.ym);
    const p = st.p;
    const today = todayStr();
    const elapsed = today < p.start ? 0 : today > p.end ? p.days : Math.round((new Date(today) - new Date(p.start)) / 864e5) + 1;
    const pace = elapsed / p.days;

    if (!liveTx().length) {
      el.innerHTML = `<div class="card empty">
        ${fbConf() && !Sync.user ? `<div class="banner" style="text-align:left">이전에 쓰던 데이터가 있다면 먼저 <b>구글로 로그인</b>하세요. 저장된 데이터를 불러와서 새로 입력한 내역과 합쳐요.<br><button class="btn" id="restoreBtn" style="margin-top:8px">구글로 로그인하고 불러오기</button></div>` : ''}
        <b>아직 기록이 없어요</b>
        <p>아래 <b>+</b> 버튼으로 바로 입력하거나, 카드·통장 엑셀을 가져와서 시작하세요.</p>
        <div class="btns"><button class="btn" data-go="import">엑셀 가져오기</button><button class="btn ghost" id="loadSample">예시 데이터로 둘러보기</button></div>
      </div>` + pager(st, pace);
      $('#loadSample', el).onclick = loadSample;
      const rb = $('#restoreBtn', el); if (rb) rb.onclick = () => Sync.run(true);
      bindPager(el);
      return;
    }

    const living = catsOf(['living']);
    const wf = walletFlow(st);
    const lBase = living.reduce((s, c) => s + (c.budget || 0), 0);
    const carry = livingCarry(UI.ym);
    // 급여에서 빠진 구내식당·카페는 '이체 금액'에서 미리 뺀 걸로 보여줌 (이체액 = 생활비 예산 − 구내식당 공제)
    const txDed = st.txs.filter(t => t.method === 'm_payroll' && living.some(c => c.id === t.cat)).reduce((s, t) => s + t.amount, 0);
    const PI = payInfo(UI.ym);   // 설정 > 급여 공제에 보이는 구내식당 금액 (급여일 전이면 입력/기본 금액)
    const ded = PI ? Math.max(PI.can, txDed) : txDed;
    const lBudget = lBase - ded + carry + wf.inc;
    const lSpent = wf.spent - txDed;
    const left = lBudget - lSpent;
    const fair = Math.round(lBudget * pace);
    const s = stateOf(lSpent, lBudget, pace);
    const daysLeft = today < p.start ? p.days : today > p.end ? 0 : p.days - elapsed + 1;
    const perDay = daysLeft > 0 ? Math.max(left, 0) / daysLeft : 0;
    const chip = s === 'ok' ? '<span class="chip ok">예산 안</span>' : s === 'warn' ? '<span class="chip warn">빠르게 쓰는 중</span>' : '<span class="chip bad">초과</span>';
    const unc = st.txs.filter(t => !cat(t.cat)).length;
    const pend = st.txs.filter(t => t.pending);
    const sample = liveTx().some(t => t.sample);

    el.innerHTML = `
      ${sample ? '<div class="banner">예시 데이터가 들어 있어요. <button class="btn ghost" id="clearSample" style="padding:4px 10px;margin-left:6px">예시 지우기</button></div>' : ''}
      ${pend.length ? `<button class="card alert" data-go="list" data-filter="pending">금액 확인 필요 ${pend.length}건 (예정 ${won(pend.reduce((s, t) => s + t.amount, 0))}원) — 눌러서 확정</button>` : ''}
      ${unc ? `<button class="card alert" data-go="list" data-filter="unc">미분류 ${unc}건 — 눌러서 분류하기</button>` : ''}
      <div class="dash">
        <div class="card living">
          <div class="lv-top">
            ${donut(lSpent, lBudget, pace, s)}
            <div class="lv-info">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><span class="lbl">머니통장 잔액</span>${chip}</div>
              <div class="big" style="${left < 0 ? 'color:var(--bad)' : ''}">${won(left)}<span class="unit"> 원</span></div>
              <div class="kv"><span>쓴 돈</span><b class="num">${won(lSpent)} / ${won(lBudget)}</b></div>
              <div class="kv"><span>오늘까지 적정</span><b class="num">${won(fair)}</b></div>
              <div class="kv"><span>${daysLeft > 0 ? `남은 ${daysLeft}일 하루` : '기간 종료'}</span><b class="num">${daysLeft > 0 ? won(perDay) : '-'}</b></div>
              <div class="kv"><span>지난달 이월</span><b class="num" style="color:${carry > 0 ? 'var(--g-income)' : carry < 0 ? 'var(--bad)' : 'inherit'}">${carry ? (carry > 0 ? '+' : '−') + won(Math.abs(carry)) : (UI.ym <= (S.settings.carryStart || S.settings.reserveStart || UI.ym) ? '첫 달' : '0')}</b></div>
            </div>
          </div>
          <div class="mini">${living.map(c => { const v = st.byCat[c.id] || 0, ss = stateOf(v, c.budget, pace); return `<div class="mi"><div class="mi-h"><span>${esc(c.name)}</span><span class="num">${man(v)} / ${man(c.budget)}</span></div><div class="meter ${ss}"><i style="width:${Math.min(v / (c.budget || 1), 1) * 100}%;${ss === 'ok' ? 'background:var(--g-living)' : ''}"></i><b style="left:${Math.min(pace, 1) * 100}%"></b></div></div>`; }).join('')}</div>
          ${wf.inc || wf.extra ? `<div class="small muted" style="margin-bottom:4px">${wf.inc ? '기타 입금 +' + won(wf.inc) : ''}${wf.inc && wf.extra ? ' · ' : ''}${wf.extra ? '구독 등 머니통장 결제 −' + won(wf.extra) : ''}</div>` : ''}
          ${ded ? `<div class="small muted" style="margin-bottom:4px">이체 ${won(lBase - ded)} = 생활비 ${man(lBase)} − 구내식당 ${won(ded)}</div>` : ''}
          <div class="small muted">${p.start.slice(5).replace('-', '.')} ~ ${p.end.slice(5).replace('-', '.')} · ${elapsed}/${p.days}일</div>
        </div>
      </div>
      ${pager(st, pace)}
      ${compareCard()}
    `;
    const cs = $('#clearSample', el); if (cs) cs.onclick = clearSample;
    bindPager(el);
    const cd = $('.cmpd', el); if (cd) cd.addEventListener('toggle', () => { UI.cmpOpen = cd.open; });
  }

  // ----- 대시보드 부품 -----
  function donut(spent, budget, pace, state) {
    const r = 42, C = 2 * Math.PI * r, f = Math.min(spent / (budget || 1), 1), pa = Math.min(pace, 1) * 2 * Math.PI - Math.PI / 2;
    const color = state === 'bad' ? 'var(--bad)' : state === 'warn' ? 'var(--warn)' : 'var(--g-living)';
    return `<svg class="donut" viewBox="0 0 100 100" role="img" aria-label="생활비 ${Math.round(f * 100)}% 사용">
      <circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--surface2)" stroke-width="11"/>
      <circle cx="50" cy="50" r="${r}" fill="none" stroke="${color}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${(C * f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/>
      <line x1="${(50 + 33 * Math.cos(pa)).toFixed(1)}" y1="${(50 + 33 * Math.sin(pa)).toFixed(1)}" x2="${(50 + 50 * Math.cos(pa)).toFixed(1)}" y2="${(50 + 50 * Math.sin(pa)).toFixed(1)}" stroke="var(--fg)" stroke-width="1.6" opacity=".6"/>
      <text x="50" y="47" text-anchor="middle" font-size="17" font-weight="700" fill="var(--fg)" font-family="var(--mono)">${Math.round(spent / (budget || 1) * 100)}%</text>
      <text x="50" y="62" text-anchor="middle" font-size="9" fill="var(--muted)">사용</text></svg>`;
  }
  function stackBar(parts, total) {
    const sum = total || parts.reduce((s, x) => s + Math.max(x[1], 0), 0) || 1;
    return `<div class="stack">${parts.filter(x => x[1] > 0).map(([n, v, c]) => `<i style="width:${(v / sum * 100).toFixed(2)}%;background:${c}" title="${esc(n)} ${won(v)}"></i>`).join('')}</div>`;
  }
  function flowCard(st) {
    const g = id => catsOf([id]).reduce((s, c) => s + (st.byCat[c.id] || 0), 0);
    const budgetTotal = catsOf(['fixed', 'living', 'reserve', 'saving']).reduce((s, c) => s + (c.budget || 0), 0);
    const inc = st.income || budgetTotal;
    const parts = [['고정지출', g('fixed'), 'var(--g-fixed)'], ['생활비', g('living'), 'var(--g-living)'], ['적립', g('reserve'), 'var(--g-reserve)'], ['저축·투자', g('saving'), 'var(--g-saving)']];
    const used = parts.reduce((s, x) => s + x[1], 0), rest = inc - used;
    parts.push(['남은 돈', Math.max(rest, 0), 'var(--surface2)']);
    return `<div class="card">
      <div class="card-h"><b>이번 달 돈의 흐름</b><span class="muted small">${st.income ? '수입 ' + won(st.income) : '수입 기록 전 · 예산 ' + won(budgetTotal) + ' 기준'}</span></div>
      ${stackBar(parts, Math.max(inc, used))}
      <div class="legend">${parts.map(([n, v, c]) => `<div><span class="dot" style="background:${c};${n === '남은 돈' ? 'outline:1px solid var(--line)' : ''}"></span><span>${n}</span><b class="num">${man(v)}</b></div>`).join('')}</div>
      ${st.saving && st.income ? `<div class="small muted">저축률 <b style="color:var(--fg)">${Math.round(st.saving / st.income * 100)}%</b></div>` : ''}
    </div>`;
  }
  function assetCard() {
    const as = liveAssets().map(a => [a, assetValue(a)]);
    const pos = as.filter(([a, v]) => v > 0), debt = as.filter(([a, v]) => v < 0);
    const total = as.reduce((s, x) => s + x[1], 0);
    if (!as.some(([a, v]) => v)) return `<div class="card"><div class="card-h"><b>자산 현황</b></div><p class="small muted" style="margin:0"><b>자산</b> 탭에서 지금 잔액(비상금, 청약, 보증금, 대출 등)을 한 번 입력하면 여기에 순자산이 보여요. 저축·투자는 이후 매달 넣은 만큼 자동으로 더해져요.</p><button class="btn ghost" data-go="assets" style="margin-top:8px">자산 입력하기</button></div>`;
    const byKind = {}; as.forEach(([a, v]) => { byKind[a.kind] = (byKind[a.kind] || 0) + v; });
    return `<div class="card">
      <div class="card-h"><b>자산 현황</b><span class="muted small">순자산</span></div>
      <div class="big" style="font-size:24px">${won(total)}<span class="unit"> 원</span></div>
      ${stackBar(Object.keys(ASSET_KIND).filter(k => k !== 'debt').map(k => [ASSET_KIND[k][0], byKind[k] || 0, ASSET_KIND[k][1]]))}
      <div class="legend">${Object.keys(ASSET_KIND).filter(k => byKind[k]).map(k => `<div><span class="dot" style="background:${ASSET_KIND[k][1]}"></span><span>${ASSET_KIND[k][0]}</span><b class="num" style="${k === 'debt' ? 'color:var(--bad)' : ''}">${man(byKind[k])}</b></div>`).join('')}</div>
      <details class="adetail"><summary class="small muted">항목별 보기</summary>${as.filter(x => x[1]).map(([a, v]) => `<div class="kv"><span>${esc(a.name)}</span><b class="num" style="${v < 0 ? 'color:var(--bad)' : ''}">${won(v)}</b></div>`).join('')}</details>
    </div>`;
  }
  // 지난달과 비교 + 최근 6개월 생활비 사용률
  function compareCard() {
    const cur = stats(UI.ym), prev = stats(shiftYm(UI.ym, -1));
    const g = (st, id) => catsOf([id]).reduce((s, c) => s + (st.byCat[c.id] || 0), 0);
    const tiles = [['living', '생활비'], ['fixed', '고정지출'], ['reserve', '적립 사용'], ['saving', '저축·투자']].map(([id, n]) => {
      const a = g(cur, id), b = g(prev, id), d = a - b;
      const good = id === 'saving' ? d >= 0 : d <= 0;
      return `<div class="ct"><span class="ct-n"><span class="dot" style="background:${GROUPS[id].color}"></span>${n}</span><b class="num">${man(a)}</b>
        <span class="ct-d" style="color:${!d || !b ? 'var(--muted)' : good ? 'var(--ok)' : 'var(--bad)'}">${!b ? '지난달 기록 없음' : (d > 0 ? '▲ ' : d < 0 ? '▼ ' : '') + (d ? man(Math.abs(d)) : '변화 없음')}</span></div>`;
    }).join('');
    const months = []; for (let k = 5; k >= 0; k--) months.push(shiftYm(UI.ym, -k));
    const base = catsOf(['living']).reduce((s, c) => s + (c.budget || 0), 0) || 1;
    const pills = months.map(m => { const v = g(stats(m), 'living'), r = v / base, cls = !v ? 'none' : r > 1 ? 'bad' : r > 0.9 ? 'warn' : 'ok';
      return `<div class="mp ${cls} ${m === UI.ym ? 'cur' : ''}"><span>${Number(m.slice(5))}월</span><b class="num">${v ? Math.round(r * 100) + '%' : '-'}</b><small class="num">${v ? man(v) : ''}</small></div>`; }).join('');
    return `<details class="card cmpd" ${UI.cmpOpen ? 'open' : ''}>
      <summary><b>지난달과 비교 · 6개월 추이</b><span class="muted small">${Number(shiftYm(UI.ym, -1).slice(5))}월 대비</span></summary>
      <div class="in2"><div class="ctiles">${tiles}</div>
      <div class="card-h" style="margin:10px 0 6px"><b style="font-size:13px">최근 6개월 생활비</b><span class="muted small">예산 대비 사용률</span></div>
      <div class="mpills">${pills}</div></div>
    </details>`;
  }
  // ----- 자산 탭 -----
  function assetChange(a) {   // 이번 기간 변화
    const st = stats(UI.ym);
    if (a.kind === 'reserve' && a.link) { const ids = String(a.link).split(',').filter(Boolean); return (reservedThisMonth() ? reserveDeposit(UI.ym, ids) : 0) - ids.reduce((t, id) => t + (st.byCat[id] || 0), 0); }
    if (a.link) return st.txs.filter(t => t.cat === a.link && !t.pending && t.date >= (a.baseDate || '0000')).reduce((s, t) => s + t.amount, 0);
    return null;
  }
  function renderAssets() {
    const el = $('#view-assets');
    const hide = !!UI.hideAssets;
    const M = v => hide ? '•••••' : won(v);
    const as = liveAssets().map(a => ({ a, v: assetValue(a), d: assetChange(a) }));
    const total = as.reduce((s, x) => s + x.v, 0);
    const delta = as.reduce((s, x) => s + (x.d || 0), 0);
    const byKind = {}; as.forEach(x => { byKind[x.a.kind] = (byKind[x.a.kind] || 0) + x.v; });
    const pos = Object.keys(ASSET_KIND).filter(k => k !== 'debt' && byKind[k] > 0);
    const posSum = pos.reduce((s, k) => s + byKind[k], 0) || 1;
    const empty = !as.some(x => x.v);
    const edit = !!UI.assetEdit;
    el.innerHTML = `
      <div class="card">
        <div class="card-h"><b>순자산</b><button class="eye" id="eyeBtn" aria-pressed="${hide}">${hide ? '금액 보기' : '금액 가리기'}</button></div>
        <div class="big">${M(total)}<span class="unit"> 원</span></div>
        <div class="small" style="margin-top:4px;color:${delta > 0 ? 'var(--ok)' : delta < 0 ? 'var(--bad)' : 'var(--muted)'}">이번 달 ${delta > 0 ? '+' : delta < 0 ? '−' : ''}${hide ? '•••' : won(Math.abs(delta))}원</div>
      </div>
      ${empty ? '' : `<div class="card">
        <div class="card-h"><b>구성</b><span class="muted small">부채 제외</span></div>
        <div class="kbars">${pos.map(k => `<div class="kb"><div class="kb-h"><span><span class="dot" style="background:${ASSET_KIND[k][1]}"></span>${ASSET_KIND[k][0]}</span><span class="num">${hide ? '' : man(byKind[k]) + ' · '}${Math.round(byKind[k] / posSum * 100)}%</span></div><div class="kb-bar"><i style="width:${(byKind[k] / posSum * 100).toFixed(1)}%;background:${ASSET_KIND[k][1]}"></i></div></div>`).join('')}
        ${byKind.debt ? `<div class="kb"><div class="kb-h"><span><span class="dot" style="background:var(--bad)"></span>부채</span><span class="num" style="color:var(--bad)">${hide ? '•••' : man(byKind.debt)}</span></div></div>` : ''}</div>
      </div>`}
      <div class="card">
        <div class="card-h"><b>항목별</b><button class="eye" id="aEdit">${edit ? '완료' : '항목 편집'}</button></div>
        <div class="small muted" style="margin-bottom:6px">${hide ? '' : '금액을 눌러 지금 잔액으로 고치면, 그 뒤로 납입·적립이 자동으로 더해져요. 투자는 가끔 평가금액으로 고쳐 주세요.'}</div>
        ${as.map(x => `<div class="arow"><span class="dot" style="background:${ASSET_KIND[x.a.kind][1]}"></span><span class="an">${esc(x.a.name)}<small>${ASSET_KIND[x.a.kind][0]}${x.d ? ' · 이번 달 ' + (x.d > 0 ? '+' : '−') + (hide ? '•••' : won(Math.abs(x.d))) : ''}</small></span>
          <span class="av">${hide ? `<b class="num">${M(x.v)}</b>` : `<input class="ainp num" inputmode="numeric" data-aval="${x.a.id}" value="${won(Math.abs(x.v))}" aria-label="${esc(x.a.name)} 금액" style="${x.v < 0 ? 'color:var(--bad)' : ''}">`}</span>${edit ? `<button data-adel="${x.a.id}" class="adel">삭제</button>` : ''}</div>`).join('')}
        ${edit ? `<div class="row2" style="margin-top:10px"><input class="search" id="aName" placeholder="새 항목 이름 (예: 주식 계좌)"><select class="search" id="aKind">${Object.keys(ASSET_KIND).filter(k => k !== 'reserve').map(k => `<option value="${k}">${ASSET_KIND[k][0]}</option>`).join('')}</select></div>
        <div class="row2"><input class="search" id="aBase" inputmode="numeric" placeholder="현재 금액"><select class="search" id="aLink"><option value="">납입 자동 더하기 없음</option>${catsOf(['saving']).map(c => `<option value="${c.id}">${esc(c.name)} 납입 자동</option>`).join('')}</select></div>
        <button class="btn ghost block" id="aAdd">항목 추가</button>` : ''}
      </div>
    `;
    $('#eyeBtn', el).onclick = () => { UI.hideAssets = !UI.hideAssets; try { localStorage.setItem('moneta-hide-assets', UI.hideAssets ? '1' : ''); } catch (e) {} renderAssets(); };
    $('#aEdit', el).onclick = () => { UI.assetEdit = !UI.assetEdit; renderAssets(); };
    $$('[data-aval]', el).forEach(inp => inp.onchange = () => {
      const a = S.assets.find(x => x.id === inp.dataset.aval); const v = Number(inp.value.replace(/[^\d]/g, '')) || 0;
      if (a.kind === 'reserve') a.adjust = v - reserveAuto(a);
      else { a.base = a.kind === 'debt' ? -v : v; a.baseDate = todayStr(); }
      a.updatedAt = now(); persist(); renderAssets();
    });
    $$('[data-adel]', el).forEach(b => b.onclick = () => { const a = S.assets.find(x => x.id === b.dataset.adel); a.deleted = true; a.updatedAt = now(); persist(); renderAssets(); });
    const add = $('#aAdd', el);
    if (add) add.onclick = () => { const n = $('#aName').value.trim(); if (!n) { toast('항목 이름을 입력해 주세요'); return; } S.assets.push({ id: 'a_' + uid(), name: n, kind: $('#aKind').value, link: $('#aLink').value, base: Number($('#aBase').value.replace(/[^\d]/g, '')) || 0, baseDate: todayStr(), order: S.assets.length, updatedAt: now() }); persist(); renderAssets(); toast('추가했어요'); };
  }
  function pagerHtml(id, tabs, pages, key) {
    const idx = Math.min(UI[key] || 0, tabs.length - 1);
    return `<div class="pg-tabs" role="tablist" data-for="${id}">${tabs.map((n, i) => `<button role="tab" data-pg="${i}" class="${i === idx ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="pager" id="${id}">${pages.map(h => `<div class="page">${h}</div>`).join('')}</div>`;
  }
  function bindPagerG(el, id, key) {
    const pg = $('#' + id, el); if (!pg) return;
    const tabs = $$(`.pg-tabs[data-for="${id}"] [data-pg]`, el);
    const step = () => pg.clientWidth + 12;
    const fit = i => { const pgEl = pg.children[i]; if (pgEl) pg.style.height = pgEl.scrollHeight + 'px'; };
    const mark = i => { tabs.forEach(b => b.classList.toggle('on', +b.dataset.pg === i)); fit(i); };
    pg.scrollLeft = (UI[key] || 0) * step(); mark(UI[key] || 0);
    tabs.forEach(b => b.onclick = () => { UI[key] = +b.dataset.pg; mark(UI[key]); pg.scrollTo({ left: UI[key] * step(), behavior: 'instant' }); });
    let t; pg.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { const i = Math.round(pg.scrollLeft / step()); if (i !== UI[key]) { UI[key] = i; mark(i); } }, 60); }, { passive: true });
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => fit(UI[key] || 0)); Array.from(pg.children).forEach(c => ro.observe(c)); }
  }
  const HOME_TABS = ['생활비', '고정지출', '적립 통장', '저축·투자'];
  function pager(st, pace) {
    return pagerHtml('pager', HOME_TABS, [groupPage(st, 'living', pace), groupPage(st, 'fixed', pace), reservePage(st), groupPage(st, 'saving', pace)], 'page');
  }
  function bindPager(el) {
    bindPagerG(el, 'pager', 'page');
    const inp = $('[data-rdep]', el);
    if (inp) inp.onchange = () => { const v = Number(inp.value.replace(/[^\d]/g, '')) || 0; S.settings.reserveActual = Object.assign({}, S.settings.reserveActual, { [UI.ym]: v }); S.settings.updatedAt = now(); persist(); renderHome(); toast('이번 달 적립액을 ' + won(v) + '원으로 고쳤어요'); };
  }
  function groupPage(st, g, pace) {
    const cs = catsOf([g]);
    const b = cs.reduce((s, c) => s + (c.budget || 0), 0);
    const wf = g === 'living' ? walletFlow(st) : null;
    const sp = g === 'living' ? wf.spent : cs.reduce((s, c) => s + (st.byCat[c.id] || 0), 0);
    const head = { living: ['쓴 돈', '예산'], fixed: ['나간 돈', '예상'], saving: ['넣은 돈', '목표'] }[g];
    return `<div class="card grp">
      <div class="grp-h"><b><span class="dot" style="background:${GROUPS[g].color}"></span>${head[0]} / ${head[1]}</b><span class="num muted">${won(sp)} / ${won(b)}</span></div>
      ${cs.map(c => {
        const v = st.byCat[c.id] || 0;
        const s = g === 'saving' ? 'ok' : stateOf(v, c.budget, g === 'fixed' ? 1 : pace);
        const subs = subBreakdown(st, c.id);
        const done = (g === 'fixed' || g === 'saving') && c.budget && v >= c.budget * 0.9 ? ' <span class="chip ok" style="padding:0 6px">완료</span>' : '';
        return `<div class="brow"><span class="nm">${esc(c.name)}${done}</span><span class="am">${won(v)} <span class="muted">/ ${won(c.budget)}</span></span>
          <div class="meter ${s}"><i style="width:${Math.min(v / (c.budget || 1), 1) * 100}%;background:${s === 'ok' ? GROUPS[g].color : ''}"></i></div>
          ${subs && g === 'living' ? `<span class="sub">${subs}</span>` : ''}</div>`;
      }).join('')}
      ${wf && wf.extra ? `<div class="brow"><span class="nm">구독 등 머니통장 결제 <span class="muted small">(예산 밖)</span></span><span class="am">${won(wf.extra)}</span></div>` : ''}
      ${wf && wf.inc ? `<div class="brow"><span class="nm">기타 입금 <span class="muted small">(이자·환불 등)</span></span><span class="am" style="color:var(--g-income)">+${won(wf.inc)}</span></div>` : ''}
    </div>`;
  }
  function reservePage(st) {
    const cs = catsOf(['reserve']);
    const ras = liveAssets().filter(a => a.kind === 'reserve');
    const bal = ras.length ? ras.reduce((t, a) => t + assetValue(a), 0) : cs.reduce((t, c) => t + reserveBalance(c.id), 0);
    const add = reserveDeposit(UI.ym, cs.map(c => c.id)), used = cs.reduce((t, c) => t + (st.byCat[c.id] || 0), 0);
    return `<div class="card grp">
      <div class="res-h"><b>적립 통장 <span class="muted small">(운동+비정기)</span></b><span class="num" style="font-size:20px;font-weight:600;${bal < 0 ? 'color:var(--bad)' : ''}">${won(bal)}<span class="muted" style="font-size:13px"> 원</span></span></div>
      <div class="res-r"><span>이번 달 적립 <span class="muted small">(실제 금액으로 고치기)</span></span><span>${reservedThisMonth() ? `<input class="ainp num" inputmode="numeric" data-rdep value="${won(add)}" aria-label="이번 달 실제 적립액" style="color:var(--g-income)">` : `<span class="num">${reserveDay()}일 예정 (+${won(add)})</span>`}</span></div>
      <div class="res-r"><span>이번 달 사용</span><span class="num">${used ? '−' + won(used) : '0'}</span></div>
      ${cs.map(c => { const u = st.byCat[c.id] || 0, subs = subBreakdown(st, c.id); return `<div class="brow" style="margin-top:6px"><span class="nm">${esc(c.name)} <span class="muted small">월 ${man(c.budget)}</span></span><span class="am">${u ? '−' + won(u) : '0'}</span>${subs ? `<span class="sub">${subs}</span>` : ''}</div>`; }).join('')}
      <p class="small muted" style="margin:10px 0 0">적립액을 실제로 넣은 금액으로 고치면 잔액이 맞춰져요. 그냥 두면 예산 금액(운동+비정기)이 들어온 것으로 계산해요.</p>
    </div>`;
  }
  function subBreakdown(st, cid) {
    const m = {};
    st.txs.filter(t => t.cat === cid).forEach(t => { const k = t.sub || '기타'; m[k] = (m[k] || 0) + t.amount; });
    const e = Object.entries(m).sort((a, b) => b[1] - a[1]);
    if (e.length < 1) return '';
    return e.slice(0, 4).map(([k, v]) => esc(k) + ' ' + man(v)).join(' · ');
  }
  function reserveCard() {
    const cs = catsOf(['reserve']);
    return `<div class="card grp"><div class="grp-h"><b><span class="dot" style="background:var(--g-reserve)"></span>적립 통장 잔액</b><span class="muted small">${esc(S.settings.reserveStart)}부터</span></div>
      ${cs.map(c => { const b = reserveBalance(c.id); return `<div class="brow"><span class="nm">${esc(c.name)} <span class="muted small">월 ${man(c.budget)} 적립</span></span><span class="am" style="${b < 0 ? 'color:var(--bad)' : ''}">${won(b)}원</span></div>`; }).join('')}
    </div>`;
  }
  function topMerchants(st) {
    const m = {};
    st.txs.filter(t => { const c = cat(t.cat); return !c || GROUPS[c.group].spend; }).forEach(t => { m[t.merchant || '(메모 없음)'] = (m[t.merchant || '(메모 없음)'] || 0) + t.amount; });
    const e = Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 5);
    if (!e.length) return '';
    return `<div class="card grp"><div class="grp-h"><b>많이 쓴 곳</b></div>${e.map(([k, v]) => `<div class="brow"><span class="nm">${esc(k)}</span><span class="am">${won(v)}</span></div>`).join('')}</div>`;
  }

  // ---------- 렌더: 내역 ----------
  function renderList() {
    const el = $('#view-list');
    const fl = [['all', '전체'], ['spend', '지출만'], ['auto', '자동 반영'], ['pending', '확인 필요'], ['unc', '미분류'], ['living', '생활'], ['fixed', '고정'], ['reserve', '적립'], ['saving', '저축'], ['income', '수입'], ['transfer', '이체·제외']];
    if (!$('#listBody', el)) {
      el.innerHTML = `
        <div style="display:flex;gap:8px"><input class="search" id="q" type="search" placeholder="가맹점·메모·카테고리 검색" aria-label="검색" autocomplete="off" style="flex:1"><button class="btn ghost" data-go="import" style="white-space:nowrap">엑셀 가져오기</button></div>
        <div class="filters">${fl.map(([k, n]) => `<button class="fchip" data-f="${k}">${n}</button>`).join('')}</div>
        <div class="lctl">
          <label><span>묶어보기</span><select id="lGroup"><option value="date">날짜별</option><option value="cat">카테고리별</option><option value="sub">세부 항목별</option><option value="merchant">사용처별</option><option value="method">결제수단별</option></select></label>
          <label><span>정렬</span><select id="lSort"><option value="new">최신순</option><option value="big">금액 큰 순</option><option value="small">금액 작은 순</option></select></label>
        </div>
        <div id="listSum" class="small muted"></div>
        <div id="listBody" style="display:grid;gap:8px"></div>`;
      const q = $('#q', el);
      q.value = UI.q;
      let composing = false;
      q.addEventListener('compositionstart', () => { composing = true; });
      q.addEventListener('compositionend', () => { composing = false; UI.q = q.value; renderListBody(); });
      q.addEventListener('input', () => { UI.q = q.value; if (!composing) renderListBody(); });
      $$('.fchip', el).forEach(b => b.onclick = () => { UI.filter = b.dataset.f; renderList(); });
      $('#lGroup', el).onchange = e => { UI.lgroup = e.target.value; renderListBody(); };
      $('#lSort', el).onchange = e => { UI.lsort = e.target.value; renderListBody(); };
    }
    $('#lGroup', el).value = UI.lgroup || 'date'; $('#lSort', el).value = UI.lsort || 'new';
    $$('.fchip', el).forEach(b => b.classList.toggle('on', b.dataset.f === UI.filter));
    renderListBody();
  }
  const isSpend = t => { const c = cat(t.cat); return !c || GROUPS[c.group].spend; };
  function renderListBody() {
    const body = $('#listBody'); if (!body) return;
    const st = stats(UI.ym);
    let txs = st.txs.slice();
    const f = UI.filter;
    const nAuto = txs.filter(t => t.source === 'recurring' && !t.pending).length;
    if (f === 'all' || f === 'spend') txs = txs.filter(t => t.source !== 'recurring' || t.pending);
    if (f === 'auto') txs = txs.filter(t => t.source === 'recurring');
    if (f === 'unc') txs = txs.filter(t => !cat(t.cat));
    else if (f === 'pending') txs = txs.filter(t => t.pending);
    else if (f === 'spend') txs = txs.filter(isSpend);
    else if (f !== 'all' && f !== 'auto') txs = txs.filter(t => { const c = cat(t.cat); return c && (c.group === f); });
    if (UI.q) { const q = UI.q.toLowerCase(); txs = txs.filter(t => (t.merchant + ' ' + (t.memo || '') + ' ' + (cat(t.cat) ? cat(t.cat).name : '') + ' ' + (t.sub || '')).toLowerCase().includes(q)); }
    const sort = UI.lsort || 'new', grp = UI.lgroup || 'date';
    const cmp = sort === 'big' ? (a, b) => b.amount - a.amount : sort === 'small' ? (a, b) => a.amount - b.amount : (a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')) || b.createdAt - a.createdAt;
    txs.sort(cmp);
    const spendSum = txs.filter(isSpend).reduce((s, t) => s + t.amount, 0);
    $('#listSum').textContent = `${txs.length}건${spendSum ? ' · 지출 합계 ' + won(spendSum) + '원' : ''}${(f === 'all' || f === 'spend') && nAuto ? ' · 고정 자동 ' + nAuto + '건은 \'자동 반영\'에서' : ''}`;
    if (!txs.length) { body.innerHTML = `<div class="card empty"><p>${f === 'unc' ? '미분류 내역이 없어요.' : f === 'pending' ? '확인할 예정 기록이 없어요.' : UI.q ? '검색 결과가 없어요.' : '이 기간에 내역이 없어요.'}</p></div>`; return; }
    const wd = ['일', '월', '화', '수', '목', '금', '토'];
    if (grp === 'date' && sort === 'new') {
      const days = {}; txs.forEach(t => { (days[t.date] = days[t.date] || []).push(t); });
      body.innerHTML = Object.keys(days).map(d => {
        const sum = days[d].reduce((s, t) => s + (isSpend(t) ? t.amount : 0), 0);
        return `<div class="day"><div class="day-h"><span>${d.slice(5).replace('-', '.')} (${wd[new Date(d).getDay()]})</span><span class="num">${sum > 0 ? '-' + won(sum) : sum < 0 ? '+' + won(-sum) : ''}</span></div>${days[d].map(txRow).join('')}</div>`;
      }).join('');
    } else if (grp === 'date') {
      body.innerHTML = `<div class="day">${txs.map(txRow).join('')}</div>`;
    } else {
      const keyOf = { cat: t => cat(t.cat) ? cat(t.cat).name : '미분류', sub: t => (cat(t.cat) ? cat(t.cat).name : '미분류') + (t.sub ? ' · ' + t.sub : ''), merchant: t => t.merchant || '(사용처 없음)', method: t => method(t.method) ? method(t.method).name : '(결제수단 없음)' }[grp];
      const colorOf = t => { const c = cat(t.cat); return c ? GROUPS[c.group].color : 'var(--warn)'; };
      const groups = {}; txs.forEach(t => { const k = keyOf(t); (groups[k] = groups[k] || { k, items: [], sum: 0, color: colorOf(t) }); groups[k].items.push(t); groups[k].sum += t.amount; });
      const arr = Object.values(groups).sort((a, b) => sort === 'small' ? a.sum - b.sum : b.sum - a.sum);
      const max = Math.max(...arr.map(g => Math.abs(g.sum)), 1);
      body.innerHTML = arr.map(g => `<details class="grpbox">
        <summary><span class="gname"><span class="dot" style="background:${g.color}"></span>${esc(g.k)} <span class="muted small">${g.items.length}건</span></span><span class="num">${won(g.sum)}</span>
          <span class="gbar"><i style="width:${(Math.abs(g.sum) / max * 100).toFixed(1)}%;background:${g.color}"></i></span>${spendSum && g.items.every(isSpend) ? `<span class="gpct muted small">${Math.round(g.sum / spendSum * 100)}%</span>` : ''}</summary>
        <div class="day">${g.items.map(txRow).join('')}</div></details>`).join('');
    }
    $$('.tx', body).forEach(b => b.onclick = () => openEditor(S.tx.find(t => t.id === b.dataset.id)));
  }
  function txRow(t) {
    const c = cat(t.cat); const g = c ? c.group : null; const m = method(t.method);
    const color = g ? GROUPS[g].color : 'var(--warn)';
    const sign = g === 'income' ? '+' : g && !GROUPS[g].spend ? '' : '-';
    const cls = g === 'income' ? 'in' : g && !GROUPS[g].spend ? 'ex' : '';
    return `<button class="tx ${c ? '' : 'unc'}" data-id="${t.id}">
      <span class="ic" style="--c:${color}">${esc((c ? c.name : '?').slice(0, 2))}</span>
      <span class="mid"><span class="t1" style="display:block">${esc(t.merchant || (c ? c.name : '미분류'))}${t.sample ? '<span class="sample-tag">예시</span>' : ''}${t.bm && t.bm !== ymFor(t.date) ? `<span class="bm-tag">${Number(t.bm.slice(5))}월분</span>` : ''}${t.pending ? '<span class="sample-tag">예정</span>' : t.source === 'recurring' ? '<span class="sample-tag" style="color:var(--muted)">반복</span>' : ''}</span>
      <span class="t2" style="display:block">${c ? esc(c.name + (t.sub ? ' · ' + t.sub : '')) : '미분류 — 눌러서 분류'}${m ? ' · ' + esc(m.name) : ''}${t.time ? ' · ' + t.time : ''}</span></span>
      <span class="amt ${cls}">${sign}${won(Math.abs(t.amount))}${t.amount < 0 ? ' 취소' : ''}</span>
    </button>`;
  }

  // ---------- 입력 시트 ----------
  let ED = null;
  function typeOfCat(cid) { const c = cat(cid); if (!c) return 'expense'; return c.group === 'income' ? 'income' : c.group === 'saving' ? 'saving' : c.group === 'transfer' ? 'transfer' : 'expense'; }
  function openEditor(tx) {
    const isNew = !tx;
    ED = tx ? Object.assign({}, tx, { type: typeOfCat(tx.cat), amtStr: String(Math.abs(tx.amount)), neg: tx.amount < 0 })
            : { id: null, type: 'expense', amtStr: '', date: todayStr(), time: '', merchant: '', memo: '', cat: '', sub: '', method: lastMethod('') };
    ED.isNew = isNew;
    $('#sheet').innerHTML = ''; $('#sheet').hidden = false; $('#scrim').hidden = false;
    renderEditor();
    document.body.style.overflow = 'hidden';
  }
  function closeEditor() { $('#sheet').hidden = true; $('#scrim').hidden = true; document.body.style.overflow = ''; ED = null; }
  function lastMethod(cid) {
    const ts = liveTx().filter(t => t.method && t.source === 'manual' && (!cid || t.cat === cid)).sort((a, b) => b.updatedAt - a.updatedAt);
    return ts.length ? ts[0].method : (cid ? lastMethod('') : 'm_money');
  }
  function templates() {
    const since = ymd(new Date(Date.now() - 90 * 864e5));
    const m = {};
    liveTx().filter(t => t.date >= since && t.merchant && cat(t.cat) && !t.sample && TYPE_GROUPS.expense.includes(cat(t.cat).group) && t.amount > 0).forEach(t => {
      const k = t.merchant + '|' + t.cat + '|' + (t.sub || '') + '|' + (t.method || '');
      m[k] = m[k] || { n: 0, t }; m[k].n++;
    });
    return Object.values(m).sort((a, b) => b.n - a.n).slice(0, 8).map(x => x.t);
  }
  // 반영 기간: 날짜 기준(기본) / 이전 기간 / 다음 기간 — 실제 쓴 날짜는 그대로 두고 예산에 잡히는 달만 바꿈
  function bmOptions() {
    const nat = ymFor(ED.date || todayStr()), cur = ED.bm || nat;
    return [[shiftYm(nat, -1), '이전'], [nat, '기본'], [shiftYm(nat, 1), '다음']].map(([ym, tag]) => `<option value="${ym}" ${ym === cur ? 'selected' : ''}>${Number(ym.slice(5))}월분 · ${tag}</option>`).join('');
  }
  function renderEditor() {
    const sh = $('#sheet');
    const prevBody = $('.sheet-b', sh); const keepScroll = prevBody ? prevBody.scrollTop : 0;
    const groups = TYPE_GROUPS[ED.type];
    const cs = catsOf(groups);
    const c = cat(ED.cat);
    const tm = ED.isNew && ED.type === 'expense' ? templates() : [];
    sh.innerHTML = `<div class="in">
      <div class="sheet-h"><h3>${ED.isNew ? '새 기록' : '기록 수정'}</h3><button class="x" id="edClose" aria-label="닫기">×</button></div>
      <div class="sheet-b">
        <div class="seg" role="tablist">${[['expense', '지출'], ['income', '수입'], ['saving', '저축'], ['transfer', '이체']].map(([k, n]) => `<button data-type="${k}" class="${ED.type === k ? 'on' : ''}">${n}</button>`).join('')}</div>
        ${tm.length ? `<div><span class="lab">자주 쓰는 기록</span><div class="tmpl">${tm.map((t, i) => `<button data-tm="${i}">${esc(t.merchant)}<small>${esc(cat(t.cat).name + (t.sub ? '·' + t.sub : ''))} · ${esc(method(t.method) ? method(t.method).name : '')}</small></button>`).join('')}</div></div>` : ''}
        ${ED.pending ? '<div class="banner">반복 기록의 예정 금액이에요. 실제 금액으로 고쳐서 저장하면 확정돼요.</div>' : ''}
        <div class="amount" aria-live="polite"><b id="amtShow">${ED.neg ? '-' : ''}${won(Number(ED.amtStr) || 0)}</b><span>원</span></div>
        <div class="quick">${[[1000, '+1천'], [5000, '+5천'], [10000, '+1만'], [50000, '+5만'], [100000, '+10만']].map(([v, n]) => `<button data-add="${v}">${n}</button>`).join('')}<button data-neg="1">${ED.neg ? '취소(−) 해제' : '취소/환불(−)'}</button></div>
        <div class="keypad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', '⌫'].map(k => `<button data-k="${k}" aria-label="${k === '⌫' ? '지우기' : k}">${k}</button>`).join('')}</div>
        <div><span class="lab">카테고리</span><div class="catgrid">${cs.map(x => `<button data-cat="${x.id}" class="${ED.cat === x.id ? 'on' : ''}"><span class="dot" style="background:${GROUPS[x.group].color}"></span><span>${esc(x.name)}</span></button>`).join('')}</div></div>
        ${c && c.subs && c.subs.length ? `<div><span class="lab">세부</span><div class="chips">${c.subs.map(s => `<button data-sub="${esc(s)}" class="${ED.sub === s ? 'on' : ''}">${esc(s)}</button>`).join('')}</div></div>` : ''}
        <div class="row2"><label class="field"><span class="lab">결제수단</span><select id="edMethod">${S.methods.filter(m => !m.deleted).sort((a, b) => a.order - b.order).map(m => `<option value="${m.id}" ${ED.method === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
          <label class="field"><span class="lab">예산 반영 월</span><select id="edBm">${bmOptions()}</select></label></div>
        <div class="row2"><label class="field"><span class="lab">날짜</span><input type="date" id="edDate" value="${ED.date}"></label>
          <label class="field"><span class="lab">사용처</span><input id="edMerchant" value="${esc(ED.merchant)}" placeholder="예: 스타벅스" autocomplete="off"></label></div>
        <label class="field"><span class="lab">메모</span><input id="edMemo" value="${esc(ED.memo || '')}" placeholder="선택"></label>
        ${!ED.isNew && ED.merchant ? `<label class="small" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="edRule"> "${esc(ED.merchant)}"은 다음부터 이 카테고리로 자동 분류</label>` : ''}
      </div>
      <div class="sheet-f">${ED.isNew ? '' : '<button class="btn danger" id="edDel" style="flex:0 0 auto">삭제</button>'}${ED.pending ? '<button class="btn ghost" id="edConfirm">이 금액으로 확정</button>' : ''}<button class="btn" id="edSave">저장</button></div>
    </div>`;
    $('.sheet-b', sh).scrollTop = keepScroll;
    const syncFields = () => { ED.date = $('#edDate').value; ED.merchant = $('#edMerchant').value; ED.memo = $('#edMemo').value; ED.method = $('#edMethod').value; const bm = $('#edBm'); if (bm) ED.bm = bm.value; };
    $('#edDate').onchange = () => { syncFields(); ED.bm = ''; renderEditor(); };
    $('#edClose').onclick = closeEditor;
    $$('[data-type]', sh).forEach(b => b.onclick = () => { syncFields(); ED.type = b.dataset.type; if (typeOfCat(ED.cat) !== ED.type) { ED.cat = ''; ED.sub = ''; } renderEditor(); });
    $$('[data-tm]', sh).forEach(b => b.onclick = () => { const t = tm[+b.dataset.tm]; syncFields(); Object.assign(ED, { merchant: t.merchant, cat: t.cat, sub: t.sub || '', method: t.method }); renderEditor(); });
    $$('[data-k]', sh).forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === '⌫') ED.amtStr = ED.amtStr.slice(0, -1); else if (ED.amtStr.length < 10) ED.amtStr = (ED.amtStr + k).replace(/^0+/, ''); $('#amtShow').textContent = (ED.neg ? '-' : '') + won(Number(ED.amtStr) || 0); });
    $$('[data-add]', sh).forEach(b => b.onclick = () => { ED.amtStr = String((Number(ED.amtStr) || 0) + Number(b.dataset.add)); $('#amtShow').textContent = (ED.neg ? '-' : '') + won(Number(ED.amtStr)); });
    $$('[data-neg]', sh).forEach(b => b.onclick = () => { syncFields(); ED.neg = !ED.neg; renderEditor(); });
    $$('[data-cat]', sh).forEach(b => b.onclick = () => { syncFields(); ED.cat = b.dataset.cat; const cc = cat(ED.cat); if (!cc.subs.includes(ED.sub)) ED.sub = ''; if (ED.isNew) ED.method = lastMethod(ED.cat); renderEditor(); });
    $$('[data-sub]', sh).forEach(b => b.onclick = () => { syncFields(); ED.sub = ED.sub === b.dataset.sub ? '' : b.dataset.sub; renderEditor(); });
    $('#edSave').onclick = () => {
      syncFields();
      const amt = Number(ED.amtStr) || 0;
      if (!amt) { toast('금액을 입력해 주세요'); return; }
      if (!ED.cat) { toast('카테고리를 골라 주세요'); return; }
      const t = now();
      const rec = { date: ED.date || todayStr(), time: ED.time || '', merchant: ED.merchant.trim(), memo: (ED.memo || '').trim(), amount: ED.neg ? -amt : amt, cat: ED.cat, sub: ED.sub, method: ED.method, pending: false, updatedAt: t };
      rec.bm = ED.bm && ED.bm !== ymFor(rec.date) ? ED.bm : '';
      if (ED.isNew) S.tx.push(Object.assign({ id: uid(), createdAt: t, source: 'manual' }, rec));
      else Object.assign(S.tx.find(x => x.id === ED.id), rec);
      const rc = $('#edRule');
      if (rc && rc.checked && rec.merchant) { addRule(rec.merchant, rec.cat, rec.sub); applyRuleToUncategorized(rec.merchant, rec.cat, rec.sub); }
      const wasNew = ED.isNew;
      persist(); closeEditor(); render(); toast(wasNew ? '저장했어요' : '수정했어요');
    };
    const cf = $('#edConfirm'); if (cf) cf.onclick = () => $('#edSave').click();
    const del = $('#edDel');
    if (del) { let armed = false; del.onclick = () => { if (!armed) { armed = true; del.textContent = '한 번 더 눌러 삭제'; return; } const x = S.tx.find(t => t.id === ED.id); x.deleted = true; x.updatedAt = now(); persist(); closeEditor(); render(); toast('삭제했어요'); }; }
  }
  function addRule(kw, c, sub) { S.rules = S.rules.filter(r => r.kw !== kw || r.deleted); S.rules.unshift({ id: uid(), kw, cat: c, sub: sub || '', updatedAt: now() }); }
  function applyRuleToUncategorized(kw, c, sub) {
    let n = 0; liveTx().forEach(t => { if (!cat(t.cat) && (t.merchant || '').includes(kw)) { t.cat = c; t.sub = sub || ''; t.updatedAt = now(); n++; } });
    if (n) toast('미분류 ' + n + '건도 같이 분류했어요');
  }

  // ---------- 렌더: 가져오기 ----------
  function renderImport() {
    const el = $('#view-import');
    const ir = UI.importRows;
    if (!ir) {
      el.innerHTML = `
        <div class="drop" id="drop">
          <b>카드·통장 엑셀 파일 올리기</b>
          <span class="muted small">신한카드 이용내역, 기업·하나 등 은행 거래내역 (.xlsx, .csv)</span>
          <label class="btn" for="file">파일 선택</label>
          <input type="file" id="file" accept=".xlsx,.csv" hidden>
        </div>
        <div class="card small muted">
          <b style="color:var(--fg)">가져오기 규칙</b><br>
          · 이미 가져온 내역은 자동으로 건너뛰어요 (같은 파일을 다시 올려도 중복 없음).<br>
          · 통장의 카드대금 이체는 카드 내역과 겹치지 않게 "이체·제외"로 분류돼요.<br>
          · 본인 계좌 간 이체를 구분하려면 설정에서 <b>내 이름</b>을 입력하세요${S.settings.myName ? ` (현재: ${esc(S.settings.myName)})` : ' (지금은 비어 있어요)'}.
        </div>`;
      const inp = $('#file', el), drop = $('#drop', el);
      inp.onchange = () => inp.files[0] && handleFile(inp.files[0]);
      drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); };
      drop.ondragleave = () => drop.classList.remove('over');
      drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) handleFile(f); };
      return;
    }
    const keys = new Set(S.tx.filter(t => t.importKey).map(t => t.importKey));
    ir.rows.forEach(r => { r.dup = keys.has(r.key); });
    const fresh = ir.rows.filter(r => !r.dup);
    const usedM = new Set(); fresh.forEach(r => { const m = findRecurringMatch(r, usedM); r.match = m ? m.id : null; if (m) usedM.add(m.id); });
    const nMatch = fresh.filter(r => r.match).length;
    const unc = fresh.filter(r => !r.cat).length;
    const range = ir.rows.length ? ir.rows.map(r => r.date).sort() : [];
    el.innerHTML = `
      <div class="card" style="display:grid;gap:8px">
        <b>${esc(ir.file)} · ${ir.label}</b>
        <span class="small muted">${range.length ? range[0] + ' ~ ' + range[range.length - 1] : ''} · 전체 ${ir.rows.length}건 · <b style="color:var(--fg)">새 내역 ${fresh.length}건</b> · 중복 ${ir.rows.length - fresh.length}건 · 미분류 ${unc}건${nMatch ? ` · <b style="color:var(--fg)">반복 기록과 맞춤 ${nMatch}건</b> (실제 금액으로 확정)` : ''}</span>
        <label class="field"><span class="lab">이 파일의 결제수단</span><select id="impMethod">${S.methods.filter(m => !m.deleted).map(m => `<option value="${m.id}" ${m.id === ir.method ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
        <div class="btns"><button class="btn" id="impGo" ${fresh.length ? '' : 'disabled'}>새 내역 ${fresh.length}건 가져오기</button><button class="btn ghost" id="impCancel">취소</button></div>
      </div>
      <div class="tbl"><table><thead><tr><th>날짜</th><th>사용처</th><th>분류</th><th class="n">금액</th></tr></thead><tbody>
      ${ir.rows.slice(0, 300).map(r => { const c = cat(r.cat); return `<tr class="${r.dup ? 'dup' : ''}"><td>${r.date.slice(5)}</td><td>${esc(r.merchant)}</td><td style="color:${c ? 'inherit' : 'var(--warn)'}">${c ? esc(c.name + (r.sub ? '·' + r.sub : '')) : '미분류'}</td><td class="n">${r.dir === 'in' ? '+' : ''}${won(r.amount)}</td></tr>`; }).join('')}
      </tbody></table></div>`;
    $('#impMethod', el).onchange = e => { ir.method = e.target.value; };
    $('#impCancel', el).onclick = () => { UI.importRows = null; renderImport(); };
    $('#impGo', el).onclick = () => {
      const t = now();
      fresh.forEach(r => {
        const m = r.match && S.tx.find(x => x.id === r.match);
        if (m) Object.assign(m, { importKey: r.key, date: r.date, time: r.time, amount: r.amount, memo: r.merchant !== m.merchant ? r.merchant : m.memo, pending: false, updatedAt: t });
        else S.tx.push({ id: uid(), createdAt: t, updatedAt: t, source: ir.kind, importKey: r.key, date: r.date, time: r.time, merchant: r.merchant, memo: r.memo || '', amount: r.amount, cat: r.cat, sub: r.sub, method: ir.method });
      });
      persist(); UI.importRows = null;
      const months = fresh.map(r => r.date).sort();
      toast((fresh.length - nMatch) + '건 가져왔어요' + (nMatch ? ' · 반복 기록 ' + nMatch + '건 확정' : '') + (unc ? ' · 미분류 ' + unc + '건' : ''));
      if (months.length) UI.ym = ymFor(months[months.length - 1]);
      generateRecurring(); go(unc ? 'list' : 'home', unc ? 'unc' : null);
    };
  }
  function ymFor(date) { const sd = parseInt(S.settings.startDay, 10) || 1; const d = new Date(date); if (d.getDate() < sd) d.setMonth(d.getMonth() - 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  async function handleFile(f) {
    try {
      const rows = await XlsxLite.read(f);
      const r = parseImport(rows);
      UI.importRows = { file: f.name, label: r.label, kind: r.kind, rows: r.rows, method: /신한/.test(f.name) || r.kind === 'card' ? r.defaultMethod : guessBankMethod(f.name, r.defaultMethod) };
      renderImport();
    } catch (e) { console.error(e); toast(e.message || '파일을 읽지 못했어요'); }
  }
  function guessBankMethod(name, d) { if (/하나/.test(name)) return 'm_hana'; if (/우리|네이버/.test(name)) return 'm_moneyacct'; return d; }

  // ---------- 렌더: 설정 ----------
  function renderSettings() {
    const el = $('#view-settings');
    const groups = ['living', 'fixed', 'reserve', 'saving'];
    const total = S.cats.filter(c => !c.deleted && groups.includes(c.group)).reduce((s, c) => s + (Number(c.budget) || 0), 0);
    el.innerHTML = pagerHtml('spager', ['기본', '예산', '반복', '분류', '결제·백업'], [`      ${payCard()}
      <h2>동기화</h2>
      <div class="card set">
        <div class="small muted">${fbConf() ? (Sync.user ? `<b style="color:var(--fg)">${esc(Sync.user.email)}</b>로 로그인됨 · 입력하면 다른 기기에 바로 반영돼요` : '구글로 한 번 로그인하면 계속 유지되고, 기기끼리 실시간으로 맞춰져요.') : 'config.js에 Firebase 설정을 넣으면 동기화가 켜져요. (README 참고)'}</div>
        ${fbConf() ? `<div class="btns">${Sync.user ? '<button class="btn" id="syncNow">지금 동기화</button><button class="btn ghost" id="syncOff">로그아웃</button>' : '<button class="btn" id="syncNow">구글로 로그인</button>'}</div>` : ''}
        <div class="small muted" id="syncInfo">${L.lastSync ? '마지막 동기화: ' + new Date(L.lastSync).toLocaleString('ko-KR') : '아직 동기화한 적 없음'}${Sync.cloud ? ' · 클라우드 내역 ' + (Sync.cloud.tx || 0) + '건 / 이 기기 ' + liveTx().length + '건' : ''}${Sync.lastError ? ' · 오류: ' + esc(Sync.lastError) : ''}</div>
      </div>


      <h2>기본 설정</h2>
      <div class="card set">
        <div class="set-row"><span>예산 시작일 <span class="muted small">(매월)</span></span><input inputmode="numeric" id="startDay" value="${S.settings.startDay}"></div>
        <div class="set-row"><span>내 이름 <span class="muted small">(본인 이체 구분)</span></span><input id="myName" value="${esc(S.settings.myName)}" style="font-family:var(--sans)"></div>
        <div class="set-row"><span>생활비 이월 <span class="muted small">(남은 돈·초과분을 다음 달로)</span></span><select id="carryOn" class="search" style="width:auto;padding:5px 8px"><option value="on" ${S.settings.carry !== false ? 'selected' : ''}>켜기</option><option value="off" ${S.settings.carry === false ? 'selected' : ''}>끄기</option></select></div>
        <div class="set-row"><span>화면 테마 <span class="muted small">(이 기기만)</span></span><select id="skinSel" class="search" style="width:auto;padding:5px 8px">${[['auto', '자동 (페이퍼·나이트)'], ['paper', '페이퍼'], ['night', '나이트'], ['mint', '민트']].map(([k, n]) => `<option value="${k}" ${(() => { try { return (localStorage.getItem('moneta-skin') || 'auto') === k; } catch (e) { return k === 'auto'; } })() ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <details style="margin-top:6px"><summary class="small muted" style="cursor:pointer">고급 설정</summary>
        <div class="set-row"><span>적립 시작 월</span><input id="resStart" value="${esc(S.settings.reserveStart)}" placeholder="2026-11"></div>
        <div class="set-row"><span>이월 시작 월</span><input id="carryStart" value="${esc(S.settings.carryStart || S.settings.reserveStart || '')}" placeholder="2026-11"></div>
        <div class="set-row"><span>매월 적립일</span><input inputmode="numeric" id="resDay" value="${reserveDay()}"></div>
        </details>
      </div>

`, `      <h2>월 예산 <span class="num" style="float:right">${won(total)}원</span></h2>
      ${groups.map(g => `<div class="card set"><b class="small" style="display:flex;gap:6px;align-items:center"><span class="dot" style="background:${GROUPS[g].color}"></span>${GROUPS[g].name}</b>
        ${catsOf([g]).map(c => `<div class="set-row"><span>${esc(c.name)}</span><input inputmode="numeric" data-budget="${c.id}" value="${won(c.budget)}" aria-label="${esc(c.name)} 예산"></div>`).join('')}</div>`).join('')}

`, `      <h2>반복 기록 <span class="muted small" style="font-weight:400">매월 그 날짜가 되면 자동 기록</span></h2>
      <div class="card set">
        <div class="small muted">정한 날짜에 정한 금액으로 자동 반영돼요. 금액이 다른 달만 내역에서 눌러 고치세요. (급여·구내식당·노조비는 설정 > 기본의 '급여 공제'에서 고쳐요)</div>
        ${(S.recurring || []).filter(r => !r.deleted).sort((a, b) => a.day - b.day).map(r => `<div class="set-row" style="flex-wrap:wrap">
          <span style="flex:1 1 100px;min-width:0"><b style="font-weight:500">${esc(r.name)}</b><br><span class="small muted">매월 <input inputmode="numeric" data-rday="${r.id}" value="${r.day}" class="dayin" aria-label="${esc(r.name)} 날짜">일</span></span>
          <select data-rmode="${r.id}" class="search" style="width:auto;padding:5px 4px"><option value="fixed" ${r.mode === 'fixed' ? 'selected' : ''}>자동</option><option value="estimate" ${r.mode === 'estimate' ? 'selected' : ''}>예정</option><option value="off" ${!r.active ? 'selected' : ''}>중지</option></select>
          <input inputmode="numeric" data-ramt="${r.id}" value="${won(r.amount)}" aria-label="${esc(r.name)} 금액" style="width:96px">
          <button data-rcdel="${r.id}" style="background:none;border:0;color:var(--bad);font-size:13px;padding:0 2px">삭제</button></div>`).join('')}
        <details><summary class="small muted" style="cursor:pointer;padding:4px 0">+ 반복 기록 추가</summary>
        <div class="row2"><input class="search" id="rcName" placeholder="이름 (예: 넷플릭스)"><select class="search" id="rcCat">${S.cats.filter(c => !c.deleted).sort((a, b) => a.order - b.order).map(c => `<option value="${c.id}">${GROUPS[c.group].name} · ${esc(c.name)}</option>`).join('')}</select></div>
        <div class="row2"><input class="search" id="rcAmt" inputmode="numeric" placeholder="금액"><input class="search" id="rcDay" inputmode="numeric" placeholder="매월 며칠 (1~31)"></div>
        <div class="row2"><select class="search" id="rcMode"><option value="fixed">확정 (금액 고정)</option><option value="estimate">예정 (매달 확인)</option></select><select class="search" id="rcMethod">${S.methods.filter(m => !m.deleted).map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></div>
        <button class="btn ghost block" id="rcAdd">반복 기록 추가</button></details>
      </div>

`, `      <h2>자동 분류 규칙 <span class="muted small" style="font-weight:400">기본 규칙보다 먼저 적용</span></h2>
      <div class="card set">
        <div class="row2"><input class="search" id="rKw" placeholder="가맹점에 포함된 글자"><select class="search" id="rCat">${S.cats.filter(c => !c.deleted).sort((a, b) => a.order - b.order).map(c => `<option value="${c.id}">${GROUPS[c.group].name} · ${esc(c.name)}</option>`).join('')}</select></div>
        <button class="btn ghost" id="rAdd">규칙 추가</button>
        ${S.rules.filter(r => !r.deleted).map(r => `<div class="rule"><span>"${esc(r.kw)}" → ${esc(cat(r.cat) ? cat(r.cat).name : '?')}${r.sub ? ' · ' + esc(r.sub) : ''}</span><button data-rdel="${r.id}">삭제</button></div>`).join('') || '<span class="small muted">아직 내가 만든 규칙이 없어요. 내역을 수정할 때 체크해서 추가할 수도 있어요.</span>'}
      </div>

`, `      <h2>결제수단</h2>
      <div class="card set">
        ${S.methods.filter(m => !m.deleted).sort((a, b) => a.order - b.order).map(m => `<div class="set-row"><input class="wide" data-mname="${m.id}" value="${esc(m.name)}" aria-label="결제수단 이름"><select data-mkind="${m.id}" class="search" style="width:auto;padding:5px 4px">${[['check', '체크'], ['credit', '신용'], ['transfer', '이체'], ['cash', '현금']].map(([k, n]) => `<option value="${k}" ${m.kind === k ? 'selected' : ''}>${n}</option>`).join('')}</select><button data-mdel="${m.id}" style="background:none;border:0;color:var(--bad);font-size:13px;padding:0 2px">삭제</button></div>`).join('')}
        <div class="row2"><input class="search" id="mNew" placeholder="새 결제수단 이름"><select class="search" id="mKind"><option value="check">체크</option><option value="credit">신용</option><option value="transfer">이체</option><option value="cash">현금</option></select></div>
        <button class="btn ghost" id="mAdd">결제수단 추가</button>
      </div>

      <h2>백업</h2>
      <div class="card set">
        <div class="btns"><button class="btn ghost" id="exp">JSON으로 내보내기</button><label class="btn ghost" for="impJson">JSON 불러오기</label><input type="file" id="impJson" accept=".json" hidden></div>
        <button class="btn danger" id="wipe">이 기기의 데이터 모두 지우기</button>
      </div>
      <p class="small muted" id="persistInfo" style="text-align:center"></p>
      <p class="small muted" style="text-align:center">Moneta v39 · 이 기기 ID ${esc(L.deviceId.slice(-6))}</p>
`], 'spage');
    try { if (navigator.storage && navigator.storage.persisted) navigator.storage.persisted().then(ok => { const pi = $('#persistInfo'); if (pi) pi.textContent = ok ? '이 기기 저장소: 보존 모드 (브라우저가 임의로 지우지 않음)' : '이 기기 저장소: 일반 모드 — 저장 공간이 부족하면 브라우저가 지울 수 있어요. 동기화를 꼭 켜두세요.'; }); } catch (e) {}
    bindPagerG(el, 'spager', 'spage'); bindPay(el);
    const numIn = (inp, fn) => { inp.onchange = () => { const v = Number(inp.value.replace(/[^\d-]/g, '')) || 0; fn(v); inp.value = won(v); persist(); }; };
    $$('[data-budget]', el).forEach(inp => numIn(inp, v => { const c = cat(inp.dataset.budget); c.budget = v; c.updatedAt = now(); renderSettings(); }));
    $$('[data-rmode]', el).forEach(sel => sel.onchange = () => { const r = S.recurring.find(x => x.id === sel.dataset.rmode); if (sel.value === 'off') r.active = false; else { r.active = true; r.mode = sel.value; } r.updatedAt = now(); persist(); generateRecurring(); });
    $$('[data-rday]', el).forEach(inp => inp.onchange = () => { const r = S.recurring.find(x => x.id === inp.dataset.rday); const d = Math.min(Math.max(parseInt(inp.value, 10) || r.day, 1), 31); inp.value = d; if (d !== r.day) { r.day = d; r.updatedAt = now(); persist(); generateRecurring(); toast('매월 ' + d + '일로 바꿨어요 (다음 기록부터 적용)'); } });
    $$('[data-ramt]', el).forEach(inp => numIn(inp, v => { const r = S.recurring.find(x => x.id === inp.dataset.ramt); r.amount = v; r.updatedAt = now(); }));
    $$('[data-rcdel]', el).forEach(b => b.onclick = () => { const r = S.recurring.find(x => x.id === b.dataset.rcdel); r.deleted = true; r.updatedAt = now(); persist(); renderSettings(); toast('반복 기록을 삭제했어요 (이미 기록된 내역은 남아요)'); });
    $('#rcAdd', el).onclick = () => {
      const name = $('#rcName').value.trim(), amount = Number($('#rcAmt').value.replace(/[^\d]/g, '')) || 0, day = Math.min(Math.max(parseInt($('#rcDay').value, 10) || 0, 0), 31);
      if (!name || !amount || !day) { toast('이름·금액·날짜를 입력해 주세요'); return; }
      S.recurring.push({ id: 'rc_' + uid(), name, cat: $('#rcCat').value, sub: '', amount, day, method: $('#rcMethod').value, mode: $('#rcMode').value, active: true, startYm: todayStr().slice(0, 7), updatedAt: now() });
      persist(); generateRecurring(); renderSettings(); toast('추가했어요');
    };
    $('#startDay', el).onchange = e => { S.settings.startDay = Math.min(Math.max(parseInt(e.target.value, 10) || 1, 1), 28); e.target.value = S.settings.startDay; S.settings.updatedAt = now(); UI.ym = curYm(); persist(); updateMonth(); };
    $('#skinSel', el).onchange = e => { try { localStorage.setItem('moneta-skin', e.target.value); } catch (err) {} if (window.applySkin) window.applySkin(); };
    $('#myName', el).onchange = e => { S.settings.myName = e.target.value.trim(); S.settings.updatedAt = now(); persist(); };
    $('#carryOn', el).onchange = e => { S.settings.carry = e.target.value === 'on'; S.settings.updatedAt = now(); persist(); };
    $('#carryStart', el).onchange = e => { if (/^\d{4}-\d{2}$/.test(e.target.value)) { S.settings.carryStart = e.target.value; S.settings.updatedAt = now(); persist(); } else toast('2026-11 형식으로 입력해 주세요'); };
    $('#resDay', el).onchange = e => { S.settings.reserveDay = Math.min(Math.max(parseInt(e.target.value, 10) || 21, 1), 31); e.target.value = S.settings.reserveDay; S.settings.updatedAt = now(); persist(); };
    $('#resStart', el).onchange = e => { if (/^\d{4}-\d{2}$/.test(e.target.value)) { S.settings.reserveStart = e.target.value; S.settings.updatedAt = now(); persist(); } else toast('2026-11 형식으로 입력해 주세요'); };
    const sn = $('#syncNow', el); if (sn) sn.onclick = () => Sync.run(true);
    const so = $('#syncOff', el); if (so) so.onclick = () => { Sync.signOut(); renderSettings(); };
    $('#rAdd', el).onclick = () => { const kw = $('#rKw').value.trim(); if (!kw) return; addRule(kw, $('#rCat').value, ''); applyRuleToUncategorized(kw, $('#rCat').value, ''); persist(); renderSettings(); };
    $$('[data-rdel]', el).forEach(b => b.onclick = () => { const r = S.rules.find(x => x.id === b.dataset.rdel); r.deleted = true; r.updatedAt = now(); persist(); renderSettings(); });
    $$('[data-mname]', el).forEach(inp => inp.onchange = () => { const m = method(inp.dataset.mname); m.name = inp.value.trim() || m.name; m.updatedAt = now(); persist(); });
    $$('[data-mkind]', el).forEach(sel => sel.onchange = () => { const m = method(sel.dataset.mkind); m.kind = sel.value; m.updatedAt = now(); persist(); });
    $$('[data-mdel]', el).forEach(b => b.onclick = () => { const m = method(b.dataset.mdel); m.deleted = true; m.updatedAt = now(); persist(); renderSettings(); toast('결제수단을 삭제했어요 (이미 기록된 내역은 그대로 남아요)'); });
    $('#mAdd', el).onclick = () => { const n = $('#mNew').value.trim(); if (!n) return; S.methods.push({ id: 'm_' + uid(), name: n, kind: $('#mKind').value, order: S.methods.length, updatedAt: now() }); persist(); renderSettings(); };
    $('#exp', el).onclick = () => {
      const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'moneta-backup-' + todayStr() + '.json'; document.body.appendChild(a); a.click(); a.remove(); L.lastBackup = Date.now(); saveLocal(); updateNag();
    };
    $('#impJson', el).onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try { const data = JSON.parse(await f.text()); if (!data.tx || !data.cats) throw new Error(); S = merge(S, data); persist(); render(); toast('백업을 합쳤어요'); }
      catch (err) { toast('Moneta 백업 파일이 아니에요'); }
    };
    let wipeArmed = false;
    $('#wipe', el).onclick = async () => {
      if (!wipeArmed) { wipeArmed = true; $('#wipe').textContent = '정말 지우려면 한 번 더 누르세요'; return; }
      S = freshState(); await kvSet('state', S); render(); toast('이 기기의 데이터를 지웠어요');
    };
  }

  // ---------- 병합 (동기화·백업 공용) ----------
  function mergeList(a = [], b = []) {
    const m = new Map();
    for (const x of a) m.set(x.id, x);
    for (const x of b) { const y = m.get(x.id); if (!y || (x.updatedAt || 0) > (y.updatedAt || 0)) m.set(x.id, x); }
    return Array.from(m.values());
  }
  function normalizeDefaults(x) {
    if (!x) return x;
    const dc = {}; DEFAULT_CATS.forEach(([id, name, group, budget]) => { dc[id] = { name, group, budget }; });
    const old = { sv_pension: 500000, sv_isa: 584000 };   // 예전 기본값도 '안 고친 값'으로 취급
    (x.cats || []).forEach(c => { const d = dc[c.id]; if (d && c.name === d.name && (c.budget === d.budget || c.budget === old[c.id])) c.updatedAt = 0; });
    const dm = {}; DEFAULT_METHODS.forEach(([id, name]) => { dm[id] = name; });
    (x.methods || []).forEach(m => { if (dm[m.id] === m.name) m.updatedAt = 0; });
    const st = x.settings;
    if (st && !st.myName && (st.startDay || 1) == 1 && st.carry === undefined && !st.carryStart && !st.reserveDay && !(st.reserveOpening && (st.reserveOpening.rs_gym || st.reserveOpening.rs_irr))) st.updatedAt = 0;
    return x;
  }
  // 1회 이전: 예전 기본값(연금 50만 / ISA 58.4만)으로 남아 있는 값을 확정한 계획(25만 / 83.4만)으로 바꿈.
  // 진짜 수정으로 기록(updatedAt=지금)해서 다른 기기에도 전파되고, 한 번 바꾼 뒤에는 다시 건드리지 않음.
  function migrateSavingSplit(x) {
    const t = now(), map = { sv_pension: [500000, 250000], sv_isa: [584000, 834000] }; let n = 0;
    (x.cats || []).forEach(c => { const m = map[c.id]; if (m && !c.mig12 && Number(c.budget) === m[0]) { c.budget = m[1]; c.mig12 = 1; c.updatedAt = Math.max(t, (c.updatedAt || 0) + 1); n++; } });
    (x.recurring || []).forEach(r => { const m = map[r.cat]; if (m && !r.mig12 && Number(r.amount) === m[0]) { r.amount = m[1]; r.mig12 = 1; r.updatedAt = Math.max(t, (r.updatedAt || 0) + 1); n++; } });
    return n;
  }
  // 1회 이전: 식비 세부 '카페·디저트' → 카페/디저트, '장보기·편의점' → 장보기/편의점
  function migrateFoodSubs(x) {
    const food = (x.cats || []).find(c => c.id === 'lv_food'); if (!food || food.migFood) return 0;
    const t = now(); let n = 0;
    food.subs = ['배달', '외식', '카페', '디저트', '장보기', '편의점']; food.migFood = 1; food.updatedAt = Math.max(t, (food.updatedAt || 0) + 1); n++;
    const conv = /GS25|이마트24|씨유|CU|세븐일레븐|미니스톱|편의점/i, dess = /베이커리|쁘띠정동|디저트|케이크|도넛|성심당|로쏘|빵/;
    (x.tx || []).forEach(tx => {
      if (tx.cat !== 'lv_food') return;
      if (tx.sub === '카페·디저트') { tx.sub = dess.test(tx.merchant || '') ? '디저트' : '카페'; tx.updatedAt = Math.max(t, (tx.updatedAt || 0) + 1); n++; }
      else if (tx.sub === '장보기·편의점') { tx.sub = conv.test(tx.merchant || '') ? '편의점' : '장보기'; tx.updatedAt = Math.max(t, (tx.updatedAt || 0) + 1); n++; }
    });
    (x.rules || []).forEach(r => { if (r.cat === 'lv_food' && r.sub === '카페·디저트') { r.sub = '카페'; r.updatedAt = t; } if (r.cat === 'lv_food' && r.sub === '장보기·편의점') { r.sub = '장보기'; r.updatedAt = t; } });
    return n;
  }
  // 1회 이전: 급여 공제(구내식당·노조비) 반영 — ISA 83.4만 → 77.4만, 식비에 '구내식당' 세부, 급여 이름 정리
  function migratePayroll(x) {
    const t = now(); let n = 0; const bump = r => { r.mig16 = 1; r.updatedAt = Math.max(t, (r.updatedAt || 0) + 1); n++; };
    (x.cats || []).forEach(c => {
      if (c.id === 'sv_isa' && !c.mig16 && Number(c.budget) === 834000) { c.budget = 774000; bump(c); }
      if (c.id === 'lv_food' && !c.mig16 && !(c.subs || []).includes('구내식당')) { c.subs = ['배달', '외식', '구내식당'].concat((c.subs || []).filter(v => !['배달', '외식'].includes(v))); bump(c); }
    });
    (x.recurring || []).forEach(r => {
      if (r.cat === 'sv_isa' && !r.mig16 && Number(r.amount) === 834000) { r.amount = 774000; bump(r); }
      if (r.cat === 'in_salary' && !r.mig16 && r.name === '급여') { r.name = '급여 (공제 전)'; bump(r); }
    });
    return n;
  }
  // 1회 이전 (v17): 반복 기록은 전부 '자동'(확정)으로, 비정기 36만 · ISA 71.4만, 운동+비정기 통장 합치기
  function migrateV17(x) {
    const t = now(); let n = 0; const bump = r => { r.mig17 = 1; r.updatedAt = Math.max(t, (r.updatedAt || 0) + 1); n++; };
    (x.cats || []).forEach(c => {
      if (c.id === 'sv_isa' && !c.mig17 && Number(c.budget) === 774000) { c.budget = 714000; bump(c); }
      if (c.id === 'rs_irr' && !c.mig17 && Number(c.budget) === 300000) { c.budget = 360000; bump(c); }
    });
    (x.recurring || []).forEach(r => {
      if (r.mig17) return;
      if (r.cat === 'sv_isa' && Number(r.amount) === 774000) r.amount = 714000;
      if (r.mode === 'estimate' || r.cat === 'sv_isa') { r.mode = 'fixed'; bump(r); }
    });
    (x.tx || []).forEach(tx => { if (tx.source === 'recurring' && tx.pending && !tx.mig17) { tx.pending = false; tx.mig17 = 1; tx.updatedAt = Math.max(t, (tx.updatedAt || 0) + 1); n++; } });
    (x.assets || []).forEach(a => {
      if (a.id === 'a_gym' && !a.mig17) { a.name = '적립 통장 (운동+비정기)'; a.link = 'rs_gym,rs_irr'; bump(a); }
      if (a.id === 'a_irr' && !a.deleted) { a.deleted = true; bump(a); }
    });
    return n;
  }
  // 1회 이전 (v26): 노조비 기본 41,000원 (이미 기록된 내역은 건드리지 않음 — 홈의 '급여 공제'에서 고치세요)
  function migrateV26(x) {
    const t = now(); let n = 0; const bump = r => { r.mig26 = 1; r.updatedAt = Math.max(t, (r.updatedAt || 0) + 1); n++; };
    (x.cats || []).forEach(c => { if (c.id === 'fx_union' && !c.mig26 && Number(c.budget) === 60000) { c.budget = 41000; bump(c); } });
    (x.cats || []).forEach(c => { if (c.id === 'rs_irr' && !c.mig32 && Array.isArray(c.subs) && !c.subs.includes('미로')) { const i = c.subs.indexOf('기타'); c.subs.splice(i < 0 ? c.subs.length : i, 0, '미로'); c.mig32 = 1; c.updatedAt = Math.max(t, (c.updatedAt || 0) + 1); n++; } });
    (x.recurring || []).forEach(r => { if (r.cat === 'fx_union' && !r.mig26 && Number(r.amount) === 60000) { r.amount = 41000; bump(r); } });
    return n;
  }
  function merge(a, b) {
    normalizeDefaults(a); normalizeDefaults(b);
    return {
      v: 1,
      cats: mergeList(a.cats, b.cats), methods: mergeList(a.methods, b.methods), rules: mergeList(a.rules, b.rules), tx: mergeList(a.tx, b.tx), recurring: mergeList(a.recurring, b.recurring), assets: mergeList(a.assets, b.assets),
      settings: (b.settings && (b.settings.updatedAt || 0) > (a.settings.updatedAt || 0)) ? b.settings : a.settings
    };
  }

  // ---------- Firebase 동기화 (구글 로그인 유지 + 실시간) ----------
  const FB_VER = '10.12.2';
  const COLS = ['tx', 'cats', 'methods', 'rules', 'recurring', 'assets'];
  const fbConf = () => (window.MONETA_CONFIG && MONETA_CONFIG.firebase && MONETA_CONFIG.firebase.apiKey) ? MONETA_CONFIG.firebase : null;
  const Sync = {
    user: null, db: null, lastError: '', unsubs: [], loaded: {}, pushing: false, again: false, started: false,
    get token() { return !!this.user; },
    status(s, cls) { const b = $('#syncBtn'); if (b) { b.textContent = s; b.className = 'sync ' + (cls || ''); } },
    async loadSdk() {
      if (window.firebase && firebase.firestore) return;
      for (const m of ['app', 'auth', 'firestore']) {
        await new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = `https://www.gstatic.com/firebasejs/${FB_VER}/firebase-${m}-compat.js`; sc.onload = res; sc.onerror = () => rej(new Error('Firebase를 불러오지 못했어요 (인터넷 연결 확인)')); document.head.appendChild(sc); });
      }
    },
    async init() {
      const conf = fbConf();
      if (!conf) { this.status('로컬'); return; }
      try {
        await this.loadSdk();
        if (!firebase.apps.length) firebase.initializeApp(conf);
        this.db = firebase.firestore();
        firebase.auth().onAuthStateChanged(u => {
          this.user = u;
          if (u) { L.email = u.email; L.everConnected = true; saveLocal(); this.start(); }
          else { this.stop(); this.status('로그인 필요'); }
          if (UI.tab === 'settings') renderSettings();
          if (UI.tab === 'home') renderHome();
        });
        this.started = true;
      } catch (e) { console.error(e); this.lastError = e.message; this.status('오프라인'); }
    },
    async signIn() {
      if (!fbConf()) { toast('config.js에 Firebase 설정을 먼저 넣어주세요'); return; }
      if (!this.started) await this.init();
      if (!window.firebase) return;
      const p = new firebase.auth.GoogleAuthProvider();
      if (L.email) p.setCustomParameters({ login_hint: L.email });
      try { await firebase.auth().signInWithPopup(p); }
      catch (e) {
        if (/popup-blocked|operation-not-supported/.test(e.code || '')) await firebase.auth().signInWithRedirect(p);
        else if (!/popup-closed|cancelled-popup/.test(e.code || '')) { this.lastError = e.message; toast('로그인하지 못했어요: ' + (e.code || e.message)); }
      }
    },
    col(n) { return this.db.collection('users').doc(this.user.uid).collection(n); },
    pushed() { L.pushed = L.pushed || {}; COLS.concat('settings').forEach(n => { L.pushed[n] = L.pushed[n] || {}; }); return L.pushed; },
    start() {
      this.stop(); this.loaded = {}; this.status('불러오는 중…');
      const P = this.pushed();
      const done = n => { this.loaded[n] = true; if (COLS.concat('settings').every(k => this.loaded[k])) { generateRecurring(); if (!(this.cloud && this.cloud.tx) && liveTx().length && !UI.cloudWarned) { UI.cloudWarned = true; toast('클라우드에 저장된 내역이 아직 없어요. 데이터가 있는 기기에서 먼저 로그인해 동기화하세요', 6000); } this.push(); } };
      const onErr = e => { console.error(e); this.lastError = e.message; this.status('동기화 오류', 'err'); };
      COLS.forEach(n => {
        this.unsubs.push(this.col(n).onSnapshot(snap => {
          this.cloud = this.cloud || {}; this.cloud[n] = snap.size;
          let changed = false; S[n] = S[n] || [];
          snap.docChanges().forEach(ch => {
            if (ch.type === 'removed') return;
            const r = ch.doc.data(); if (!r || !r.id) return;
            const i = S[n].findIndex(x => x.id === r.id);
            if (i < 0) { S[n].push(r); changed = true; }
            else if ((r.updatedAt || 0) > (S[n][i].updatedAt || 0)) { S[n][i] = r; changed = true; }
            P[n][r.id] = Math.max(P[n][r.id] ?? -1, r.updatedAt || 0);
          });
          if (changed) { if (migrateSavingSplit(S) + migrateFoodSubs(S) + migratePayroll(S) + migrateV17(S) + migrateV26(S)) setTimeout(() => this.push(), 0); kvSet('state', S); render(true); }
          done(n);
        }, onErr));
      });
      this.unsubs.push(this.col('meta').doc('settings').onSnapshot(d => {
        const r = d.exists ? d.data() : null;
        if (r && (r.updatedAt || 0) > (S.settings.updatedAt || 0)) { S.settings = r; kvSet('state', S); render(true); }
        if (r) P.settings.s = Math.max(P.settings.s ?? -1, r.updatedAt || 0);
        done('settings');
      }, onErr));
    },
    stop() { this.unsubs.forEach(u => { try { u(); } catch (e) {} }); this.unsubs = []; },
    async push() {
      if (!this.user || !COLS.concat('settings').every(k => this.loaded[k])) return;
      if (this.pushing) { this.again = true; return; }
      this.pushing = true; this.status('동기화 중…');
      try {
        const P = this.pushed();
        const ops = [];
        COLS.forEach(n => (S[n] || []).forEach(r => { if ((r.updatedAt || 0) > (P[n][r.id] ?? -1)) ops.push([n, r]); }));
        const setPend = (S.settings.updatedAt || 0) > (P.settings.s ?? -1);
        for (let i = 0; i < ops.length || (i === 0 && setPend); i += 400) {
          const batch = this.db.batch(); const chunk = ops.slice(i, i + 400);
          chunk.forEach(([n, r]) => batch.set(this.col(n).doc(r.id), JSON.parse(JSON.stringify(r))));
          if (i === 0 && setPend) batch.set(this.col('meta').doc('settings'), JSON.parse(JSON.stringify(S.settings)));
          await batch.commit();
          chunk.forEach(([n, r]) => { P[n][r.id] = r.updatedAt || 0; });
          if (i === 0 && setPend) P.settings.s = S.settings.updatedAt || 0;
          saveLocal();
        }
        L.lastSync = Date.now(); saveLocal(); this.lastError = '';
        this.status('동기화됨', 'on');
      } catch (e) { console.error(e); this.lastError = e.message; this.status('동기화 오류', 'err'); }
      finally { this.pushing = false; if (this.again) { this.again = false; this.push(); } }
    },
    run(interactive) { if (this.user) this.push(); else if (interactive) this.signIn(); },
    auto() { if (this.user) this.push(); },
    async signOut() { try { await firebase.auth().signOut(); } catch (e) {} this.user = null; this.stop(); L.pushed = {}; saveLocal(); this.status('로그인 필요'); }
  };

  // ---------- 예시 데이터 ----------
  function loadSample() {
    const p = period(UI.ym); const t = now(); const d = n => { const x = new Date(p.start); x.setDate(x.getDate() + n); return ymd(x); };
    const rows = [
      [0, '하나 급여', 4150000, 'in_salary', '', 'm_hana'], [1, '청년도약', 700000, 'sv_youth', '', 'm_ibk'], [1, '연금저축', 500000, 'sv_pension', '', 'm_hana'],
      [1, '관리비', 130000, 'fx_mgmt', '', 'm_hana'], [2, '쿠팡이츠', 18000, 'lv_food', '배달', 'm_money'], [2, '컴포즈커피', 3500, 'lv_food', '카페', 'm_money'],
      [3, 'GS25', 6200, 'lv_food', '장보기', 'm_money'], [4, '올리브영', 32000, 'lv_pocket', '뷰티', 'm_money'], [5, '당산곱창', 45000, 'lv_food', '외식', 'm_money'],
      [5, 'OPENAI *CHATGPT', 30012, 'fx_sub', 'AI·앱', 'm_shinhan'], [6, '다이소', 9000, 'lv_life', '생필품', 'm_money'], [7, '쿠팡', 27800, 'lv_pocket', '쇼핑', 'm_money']
    ];
    rows.forEach(([n, mer, amt, c, sub, m]) => S.tx.push({ id: uid(), createdAt: t, updatedAt: t, source: 'sample', sample: true, date: d(n), time: '', merchant: mer, memo: '', amount: amt, cat: c, sub, method: m }));
    persist(false); render();
  }
  function clearSample() { S.tx = S.tx.filter(x => !x.sample); persist(false); render(); toast('예시를 지웠어요'); }

  // ---------- 라우팅 ----------
  function updateMonth() { const [y, m] = UI.ym.split('-'); $('#ymLabel').textContent = y + '.' + m; }
  function go(tab, filter) {
    UI.tab = tab; if (filter !== undefined && filter !== null) UI.filter = filter;
    $$('section.view').forEach(s => s.hidden = s.id !== 'view-' + tab);
    $$('nav.tabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    $('.month').style.visibility = tab === 'home' || tab === 'list' || tab === 'assets' ? 'visible' : 'hidden';
    render(); window.scrollTo(0, 0);
  }
  // 동기화가 안 돼 있고 백업한 지 오래됐으면 상단에 알림 (기기 저장소가 지워져도 복구할 수 있게)
  function updateNag() {
    let n = $('#nag'); if (!n) { n = document.createElement('div'); n.id = 'nag'; n.className = 'banner'; n.style.cssText = 'margin:8px 16px 0;text-align:left;cursor:pointer'; const m = $('main'); m.parentNode.insertBefore(n, m); }
    const old = Date.now() - (L.lastBackup || 0) > 7 * 864e5;
    const need = liveTx().length > 10 && old && (!Sync.user || !L.lastSync);
    n.hidden = !need;
    if (need) { n.innerHTML = Sync.user ? '아직 한 번도 동기화되지 않았어요. 눌러서 확인하기' : '동기화가 꺼져 있고 백업한 지 오래됐어요. <b>눌러서 백업 파일 받기</b>'; n.onclick = () => { UI.tab = 'settings'; UI.spage = 4; document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === 'settings')); document.querySelectorAll('.view').forEach(v => v.hidden = v.id !== 'view-settings'); render(); }; }
  }
  function render(soft) {
    updateMonth(); updateNag();
    if (UI.tab === 'home') renderHome();
    else if (UI.tab === 'list') renderList();
    else if (UI.tab === 'import') renderImport();
    else if (UI.tab === 'assets') renderAssets();
    else if (UI.tab === 'settings') { if (soft) { const i = $('#syncInfo'); if (i) i.textContent = '마지막 동기화: ' + new Date(L.lastSync).toLocaleString('ko-KR'); return; } renderSettings(); }
  }

  async function init() {
    await load();
    generateRecurring();
    UI.ym = curYm();
    try { UI.hideAssets = !!localStorage.getItem('moneta-hide-assets'); } catch (e) {}
    document.addEventListener('click', e => {
      const g = e.target.closest('[data-go]'); if (g) { if (g.dataset.spage) UI.spage = +g.dataset.spage; go(g.dataset.go, g.dataset.filter || null); }
    });
    $$('nav.tabs [data-tab]').forEach(b => b.onclick = () => go(b.dataset.tab));
    $('#addBtn').onclick = () => openEditor(null);
    $('#scrim').onclick = closeEditor;
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && ED) closeEditor(); });
    $('#prevM').onclick = () => { UI.ym = shiftYm(UI.ym, -1); render(); };
    $('#nextM').onclick = () => { UI.ym = shiftYm(UI.ym, 1); render(); };
    $('#syncBtn').onclick = () => Sync.run(true);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (generateRecurring()) render(); Sync.auto(); } });
    
    Sync.status(fbConf() ? '연결 중…' : '로컬');
    go('home');
    Sync.init();
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    if ('serviceWorker' in navigator && location.protocol === 'https:') { navigator.serviceWorker.register('sw.js').catch(() => {}); }
  }
  // 테스트용 노출
  window.Salim = { parseImport, classify, merge, freshState, get state() { return S; } };
  init();
})();
