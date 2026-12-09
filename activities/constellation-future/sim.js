/* 먼 미래의 별자리 — 탐구 시뮬레이션 */
(function () {
  'use strict';

  const CONS = window.CONSTELLATIONS;
  const K = 4.74;                 // km/s per (AU/yr)
  const C_STU = 3.0e5;            // 학생 계산용 광속 (km/s)
  const C_TRUE = 299792.458;
  const PCYR = 1.0227e-6;         // 1 km/s = 1.0227e-6 pc/년
  const LY = 3.2616;              // 1 pc = 3.26 광년
  const LAM0 = 656.280;           // Hα (nm)
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  // ---------- 벡터 ----------
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => mul(a, 1 / len(a));

  // ---------- 자료 준비 ----------
  function prepare(con) {
    let c = [0, 0, 0], cu = [0, 0, 0];
    con.stars.forEach((s) => {
      const a = s.ra * D2R, d = s.dec * D2R;
      s.dist = 1000 / s.plx;
      s.p = s.plx / 1000;
      s.mua = s.pmra / 1000;
      s.mud = s.pmdec / 1000;
      s.mu = Math.hypot(s.mua, s.mud);
      s.vt = K * s.mu * s.dist;
      s.v = Math.hypot(s.rv, s.vt);
      const u = [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)];
      const ea = [-Math.sin(a), Math.cos(a), 0];
      const ed = [-Math.sin(d) * Math.cos(a), -Math.sin(d) * Math.sin(a), Math.cos(d)];
      s.r0 = mul(u, s.dist);
      s.V = add(add(mul(u, s.rv), mul(ea, K * s.mua * s.dist)), mul(ed, K * s.mud * s.dist));
      s.lamObs = LAM0 * (1 + s.rv / C_TRUE);
      c = add(c, s.r0); // 별들의 무게중심 방향을 시선 축으로 (지구 시점에서 카메라가 정확히 태양에 놓이도록)
      cu = add(cu, u);  // 천구 화면의 중심 (방향의 평균)
    });
    // 천구 화면용 좌표 (방향 평균을 중심으로)
    const zs = unit(cu), es = unit(cross([0, 0, 1], zs)), ns = cross(zs, es);
    con.skyLoc = (P) => [-dot(P, es), dot(P, ns), dot(P, zs)];
    const z = unit(c);
    const e = unit(cross([0, 0, 1], z)); // 동쪽
    const n = cross(z, e);               // 북쪽
    // 국소 좌표: x = 서쪽(화면 오른쪽), y = 북쪽(위), z = 시선 방향(멀어지는 쪽)
    const loc = (P) => [-dot(P, e), dot(P, n), dot(P, z)];
    let T = [0, 0, 0];
    con.stars.forEach((s) => {
      s.L0 = loc(s.r0);
      s.VL = loc(s.V);
      T = add(T, s.L0);
    });
    con.target = mul(T, 1 / con.stars.length);
    con.loc = loc;
  }
  Object.values(CONS).forEach(prepare);

  const posAt = (s, t) => add(s.L0, mul(s.VL, t * PCYR));
  const posEq = (s, t) => add(s.r0, mul(s.V, t * PCYR));
  const magAt = (s, t) => s.vmag + 5 * Math.log10(len(posAt(s, t)) / s.dist);
  const angMoved = (s, t) => {
    const a = unit(s.L0), b = unit(posAt(s, t));
    return Math.acos(Math.min(1, Math.max(-1, dot(a, b)))) * R2D;
  };

  // ---------- 상태 ----------
  const state = {
    key: 'dipper', step: 0, sel: 0, t: 0, playing: false, cursor: 656.330,
    prog: {}, reveal: {},
    cam3: { yaw: 0, pitch: 0, zoom: 1 },
    cam4: { yaw: 0.75, pitch: 0.3, zoom: 1 },
    o3: { sight: true, vel: true, comp: false, labels: true, years: 100000 },
    o4: { ghost: true, trail: true, labels: true },
  };
  const con = () => CONS[state.key];
  const star = () => con().stars[state.sel];
  function prog(i) {
    const p = state.prog[state.key] || (state.prog[state.key] = {});
    return p[i] || (p[i] = {});
  }

  // ---------- 숫자 표시 ----------
  const fx = (v, n) => (Math.round(v * 10 ** n) / 10 ** n).toFixed(n);
  const sgn = (v, n) => (v > 0 ? '+' : v < 0 ? '−' : '') + fx(Math.abs(v), n);
  const fmtT = (t) => t === 0 ? '현재' : Math.abs(t).toLocaleString('ko-KR') + (t > 0 ? '년 후' : '년 전');

  // ---------- 캔버스 ----------
  function setup(cv) {
    const dpr = window.devicePixelRatio || 1;
    const W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    return { ctx, W, H };
  }
  function arrow(ctx, x1, y1, x2, y2, color, w = 2, head = 9) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if (L < 1) return;
    const ux = dx / L, uy = dy / L, h = Math.min(head, L * 0.45);
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - ux * h * 0.6, y2 - uy * h * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - ux * h - uy * h * 0.5, y2 - uy * h + ux * h * 0.5);
    ctx.lineTo(x2 - ux * h + uy * h * 0.5, y2 - uy * h - ux * h * 0.5);
    ctx.closePath(); ctx.fill();
  }
  function starDot(ctx, x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
    g.addColorStop(0, color); g.addColorStop(0.3, color + 'aa'); g.addColorStop(1, color + '00');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * 0.75, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, Math.PI * 2); ctx.fill();
  }
  const magR = (m) => Math.max(1.8, Math.min(9, 6.2 - 1.15 * m));
  function label(ctx, txt, x, y, color = '#dfe6ff', size = 12, align = 'left') {
    ctx.font = `600 ${size}px Pretendard, "Malgun Gothic", sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(7,11,24,.85)'; ctx.strokeText(txt, x, y);
    ctx.fillStyle = color; ctx.fillText(txt, x, y);
  }

  // ======================================================
  // 탐구 1 · 스펙트럼
  // ======================================================
  const LINES = [410.17, 434.05, 486.13, 516.73, 589.0, 589.6, 656.28];
  function wl2rgb(l) {
    let r = 0, g = 0, b = 0;
    if (l < 440) { r = -(l - 440) / 60; b = 1; }
    else if (l < 490) { g = (l - 440) / 50; b = 1; }
    else if (l < 510) { g = 1; b = -(l - 510) / 20; }
    else if (l < 580) { r = (l - 510) / 70; g = 1; }
    else if (l < 645) { r = 1; g = -(l - 645) / 65; }
    else r = 1;
    let f = 1;
    if (l < 420) f = 0.3 + 0.7 * (l - 380) / 40; else if (l > 700) f = 0.3 + 0.7 * (780 - l) / 80;
    return [r * f, g * f, b * f];
  }
  const Z0 = 656.18, Z1 = 656.38;
  const SPEC = { x0: 100, zy0: 168, zy1: 300 };

  function drawSpectrum() {
    const cv = $('#specCanvas');
    const { ctx, W, H } = setup(cv);
    const s = star();
    const x0 = SPEC.x0, x1 = W - 24;
    const shift = s.rv / C_TRUE;
    ctx.fillStyle = '#0b1020'; ctx.fillRect(0, 0, W, H);

    // 전체 스펙트럼
    label(ctx, '① 가시광선 전체 스펙트럼', 14, 16, '#aeb8d6', 13);
    const lx = (l) => x0 + (l - 400) / 300 * (x1 - x0);
    const strip = (y, h, sh) => {
      for (let x = x0; x < x1; x++) {
        const l = 400 + (x - x0) / (x1 - x0) * 300;
        let I = 1;
        for (const L of LINES) I *= 1 - 0.85 * Math.exp(-(((l - L * (1 + sh)) / 0.6) ** 2));
        const c = wl2rgb(l);
        ctx.fillStyle = `rgb(${(c[0] * 255 * I) | 0},${(c[1] * 255 * I) | 0},${(c[2] * 255 * I) | 0})`;
        ctx.fillRect(x, y, 1, h);
      }
    };
    strip(30, 28, 0); strip(64, 28, shift);
    label(ctx, '정지 상태', 14, 44, '#cfd6ea', 12);
    label(ctx, '관측된 별빛', 14, 78, '#cfd6ea', 12);
    ctx.fillStyle = '#8f9abb'; ctx.font = '11px Pretendard, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (let l = 400; l <= 700; l += 50) ctx.fillText(l + ' nm', lx(l), 98);
    const hx = lx(656.28);
    ctx.strokeStyle = '#ffd43b'; ctx.lineWidth = 1.5; ctx.strokeRect(hx - 6, 27, 12, 68);
    ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(255,212,59,.45)';
    ctx.beginPath(); ctx.moveTo(hx - 6, 95); ctx.lineTo(x0, SPEC.zy0 - 8); ctx.moveTo(hx + 6, 95); ctx.lineTo(x1, SPEC.zy0 - 8); ctx.stroke();
    ctx.setLineDash([]);
    label(ctx, 'Hα', hx, 22, '#ffd43b', 11, 'center');

    // 확대
    label(ctx, '② Hα 흡수선 확대 (656.18 ~ 656.38 nm)', 14, 134, '#aeb8d6', 13);
    const zx = (l) => x0 + (l - Z0) / (Z1 - Z0) * (x1 - x0);
    const zstrip = (y, h, lc) => {
      for (let x = x0; x < x1; x++) {
        const l = Z0 + (x - x0) / (x1 - x0) * (Z1 - Z0);
        const I = 1 - 0.94 * Math.exp(-0.5 * ((l - lc) / 0.0045) ** 2);
        const k = 0.08 + 0.92 * I;
        ctx.fillStyle = `rgb(${(255 * k) | 0},${(52 * k) | 0},${(40 * k) | 0})`;
        ctx.fillRect(x, y, 1, h);
      }
    };
    const yLab = SPEC.zy0, yRul = SPEC.zy0 + 46, yObs = SPEC.zy0 + 84;
    zstrip(yLab, 42, LAM0);
    zstrip(yObs, 42, s.lamObs);
    label(ctx, '정지 상태', 14, yLab + 21, '#cfd6ea', 12);
    label(ctx, '관측된 별빛', 14, yObs + 21, '#cfd6ea', 12);
    // 눈금자
    ctx.strokeStyle = '#c9d2ee'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x0, yRul + 2); ctx.lineTo(x1, yRul + 2); ctx.stroke();
    ctx.fillStyle = '#c9d2ee'; ctx.font = '11px Pretendard, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (let i = 0; i <= 200; i++) {
      const l = Z0 + i * 0.001;
      const x = zx(l);
      const mi = Math.round(l * 1000);
      let h = 0;
      if (mi % 50 === 0) h = 14; else if (mi % 10 === 0) h = 9; else if (mi % 5 === 0) h = 5; else continue;
      ctx.beginPath(); ctx.moveTo(x, yRul + 2); ctx.lineTo(x, yRul + 2 + h); ctx.stroke();
      if (mi % 50 === 0) ctx.fillText(l.toFixed(2), x, yRul + 20);
      else if (mi % 10 === 0 && (x1 - x0) > 560) { ctx.fillStyle = '#8f9abb'; ctx.fillText('.' + l.toFixed(2).slice(-2), x, yRul + 20); ctx.fillStyle = '#c9d2ee'; }
    }
    // λ0 기준선
    const x0l = zx(LAM0);
    ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath(); ctx.moveTo(x0l, yLab - 4); ctx.lineTo(x0l, yObs + 46); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, 'λ₀ = 656.280 nm', x0l, yLab - 12, '#ffffff', 11, 'center');
    // 측정 커서
    const cx = zx(state.cursor);
    ctx.strokeStyle = '#ffd43b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, yLab - 2); ctx.lineTo(cx, yObs + 46); ctx.stroke();
    ctx.fillStyle = '#ffd43b';
    ctx.beginPath(); ctx.moveTo(cx - 7, yObs + 54); ctx.lineTo(cx + 7, yObs + 54); ctx.lineTo(cx, yObs + 45); ctx.closePath(); ctx.fill();
    label(ctx, '측정 커서 ' + state.cursor.toFixed(3) + ' nm', Math.min(Math.max(cx, x0 + 70), x1 - 70), yObs + 66, '#ffd43b', 12, 'center');
    // 방향
    label(ctx, '← 짧은 파장 (청색 쪽)', x0, H - 10, '#74c0fc', 11, 'left');
    label(ctx, '긴 파장 (적색 쪽) →', x1, H - 10, '#ff8787', 11, 'right');
    $('#cursorRead').textContent = state.cursor.toFixed(3) + ' nm';
  }

  function cursorFromEvent(ev) {
    const cv = $('#specCanvas');
    const r = cv.getBoundingClientRect();
    const x = ev.clientX - r.left, y = ev.clientY - r.top;
    const x0 = SPEC.x0, x1 = r.width - 24;
    if (y < SPEC.zy0 - 20) return false;
    let l = Z0 + (x - x0) / (x1 - x0) * (Z1 - Z0);
    l = Math.round(Math.min(Z1, Math.max(Z0, l)) * 1000) / 1000;
    state.cursor = l; drawSpectrum(); return true;
  }
  (function bindSpec() {
    const cv = $('#specCanvas');
    let drag = false;
    cv.addEventListener('pointerdown', (e) => { if (cursorFromEvent(e)) { drag = true; cv.setPointerCapture(e.pointerId); } });
    cv.addEventListener('pointermove', (e) => { if (drag) cursorFromEvent(e); });
    cv.addEventListener('pointerup', () => { drag = false; });
    $$('[data-nudge]').forEach((b) => b.addEventListener('click', () => {
      state.cursor = Math.round(Math.min(Z1, Math.max(Z0, state.cursor + parseFloat(b.dataset.nudge))) * 1000) / 1000;
      drawSpectrum();
    }));
  })();

  function check1() {
    const s = star(), p = prog(state.sel);
    const dl = parseFloat($('#inDl').value), vr = parseFloat($('#inVr').value);
    p.dlIn = $('#inDl').value; p.vrIn = $('#inVr').value;
    const dlTrue = s.lamObs - LAM0;
    const dlOK = Number.isFinite(dl) && Math.abs(dl - dlTrue) <= 0.0016;
    const vrOK = Number.isFinite(vr) && Math.abs(vr - s.rv) <= Math.max(1.0, 0.06 * Math.abs(s.rv));
    $('#inDl').className = Number.isFinite(dl) ? (dlOK ? 'ok' : 'bad') : '';
    $('#inVr').className = Number.isFinite(vr) ? (vrOK ? 'ok' : 'bad') : '';
    const fb = $('#fbVr');
    if (dlOK && vrOK) {
      p.done1 = true;
      p.vrMine = vr; // 학생이 구한 시선 속도 → 탐구 2에서 이어서 사용
      const dir = s.rv > 0 ? '지구에서 <b>멀어지고</b> 있습니다 (적색 편이)' : '지구에 <b>다가오고</b> 있습니다 (청색 편이)';
      fb.className = 'fb ok';
      fb.innerHTML = `정답! ${s.ko}의 시선 속도는 <b>${sgn(vr, 1)} km/s</b> — ${dir}. 이 값은 탐구 2의 공간 속도 계산에 그대로 이어서 쓰입니다.
        <button class="btn small" data-goto="1" style="margin-left:6px">탐구 2로 이어서 계산하기 →</button>`;
    } else if (!dlOK) {
      fb.className = 'fb bad';
      fb.innerHTML = 'Δλ = (관측 파장) − λ₀ 입니다. 커서를 아래 띠의 검은 흡수선 <b>한가운데</b>에 맞추고 다시 읽어 보세요. 왼쪽으로 이동했으면 음수(−)입니다.';
    } else {
      fb.className = 'fb bad';
      fb.innerHTML = 'Δλ는 맞았습니다. v<sub>r</sub> = 3.0×10⁵ km/s × Δλ ÷ 656.280 으로 계산해 보세요. 부호(+, −)에도 주의하세요.';
    }
    renderLists(); renderTable(); renderGiven2();
  }

  // ======================================================
  // 탐구 2 · 접선 속도 / 공간 속도
  // ======================================================
  // 탐구 2에서 쓸 시선 속도: 탐구 1에서 직접 구한 값 우선, 없으면 null
  // (교사가 ‘모든 별의 계산 결과 채우기’를 누른 경우에만 자료값을 사용)
  const vrFor = (i) => {
    const s = con().stars[i], p = prog(i);
    if (p.done1 && Number.isFinite(p.vrMine)) return p.vrMine;
    return state.reveal[state.key] ? s.rv : null;
  };
  const vFor = (i) => { const vr = vrFor(i); return vr === null ? null : Math.hypot(vr, con().stars[i].vt); };

  function renderGiven2() {
    const s = star(), p = prog(state.sel), vr = vrFor(state.sel);
    const vrField = p.done1
      ? `<div class="field"><div class="lab">시선 속도 <span class="f">v<sub>r</sub></span> (탐구 1에서 구한 값)</div><div class="val calcd">${sgn(vr, 1)} <span class="unit">km/s</span></div></div>`
      : vr !== null
        ? `<div class="field"><div class="lab">시선 속도 <span class="f">v<sub>r</sub></span> (자료값)</div><div class="val">${sgn(vr, 1)} <span class="unit">km/s</span></div></div>`
        : `<div class="field"><div class="lab">시선 속도 <span class="f">v<sub>r</sub></span> (탐구 1에서 구하기)</div><div class="val" style="color:var(--muted)">? <button class="btn small" data-goto="0" style="margin-left:6px">← 탐구 1에서 ${s.ko} 측정하기</button></div></div>`;
    $('#given2').innerHTML = `
      <div class="field"><div class="lab">연주 시차 <span class="f">p</span></div><div class="val">${fx(s.p, 5)}″</div></div>
      <div class="field"><div class="lab">적경 방향 고유 운동 <span class="f">μ<sub>α</sub></span></div><div class="val">${sgn(s.mua, 4)} <span class="unit">″/년</span></div></div>
      <div class="field"><div class="lab">적위 방향 고유 운동 <span class="f">μ<sub>δ</sub></span></div><div class="val">${sgn(s.mud, 4)} <span class="unit">″/년</span></div></div>
      ${vrField}`;
    const inV = $('#inV');
    inV.disabled = vr === null;
    inV.placeholder = vr === null ? '탐구 1의 v_r 필요' : '';
  }
  function check2() {
    const s = star(), p = prog(state.sel), i0 = state.sel;
    const vr = vrFor(i0);
    const ids = vr === null ? ['inD', 'inMu', 'inVt'] : ['inD', 'inMu', 'inVt', 'inV'];
    const truth = [s.dist, s.mu, s.vt, vr === null ? 0 : Math.hypot(vr, s.vt)];
    const tol = [0.02, 0.03, 0.05, 0.05];
    const names = ['거리', '고유 운동', '접선 속도', '공간 속도'];
    p.in2 = ['inD', 'inMu', 'inVt', 'inV'].map((id) => $('#' + id).value);
    const wrong = [];
    let allOK = true;
    ids.forEach((id, i) => {
      const el = $('#' + id), v = parseFloat(el.value);
      const ok = Number.isFinite(v) && Math.abs(v - truth[i]) <= tol[i] * Math.abs(truth[i]) + (i === 1 ? 0.0002 : 0.05);
      el.className = Number.isFinite(v) ? (ok ? 'ok' : 'bad') : '';
      if (!ok) { allOK = false; wrong.push(names[i]); }
    });
    const fb = $('#fbVt');
    if (allOK && vr === null) {
      fb.className = 'fb info';
      fb.innerHTML = `①~③ 정답! ${s.ko}의 접선 속도는 <b>${fx(s.vt, 1)} km/s</b>입니다. 공간 속도(④)를 구하려면 시선 속도가 필요합니다. <button class="btn small" data-goto="0" style="margin-left:6px">← 탐구 1에서 시선 속도 구하기</button>`;
    } else if (allOK) {
      p.done2 = true;
      fb.className = 'fb ok';
      fb.innerHTML = `정답! ${s.ko}: 거리 ${fx(s.dist, 1)} pc(약 ${Math.round(s.dist * LY)}광년), 접선 속도 <b>${fx(s.vt, 1)} km/s</b>, 탐구 1의 시선 속도 ${sgn(vr, 1)} km/s와 합친 공간 속도 <b>${fx(truth[3], 1)} km/s</b>. 아래 그림과 표가 채워졌습니다.`;
    } else {
      fb.className = 'fb bad';
      fb.innerHTML = `다시 확인해 보세요: <b>${wrong.join(', ')}</b>. (빨간 칸) 앞 단계 값이 틀리면 뒤 단계도 달라집니다. ‘힌트 보기’를 참고하세요.`;
    }
    renderLists(); renderTable(); drawVec();
  }

  function drawVec() {
    const cv = $('#vecCanvas');
    const { ctx, W, H } = setup(cv);
    const s0 = star(), p = prog(state.sel);
    const show = p.done2 || state.reveal[state.key];
    const vrK = vrFor(state.sel);            // 탐구 1에서 구한 시선 속도 (모르면 null)
    const vrKnown = vrK !== null;
    // 그림은 학생이 구한 v_r로 그림 (아직 모르면 방향만 회색으로)
    const s = { ...s0, rv: vrKnown ? vrK : s0.rv, v: vrKnown ? Math.hypot(vrK, s0.vt) : s0.v };
    ctx.fillStyle = '#0b1020'; ctx.fillRect(0, 0, W, H);
    const ox = 70, oy = H - 60;
    const ang = -0.1; // 시선 방향 (화면에서 약간 오른쪽 위로)
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const Ls = Math.min(W * 0.5, 430);
    const sx = ox + ux * Ls, sy = oy + uy * Ls;
    // 지구 & 시선
    ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(200,210,240,.45)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + ux * (Ls + 260), oy + uy * (Ls + 260)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#4dabf7'; ctx.beginPath(); ctx.arc(ox, oy, 9, 0, Math.PI * 2); ctx.fill();
    label(ctx, '지구(태양)', ox, oy + 22, '#a5d8ff', 12, 'center');
    label(ctx, '시선 방향', ox + ux * (Ls + 200), oy + uy * (Ls + 200) + 16, '#8f9abb', 11, 'center');
    label(ctx, `거리 d ${show ? '= ' + fx(s.dist, 1) + ' pc' : ''}`, ox + ux * Ls * 0.5, oy + uy * Ls * 0.5 + 16, '#8f9abb', 12, 'center');
    // 벡터
    const m = Math.max(Math.abs(s.rv), s.vt, 1);
    const sc = Math.min(140, H * 0.5) / m;
    const rvx = ux * s.rv * sc, rvy = uy * s.rv * sc;
    // 시선에 수직이면서 화면 위쪽을 향하는 방향
    const tX = uy * s.vt * sc, tY = -ux * s.vt * sc;
    // 평행사변형 보조선
    ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(sx + rvx, sy + rvy); ctx.lineTo(sx + rvx + tX, sy + rvy + tY);
    ctx.moveTo(sx + tX, sy + tY); ctx.lineTo(sx + rvx + tX, sy + rvy + tY); ctx.stroke(); ctx.setLineDash([]);
    arrow(ctx, sx, sy, sx + rvx, sy + rvy, !vrKnown ? '#868e96' : s.rv > 0 ? '#ff6b6b' : '#4dabf7', 3);
    arrow(ctx, sx, sy, sx + tX, sy + tY, '#51cf66', 3);
    arrow(ctx, sx, sy, sx + rvx + tX, sy + rvy + tY, '#ffd43b', 3.5, 12);
    // 직각 표시
    const q = 12, ru = Math.sign(s.rv) || 1;
    const tu = [tX / (len([tX, tY, 0]) || 1), tY / (len([tX, tY, 0]) || 1)];
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(sx + ux * q * ru, sy + uy * q * ru); ctx.lineTo(sx + ux * q * ru + tu[0] * q, sy + uy * q * ru + tu[1] * q); ctx.lineTo(sx + tu[0] * q, sy + tu[1] * q); ctx.stroke();
    starDot(ctx, sx, sy, 6, s.color);
    label(ctx, s.ko, sx - 14, sy + 16, '#ffffff', 13, 'right');
    const v = (x, n) => show ? fx(x, n) + ' km/s' : '? km/s';
    label(ctx, `시선 속도 vr = ${vrKnown ? sgn(s.rv, 1) + ' km/s' + (p.done1 ? ' (탐구 1)' : '') : '?'}`, sx + rvx + ux * 14, sy + rvy + uy * 14 + 16, !vrKnown ? '#adb5bd' : s.rv > 0 ? '#ff8787' : '#74c0fc', 13, s.rv > 0 ? 'left' : 'right');
    const vtLeft = rvx >= 0; // 공간 속도 화살표와 겹치지 않도록 반대쪽에 표시
    label(ctx, `접선 속도 vt = ${v(s.vt, 1)}`, sx + tX + (vtLeft ? -10 : 10), sy + tY - 8, '#69db7c', 13, vtLeft ? 'right' : 'left');
    label(ctx, `공간 속도 v = ${show && vrKnown ? fx(s.v, 1) + ' km/s' : '? km/s'}`, sx + rvx + tX + (vtLeft ? 10 : -10), sy + rvy + tY - 8, '#ffd43b', 13, vtLeft ? 'left' : 'right');
    label(ctx, '※ 화살표 길이는 속도 크기에 비례 (거리와 별의 크기는 실제 비율이 아님)', W - 12, 16, '#8f9abb', 11, 'right');
  }

  // ---------- 요약 표 ----------
  function renderTable() {
    const c = con(), rv = state.reveal[state.key];
    let h = `<thead><tr><th>별</th><th>겉보기 등급</th><th>연주 시차(″)</th><th>거리(pc)</th><th>거리(광년)</th><th>고유 운동(″/년)</th><th>시선 속도(km/s)</th><th>접선 속도(km/s)</th><th>공간 속도(km/s)</th></tr></thead><tbody>`;
    c.stars.forEach((s, i) => {
      const p = prog(i);
      const cell = (mine, txt) => mine ? `<td class="calcd">${txt}</td>` : rv ? `<td>${txt}</td>` : '<td class="unk">?</td>';
      const k1 = !!p.done1, k2 = !!p.done2;
      const vrShow = k1 ? p.vrMine : s.rv;
      const vShow = k2 ? vFor(i) : s.v;
      h += `<tr class="${i === state.sel ? 'sel' : ''}"><td><span style="color:${s.color}">●</span> ${s.ko} <small style="color:var(--muted)">${s.bayer}</small></td>
        <td>${fx(s.vmag, 2)}</td><td>${fx(s.p, 5)}</td>
        ${cell(k2, fx(s.dist, 1))}${cell(k2, Math.round(s.dist * LY))}${cell(k2, fx(s.mu, 4))}
        ${cell(k1, sgn(vrShow, 1))}${cell(k2, fx(s.vt, 1))}${cell(k2, fx(vShow, 1))}</tr>`;
    });
    $('#sumTable').innerHTML = h + '</tbody>';
  }

  // ======================================================
  // 3D 렌더러
  // ======================================================
  function camBasis(c, cam) {
    const T = c.target, D = len(T);
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const dir = [sy * cp, sp, -cy * cp];
    const C = add(T, mul(dir, D));
    const f = mul(dir, -1);
    const r = unit(cross([0, 1, 0], f));
    const u = cross(f, r);
    return { C, f, r, u, D };
  }
  function draw3D(cv, cam, t, o) {
    const { ctx, W, H } = setup(cv);
    const c = con();
    const B = camBasis(c, cam);
    const toCam = (P) => { const v = sub(P, B.C); return [dot(v, B.r), dot(v, B.u), dot(v, B.f)]; };
    // 아주 가까운 별(시리우스·알타이르 등)이 잘리지 않도록 가장 가까운 별 거리에 맞춰 근평면을 정함
    const near = Math.min(B.D * 0.02, 0.3 * Math.min(...c.stars.map((s) => s.dist)));

    // 배경
    const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.7);
    g.addColorStop(0, '#0f1630'); g.addColorStop(1, '#060914');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    const yrs = o.years || 100000;
    const pts = c.stars.map((s) => posAt(s, t));
    const fit = [];
    pts.forEach((P) => fit.push(toCam(P)));
    if (o.ghost) c.stars.forEach((s) => fit.push(toCam(s.L0)));
    // 속도 화살표 끝은 화면 맞춤에 넣지 않음 (시리우스처럼 아주 가까운 별의 화살표가 화면을 과하게 축소시키지 않도록)
    const sunC = toCam([0, 0, 0]);
    if (o.fitSun !== false && sunC[2] > B.D * 0.3) fit.push(sunC);
    let mx = 1e-6, my = 1e-6;
    fit.forEach((q) => { if (q[2] > near) { mx = Math.max(mx, Math.abs(q[0] / q[2])); my = Math.max(my, Math.abs(q[1] / q[2])); } });
    const F = Math.min((W / 2 - 60) / mx, (H / 2 - 40) / my) * cam.zoom;
    const proj = (q) => [W / 2 + F * q[0] / q[2], H / 2 - F * q[1] / q[2]];
    const seg = (A, Bp) => {
      let a = toCam(A), b = toCam(Bp);
      if (a[2] < near && b[2] < near) return null;
      if (a[2] < near) { const k = (near - a[2]) / (b[2] - a[2]); a = add(a, mul(sub(b, a), k)); }
      if (b[2] < near) { const k = (near - b[2]) / (a[2] - b[2]); b = add(b, mul(sub(a, b), k)); }
      return [proj(a), proj(b)];
    };
    const line = (A, Bp, color, w = 1, dash) => {
      const sg = seg(A, Bp); if (!sg) return;
      ctx.strokeStyle = color; ctx.lineWidth = w; ctx.setLineDash(dash || []);
      ctx.beginPath(); ctx.moveTo(sg[0][0], sg[0][1]); ctx.lineTo(sg[1][0], sg[1][1]); ctx.stroke(); ctx.setLineDash([]);
    };
    const arr3 = (A, Bp, color, w) => {
      const sg = seg(A, Bp); if (!sg) return;
      arrow(ctx, sg[0][0], sg[0][1], sg[1][0], sg[1][1], color, w, 8);
    };

    // 시선 방향 축
    line([0, 0, 0], mul(c.target, 1.6), 'rgba(160,175,220,.25)', 1, [2, 6]);
    // 시선
    if (o.sight) pts.forEach((P) => line([0, 0, 0], P, 'rgba(170,185,230,.35)', 1, [4, 5]));
    // 현재 모습(유령)
    if (o.ghost && t !== 0) {
      c.lines.forEach(([a, b]) => line(c.stars[a].L0, c.stars[b].L0, 'rgba(180,190,230,.28)', 1, [3, 4]));
    }
    // 별자리 선
    c.lines.forEach(([a, b]) => line(pts[a], pts[b], 'rgba(120,170,255,.75)', 1.6));
    // 속도 화살표
    if (o.vel) c.stars.forEach((s, i) => {
      const P = pts[i];
      const uhat = unit(P);
      const Vd = mul(s.VL, yrs * PCYR);
      if (o.comp) {
        const rad = mul(uhat, dot(Vd, uhat));
        arr3(P, add(P, rad), s.rv > 0 ? '#ff6b6b' : '#4dabf7', 2);
        arr3(P, add(P, sub(Vd, rad)), '#51cf66', 2);
      }
      arr3(P, add(P, Vd), '#ffd43b', 2.4);
    });
    // 태양
    if (sunC[2] > near * 3) {
      const sp = proj(sunC);
      if (sp[0] > -50 && sp[0] < W + 50 && sp[1] > -50 && sp[1] < H + 50) {
        starDot(ctx, sp[0], sp[1], 6, '#ffd43b');
        label(ctx, '태양(지구)', sp[0], sp[1] + 18, '#ffe066', 12, 'center');
      }
    } else {
      label(ctx, '👁 지구(태양)에서 바라보는 중', 14, H - 16, '#ffe066', 12);
    }
    // 별 (먼 것부터)
    const order = c.stars.map((s, i) => ({ s, i, q: toCam(pts[i]) })).filter((e) => e.q[2] > near).sort((a, b) => b.q[2] - a.q[2]);
    order.forEach(({ s, i, q }) => {
      if (o.ghost && t !== 0) {
        const g0 = toCam(s.L0);
        if (g0[2] > near) { const p0 = proj(g0); ctx.strokeStyle = 'rgba(210,220,255,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p0[0], p0[1], 4, 0, Math.PI * 2); ctx.stroke(); }
      }
      const p = proj(q);
      const persp = Math.max(0.6, Math.min(1.8, B.D / q[2]));
      starDot(ctx, p[0], p[1], Math.max(2.5, magR(s.vmag) * 0.8 * persp), s.color);
      if (o.labels) {
        const d = len(pts[i]);
        label(ctx, `${s.ko} ${Math.round(d * LY)}광년`, p[0] + 10, p[1] - 10, '#e7ecff', 12);
      }
    });
    // 방위 표시
    const axis = (v, name, col) => {
      const dx = dot(v, B.r), dy = dot(v, B.u), L = Math.hypot(dx, dy);
      const ox = W - 100, oy = H - 50;
      if (L < 0.2) {
        ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ox, oy, 6, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(ox, oy, 1.8, 0, Math.PI * 2); ctx.fill();
        label(ctx, name + '(화면 안쪽) ', ox - 10, oy, col, 11, 'right');
        return;
      }
      arrow(ctx, ox, oy, ox + dx * 30, oy - dy * 30, col, 1.6, 6);
      label(ctx, name, ox + dx / L * 42, oy - dy / L * 42, col, 11, 'center');
    };
    axis([0, 1, 0], '북', '#adb5bd');
    axis([0, 0, 1], '멀어지는 쪽', '#ffa94d');
  }

  // 3D 드래그·휠
  function bind3D(cv, cam, redraw) {
    let drag = null;
    cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); cv.classList.add('grabbing'); tween = null; });
    cv.addEventListener('pointermove', (e) => {
      if (!drag) return;
      cam.yaw -= (e.clientX - drag.x) * 0.008;
      cam.pitch = Math.max(-1.5, Math.min(1.5, cam.pitch + (e.clientY - drag.y) * 0.008));
      drag = { x: e.clientX, y: e.clientY }; redraw();
    });
    const end = () => { drag = null; cv.classList.remove('grabbing'); };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      cam.zoom = Math.max(0.3, Math.min(6, cam.zoom * Math.exp(-e.deltaY * 0.0012)));
      redraw();
    }, { passive: false });
  }
  let tween = null;
  function animateCam(cam, yaw, pitch, redraw) {
    const y0 = cam.yaw, p0 = cam.pitch, z0 = cam.zoom, t0 = performance.now();
    let dy = yaw - y0; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    const me = {}; tween = me;
    const step = (now) => {
      if (tween !== me) return;
      const k = Math.min(1, (now - t0) / 700), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      cam.yaw = y0 + dy * e; cam.pitch = p0 + (pitch - p0) * e; cam.zoom = z0 + (1 - z0) * e;
      redraw();
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function drawStep3() {
    draw3D($('#c3d'), state.cam3, 0, { ...state.o3, ghost: false });
  }
  function renderBars() {
    const c = con();
    const max = Math.max(...c.stars.map((s) => s.dist));
    const sorted = c.stars.slice().sort((a, b) => a.dist - b.dist);
    $('#distBars').innerHTML = sorted.map((s) => `
      <div class="bar"><span>${s.ko}</span>
        <div class="track"><div class="fill" style="width:${(s.dist / max * 100).toFixed(1)}%;background:${s.color};box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)"></div></div>
        <span class="num">${fx(s.dist, 1)} pc · 약 ${Math.round(s.dist * LY).toLocaleString('ko-KR')}광년</span></div>`).join('');
  }

  // ======================================================
  // 탐구 4 · 천구
  // ======================================================
  function drawSky() {
    const cv = $('#skyCanvas');
    const { ctx, W, H } = setup(cv);
    const c = con(), t = state.t;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#081028'); g.addColorStop(1, '#050812');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // 평사 투영(stereographic): 수십 도 이상 움직이는 별(아크투루스·시리우스 등)도 모양이 덜 일그러지게 표시
    const gn = (L) => {
      const r = len(L), x = L[0] / r, y = L[1] / r, z = L[2] / r;
      if (z < -0.85) return null;
      const k = 2 / (1 + z);
      return [k * x, k * y];
    };
    const sky = (s, tt) => gn(c.skyLoc(posEq(s, tt)));
    const fitS = (list) => {
      let mx = 1e-6, my = 1e-6;
      list.forEach((q) => { if (q) { mx = Math.max(mx, Math.abs(q[0])); my = Math.max(my, Math.abs(q[1])); } });
      return Math.min((W / 2 - 50) / mx, (H / 2 - 50) / my);
    };
    const fixedPts = [];
    [-50000, -25000, 0, 25000, 50000].forEach((tt) => c.stars.forEach((s) => fixedPts.push(sky(s, tt))));
    const curPts = c.stars.map((s) => sky(s, t));
    const S = Math.min(fitS(fixedPts), fitS(curPts.concat(c.stars.map((s) => sky(s, 0)))));
    const P = (q) => [W / 2 + S * q[0], H / 2 - S * q[1]];

    // 적경·적위 격자
    const gridLine = (fn, from, to, stepv) => {
      ctx.beginPath(); let pen = false; const out = [];
      for (let v = from; v <= to + 1e-9; v += stepv) {
        const q = gn(c.skyLoc(fn(v)));
        if (!q || Math.abs(q[0]) > 4 || Math.abs(q[1]) > 4) { pen = false; continue; }
        const p = P(q); out.push(p);
        if (pen) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
        pen = true;
      }
      ctx.stroke(); return out;
    };
    const sph = (ra, dec) => [Math.cos(dec * D2R) * Math.cos(ra * D2R), Math.cos(dec * D2R) * Math.sin(ra * D2R), Math.sin(dec * D2R)];
    ctx.strokeStyle = 'rgba(140,160,210,.18)'; ctx.lineWidth = 1;
    ctx.font = '11px Pretendard, sans-serif';
    for (let dec = -80; dec <= 80; dec += 10) {
      const pts = gridLine((ra) => sph(ra, dec), 0, 360, 0.5).filter((p) => p[0] > 4 && p[0] < W - 4 && p[1] > 10 && p[1] < H - 10);
      if (pts.length) { const p = pts.reduce((a, b) => (a[0] > b[0] ? a : b)); label(ctx, (dec > 0 ? '+' : '') + dec + '°', p[0] - 4, p[1] - 8, 'rgba(170,185,225,.7)', 11, 'right'); }
    }
    for (let ra = 0; ra < 360; ra += 15) {
      const pts = gridLine((dec) => sph(ra, dec), -88, 88, 0.5).filter((p) => p[0] > 10 && p[0] < W - 10 && p[1] > 4 && p[1] < H - 4);
      if (pts.length) { const p = pts.reduce((a, b) => (a[1] > b[1] ? a : b)); label(ctx, (ra / 15) + 'h', p[0] + 4, p[1] - 8, 'rgba(170,185,225,.7)', 11, 'left'); }
    }

    // 현재 모습 겹쳐 보기
    const now = c.stars.map((s) => sky(s, 0));
    if (state.o4.ghost && t !== 0) {
      ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(200,210,240,.4)'; ctx.lineWidth = 1.2;
      c.lines.forEach(([a, b]) => { const A = P(now[a]), Bp = P(now[b]); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(Bp[0], Bp[1]); ctx.stroke(); });
      ctx.setLineDash([]);
      now.forEach((q) => { const p = P(q); ctx.strokeStyle = 'rgba(210,220,255,.55)'; ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, Math.PI * 2); ctx.stroke(); });
    }
    // 이동 경로
    if (state.o4.trail && t !== 0) {
      c.stars.forEach((s) => {
        ctx.strokeStyle = s.color + '99'; ctx.lineWidth = 1.5; ctx.beginPath();
        for (let k = 0; k <= 40; k++) { const q = sky(s, t * k / 40); if (!q) continue; const p = P(q); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
        ctx.stroke();
      });
    }
    // 현재 시각 별자리
    ctx.strokeStyle = 'rgba(120,170,255,.85)'; ctx.lineWidth = 1.8;
    c.lines.forEach(([a, b]) => { if (!curPts[a] || !curPts[b]) return; const A = P(curPts[a]), Bp = P(curPts[b]); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(Bp[0], Bp[1]); ctx.stroke(); });
    c.stars.forEach((s, i) => {
      if (!curPts[i]) return;
      const p = P(curPts[i]);
      starDot(ctx, p[0], p[1], magR(magAt(s, t)), s.color);
      if (state.o4.labels) label(ctx, s.ko, p[0] + 9, p[1] - 10, '#e7ecff', 12);
    });

    // 정보
    label(ctx, `${c.name} · ${fmtT(t)}`, 16, 22, '#ffffff', 16);
    // 나침반
    const ox = W - 40, oy = H - 44;
    arrow(ctx, ox, oy, ox, oy - 26, '#ced4da', 1.5, 6); label(ctx, 'N', ox, oy - 34, '#ced4da', 11, 'center');
    arrow(ctx, ox, oy, ox - 26, oy, '#ced4da', 1.5, 6); label(ctx, 'E', ox - 34, oy, '#ced4da', 11, 'center');
    // 각도 막대
    const barLen = (d) => S * 2 * Math.tan(d * D2R / 2); // 평사 투영 중심 부근의 각도 길이
    const deg = barLen(10) > W * 0.35 ? 5 : barLen(10) < 40 ? (barLen(20) < 40 ? 30 : 20) : 10;
    const bl = barLen(deg);
    ctx.strokeStyle = '#ced4da'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(16, H - 20); ctx.lineTo(16 + bl, H - 20); ctx.moveTo(16, H - 25); ctx.lineTo(16, H - 15); ctx.moveTo(16 + bl, H - 25); ctx.lineTo(16 + bl, H - 15); ctx.stroke();
    label(ctx, deg + '°', 16 + bl / 2, H - 32, '#ced4da', 11, 'center');
  }

  function drawMini() {
    draw3D($('#c3dMini'), state.cam4, state.t, { sight: true, vel: false, comp: false, labels: state.o4.labels, ghost: state.o4.ghost, fitSun: false });
  }
  function drawStep4() {
    drawSky();
    drawMini();
    $('#tLabel').textContent = fmtT(state.t);
    $('#tSlider').value = state.t;
    renderTTable();
  }
  function renderTTable() {
    const c = con(), t = state.t;
    const head = t === 0 ? '현재' : fmtT(t);
    let h = `<thead><tr><th>별</th><th>거리(광년) 현재</th><th>거리(광년) ${head}</th><th>겉보기 등급 현재</th><th>겉보기 등급 ${head}</th><th>밝기 변화</th><th>천구상 이동 각도</th></tr></thead><tbody>`;
    c.stars.forEach((s) => {
      const d1 = len(posAt(s, t)), m1 = magAt(s, t), dm = m1 - s.vmag;
      const br = Math.abs(dm) < 0.005 ? '—' : dm < 0 ? '<span style="color:var(--ok)">밝아짐</span>' : '<span style="color:var(--bad)">어두워짐</span>';
      h += `<tr><td><span style="color:${s.color}">●</span> ${s.ko}</td><td>${Math.round(s.dist * LY)}</td><td>${Math.round(d1 * LY)}</td><td>${fx(s.vmag, 2)}</td><td>${fx(m1, 2)}</td><td>${br}</td><td>${fx(angMoved(s, t), 2)}°</td></tr>`;
    });
    $('#tTable').innerHTML = h + '</tbody>';
  }

  // 재생
  let lastFrame = 0;
  function play() {
    if (!state.playing) return;
    const now = performance.now();
    const dt = Math.min(50, now - (lastFrame || now)); lastFrame = now;
    state.t = Math.round(state.t + dt * 36); // 약 3.6만 년/초
    if (state.t >= 200000) { state.t = 200000; stopPlay(); }
    drawStep4();
    if (state.playing) requestAnimationFrame(play);
  }
  function stopPlay() { state.playing = false; $('#playBtn').textContent = '▶ 재생'; }

  // ======================================================
  // 정리
  // ======================================================
  const SPECIFIC = {
    dipper: {
      q4: '❓ 10만 년 후 북두칠성의 국자 모양은 어떻게 달라지나요? 다른 별들과 반대 방향으로 움직이는 별 2개를 찾아보세요.',
      q: '북두칠성의 7개 별 가운데 다른 별들과 반대 방향으로 움직이는 두 별은 무엇인가? 나머지 5개 별이 비슷한 거리에서 같은 방향으로 움직인다는 것은 무엇을 뜻할까?',
      a: '두베(국자 끝)와 알카이드(손잡이 끝)는 서쪽으로, 나머지 5개 별(메라크·페크다·메그레즈·알리오트·미자르)은 동쪽으로 움직인다. 5개 별은 거리(약 80광년)와 공간 속도가 거의 같아 함께 이동하는 별의 무리(큰곰자리 운동성단)로, 같은 성운에서 함께 태어난 것으로 여겨진다. 그래서 10만 년 후에는 국자의 양 끝이 반대로 벌어져 지금과 다른 모양이 된다.',
      groupNote: ' (다만 북두칠성의 5개 별은 실제로 함께 움직이는 무리이다.)',
    },
    leo: {
      q4: '❓ 10만 년 후 사자의 머리(낫 모양)와 꼬리 중 어느 쪽이 더 크게 일그러지나요? 반대 방향으로 움직이는 별들을 찾아보세요.',
      q: '사자자리에서 천구상 위치가 가장 빠르게 변하는 별과 거의 변하지 않는 별은 무엇이며, 그 까닭은 무엇일까?',
      a: '가장 빠른 별은 꼬리의 데네볼라(약 36광년, 고유 운동 약 0.51″/년)로 10만 년 동안 약 14° 움직인다. 머리의 알기에바도 약 10° 움직이는데, 데네볼라·레굴루스와 달리 동쪽으로 움직인다. 반면 η(에타)는 약 1300광년으로 매우 멀어 거의 움직이지 않는다. 가까울수록, 접선 속도가 클수록 고유 운동이 크므로 별마다 이동량과 방향이 달라 사자의 모양이 일그러진다.',
    },
    springTri: {
      q4: '❓ 10만 년 후 봄철 대삼각형은 여전히 삼각형 모양일까요? 가장 많이 움직인 별과 그 별의 접선 속도를 표에서 확인해 보세요.',
      q: '봄철 대삼각형의 아크투루스는 다른 별보다 훨씬 빠르게 천구상을 움직인다. 그 까닭을 거리와 접선 속도로 설명하시오.',
      a: '아크투루스는 약 37광년으로 가깝고 접선 속도가 약 120 km/s로 매우 크다(태양 주변 대부분의 별보다 몇 배 빠름). 그래서 고유 운동이 1년에 약 2.3″로 매우 커서 10만 년 동안 약 50°나 움직이므로 삼각형이 크게 무너진다. 반면 스피카는 약 250광년으로 멀고 접선 속도도 작아 거의 제자리에 있다.',
    },
    summerTri: {
      q4: '❓ 10만 년 후 여름철 대삼각형에서 거의 움직이지 않는 별은 무엇인가요? 탐구 3의 3D 화면에서 그 별의 거리를 확인해 보세요.',
      q: '여름철 대삼각형에서 데네브만 위치가 거의 변하지 않는 까닭은 무엇일까? 또 데네브가 그렇게 먼데도 밝게 보인다는 것은 무엇을 뜻할까?',
      a: '베가(약 25광년)와 알타이르(약 17광년)는 가까워 10만 년 동안 각각 약 12°, 34° 움직이지만, 데네브는 약 2600광년으로 100배 이상 멀어 고유 운동이 거의 0이다. 그래서 삼각형은 데네브를 꼭짓점으로 두고 다른 두 별이 움직여 모양이 바뀐다. 데네브는 매우 먼데도 1등급 정도로 밝게 보이므로 실제로는 태양보다 수만 배 이상 밝은 초거성이다. 또 알타이르는 시선 속도가 −이므로 앞으로 약 14만 년 동안 지구에 가까워지며 더 밝아진다.',
    },
    cygnus: {
      q4: '❓ 10만 년 후 백조의 날개 끝 별 하나만 크게 벗어납니다. 어느 별이며 왜 그럴까요?',
      q: '백조자리(북십자)의 별 가운데 기에나(ε Cyg)만 크게 움직이는 까닭은 무엇일까?',
      a: '기에나는 약 73광년으로 백조자리 별 중 가장 가깝고 접선 속도도 약 50 km/s로 커서 고유 운동이 약 0.49″/년이다. 10만 년 동안 약 14° 움직여 십자 모양의 한쪽 날개가 벗어난다. 데네브(약 2600광년)와 사드르(약 1800광년)는 매우 멀어 거의 움직이지 않는다.',
    },
    scorpius: {
      q4: '❓ 10만 년 후 전갈의 머리·몸통 별들은 함께 움직이는데 꼬리 쪽 일부 별만 따로 움직입니다. 어떤 별들인가요?',
      q: '전갈자리의 머리와 몸통 별 대부분(아크라브·드슈바·안타레스 등)이 비슷한 거리에서 같은 방향으로 움직이는 것은 무엇을 뜻할까? 다르게 움직이는 별은 무엇인가?',
      a: '머리와 몸통의 별들은 대부분 약 400~700광년 거리에서 비슷한 방향·속도로 움직인다. 이들은 같은 성운에서 함께 태어난 젊고 뜨거운 별들의 무리(전갈-센타우루스 성협)에 속하기 때문이다. 반면 꼬리 쪽의 ε(약 65광년)와 η(약 73광년)는 훨씬 가까운 앞쪽 별이라 고유 운동이 커서 10만 년 동안 각각 약 18°, 9° 움직이며 꼬리 모양을 바꾼다.',
      groupNote: ' (다만 전갈자리 머리·몸통의 여러 별은 실제로 함께 태어나 함께 움직이는 별의 무리이다.)',
    },
    pegasus: {
      q4: '❓ 10만 년 후 가을철 대사각형은 어떻게 찌그러지나요? 많이 움직인 별 2개와 거의 움직이지 않은 별을 찾아보세요.',
      q: '가을철 대사각형의 네 별 중 크게 움직이는 별과 거의 움직이지 않는 별은 무엇이며, 사각형 모양은 어떻게 달라질까?',
      a: '쉐아트(약 200광년, 접선 속도 약 66 km/s)와 알페라츠(약 97광년)가 10만 년 동안 각각 약 6° 움직인다. 쉐아트는 북동쪽, 알페라츠는 남동쪽으로 움직여 사각형의 윗변이 비틀린다. 알게니브는 약 390광년으로 멀고 접선 속도도 작아 거의 움직이지 않는다. (알페라츠는 안드로메다자리의 별이지만 사각형의 한 꼭짓점이다.)',
    },
    winterTri: {
      q4: '❓ 10만 년 후 겨울철 대삼각형은 어떻게 변하나요? 시리우스·프로키온과 베텔게우스의 거리를 비교해 보세요.',
      q: '겨울철 대삼각형에서 시리우스와 프로키온은 크게 움직이지만 베텔게우스는 거의 움직이지 않는다. 그 까닭은 무엇일까?',
      a: '시리우스(약 8.6광년)와 프로키온(약 11광년)은 태양에 매우 가까운 별이라 접선 속도가 약 17~21 km/s로 크지 않아도 고유 운동이 1년에 약 1.3″나 된다. 10만 년 동안 각각 약 40°, 34° 움직여 삼각형이 완전히 다른 모양이 된다. 베텔게우스는 약 550광년으로 멀어 거의 그대로이다. 또 시리우스는 시선 속도가 −이므로 앞으로 약 4~5만 년 동안 가까워지다가(약 8광년) 그 뒤 다시 멀어진다.',
    },
    cassiopeia: {
      q4: '❓ 10만 년 후 W 모양에서 가장 크게 위치가 바뀐 별은 무엇인가요? 표에서 그 별의 거리와 접선 속도를 확인해 보세요.',
      q: '카시오페이아자리에서 천구상 위치가 가장 빠르게 변하는 별은 무엇이며, 그 까닭은 무엇일까?',
      a: '카프(β Cas)이다. 카프는 약 55광년으로 다섯 별 가운데 가장 가깝고 접선 속도도 커서 고유 운동이 1년에 약 0.55″로 가장 크다. 반면 나비(γ Cas)는 약 550광년으로 멀어 거의 움직이지 않는다. 그래서 W 모양의 한쪽 끝(카프)이 크게 벗어나 모양이 달라진다.',
    },
    orion: {
      q4: '❓ 10만 년이 지나도 오리온자리의 모양이 거의 그대로인 까닭은 무엇일까요? 북두칠성과 비교해 보세요.',
      q: '오리온자리는 북두칠성이나 카시오페이아자리보다 10만 년 후의 모양 변화가 작다. 그 까닭을 거리와 접선 속도를 들어 설명하시오.',
      a: '오리온자리의 별들은 수백~수천 광년으로 매우 멀고, 대부분 시선 방향(멀어지는 쪽)으로 움직이며 접선 속도가 작다. 고유 운동은 μ = v<sub>t</sub> / (4.74d)이므로 거리가 멀고 접선 속도가 작을수록 천구상에서 거의 움직이지 않는다. 대신 시선 속도가 + 이므로 모든 별이 조금씩 멀어져 어두워진다.',
    },
  };

  function renderQA() {
    const c = con(), st = c.stars;
    const by = (f, dir) => st.slice().sort((a, b) => dir * (f(a) - f(b)))[0];
    const maxV = by((s) => s.v, -1), minV = by((s) => s.v, 1);
    const maxMu = by((s) => s.mu, -1), minMu = by((s) => s.mu, 1);
    const near = by((s) => s.dist, 1), far = by((s) => s.dist, -1);
    const sp = SPECIFIC[state.key];
    const arcmin2000 = maxMu.mu * 2000 / 60;
    const qs = [
      {
        q: `탐구 2의 표에서 공간 속도가 가장 큰 별과 가장 작은 별은? 공간 속도가 크면 천구상에서도 반드시 빨리 움직일까?`,
        a: `공간 속도가 가장 큰 별은 ${maxV.ko}(${fx(maxV.v, 1)} km/s), 가장 작은 별은 ${minV.ko}(${fx(minV.v, 1)} km/s)이다. 그러나 천구상의 움직임(고유 운동)은 공간 속도 가운데 <b>접선 속도</b>만으로 생기고, 같은 접선 속도라도 <b>거리가 멀수록 작게</b> 보인다(μ = v<sub>t</sub>/4.74d). 그래서 공간 속도와 고유 운동의 순서는 다를 수 있다. 이 별자리에서 고유 운동이 가장 큰 별은 ${maxMu.ko}(${fx(maxMu.mu, 3)}″/년), 가장 작은 별은 ${minMu.ko}(${fx(minMu.mu, 4)}″/년)이다.`,
      },
      {
        q: '탐구 3에서 별자리를 옆에서 보았을 때, 별자리를 이루는 별들은 실제로 가까이 모여 있었는가?',
        a: `그렇지 않다. 가장 가까운 ${near.ko}는 약 ${Math.round(near.dist * LY)}광년, 가장 먼 ${far.ko}는 약 ${Math.round(far.dist * LY).toLocaleString('ko-KR')}광년으로 약 ${fx(far.dist / near.dist, 1)}배 차이가 난다. 별자리는 지구에서 바라본 방향이 비슷한 별들을 이어 놓은 것일 뿐, 공간에서 하나의 집단을 이루는 것은 아니다.${sp.groupNote || ''}`,
      },
      { q: sp.q, a: sp.a },
      {
        q: '먼 미래에 별자리 모양이 달라지는 까닭을 ‘공간 속도’와 ‘거리’라는 낱말을 넣어 설명하시오.',
        a: '별자리를 이루는 별들은 지구로부터의 거리와 공간 속도(크기와 방향)가 서로 다르다. 공간 속도 중 접선 속도 성분 때문에 별의 천구상 위치가 조금씩 변하는데(고유 운동), 별마다 이동 방향과 빠르기가 다르고 가까운 별일수록 더 크게 움직여 보인다. 이런 차이가 수만~수십만 년 동안 쌓이면 별들 사이의 상대적 위치가 바뀌어 별자리 모양이 달라진다.',
      },
      {
        q: '인류가 수천 년 동안 거의 같은 모양의 별자리를 볼 수 있었던 까닭은 무엇일까?',
        a: arcmin2000 < 20
          ? `별들이 매우 멀리 있어서 고유 운동이 1년에 1″(1°의 1/3600)보다 훨씬 작기 때문이다. 이 별자리에서 가장 빠른 ${maxMu.ko}도 2000년 동안 약 ${fx(arcmin2000, 1)}′(보름달 지름 약 30′의 ${fx(arcmin2000 / 30 * 100, 0)}% 정도)만 움직이므로 맨눈으로는 변화를 알아채기 어렵다.`
          : `대부분의 별은 매우 멀리 있어 고유 운동이 1년에 1″(1°의 1/3600)보다 훨씬 작기 때문이다. 다만 ${maxMu.ko}처럼 가깝고 빠른 별은 2000년 동안 약 ${fx(arcmin2000, 0)}′(보름달 지름 약 30′의 ${fx(arcmin2000 / 30, 1)}배)나 움직인다. 실제로 핼리는 1718년에 고대 그리스의 별 위치 기록과 비교해 시리우스·아크투루스 등의 위치가 달라진 것을 발견했는데, 이것이 고유 운동의 첫 발견이다. 그래도 별자리 전체의 모양은 수천 년 동안 거의 같게 보인다.`,
      },
    ];
    $('#qaList').innerHTML = qs.map((x, i) => `
      <div class="qa"><div class="qq">Q${i + 1}. ${x.q}</div>
        <textarea placeholder="나의 생각을 적어 보세요."></textarea>
        <div class="toolbar" style="margin:8px 0 0"><button class="btn small" data-ans="${i}">예시 답안 보기</button></div>
        <div class="ans" id="ans${i}">${x.a}</div></div>`).join('');
    $$('[data-ans]').forEach((b) => b.addEventListener('click', () => {
      const el = $('#ans' + b.dataset.ans); el.classList.toggle('on');
      b.textContent = el.classList.contains('on') ? '예시 답안 숨기기' : '예시 답안 보기';
    }));
    $('#q4').innerHTML = sp.q4;
    $('#teacherNote').innerHTML = `<b class="h">교사용 해설 · 운영 안내 (50분 기준)</b>
      <ol style="margin:4px 0 8px;padding-left:20px">
        <li><b>도입(5분)</b> — 북두칠성 사진을 보여 주며 “10만 년 후에도 이 모양일까?”를 묻고 예상을 적게 합니다.</li>
        <li><b>탐구 1(10분)</b> — 모둠별로 별을 나누어 Hα 흡수선의 편이를 읽고 시선 속도를 구합니다. 전체 스펙트럼에서는 편이가 거의 보이지 않는다는 점을 강조합니다.</li>
        <li><b>탐구 2(12분)</b> — 연주 시차 → 거리, 고유 운동 → 접선 속도, 두 속도를 합쳐 공간 속도를 구하고 표를 채웁니다. 남는 별은 ‘모든 별의 계산 결과 채우기’로 채울 수 있습니다.</li>
        <li><b>탐구 3(8분)</b> — 지구 시점에서 옆 시점으로 돌려 별자리의 실제 거리 분포를 확인합니다.</li>
        <li><b>탐구 4(10분)</b> — 10만 년 전/후의 모습을 비교합니다. 모둠마다 봄·여름·가을·겨울 별자리를 하나씩 맡아 결과를 발표하게 하면, ‘가까운 별이 많은 별자리(봄철·겨울철 대삼각형, 여름철 대삼각형)는 크게 변하고, 먼 별로 이루어진 별자리(오리온·전갈자리)는 거의 변하지 않는다’는 일반화를 이끌어 낼 수 있습니다.</li>
        <li><b>정리(5분)</b> — Q4를 중심으로 ‘공간 속도·거리·고유 운동’의 관계를 정리합니다.</li>
      </ol>
      <b class="h">지도상 유의점</b>
      · 미래 위치는 태양에 대한 별의 상대 속도가 일정하다고 보고 3차원 직선 운동으로 계산했습니다(세차 운동·은하 회전 제외).<br>
      · 고유 운동의 적경 성분은 μ<sub>α</sub>cosδ 값(천구상 실제 각도)을 사용했으므로 μ = √(μ<sub>α</sub>² + μ<sub>δ</sub>²)로 바로 합칠 수 있습니다.<br>
      · 오리온자리 벨트 별, 데네브·사드르처럼 먼 별은 연주 시차 측정 오차가 커서 거리 값이 자료마다 다를 수 있습니다(데네브는 최근 연구값 약 2600광년 사용).<br>
      · 아크투루스·시리우스처럼 수십 도 움직이는 별이 있어 천구 화면은 평사 투영으로 그렸고, 별이 화면 밖으로 나가면 화면이 자동으로 넓어집니다.<br>
      · 탐구 1의 Δλ는 0.001 nm 단위로 읽으므로, 계산한 v<sub>r</sub>가 자료값과 ±0.5 km/s 정도 차이 나는 것은 정답으로 처리합니다.`;
  }

  // ======================================================
  // 화면 구성 · 이벤트
  // ======================================================
  function renderChooser() {
    const wrap = $('#chooser');
    wrap.innerHTML = '';
    const rows = {};
    ['봄', '여름', '가을', '겨울'].forEach((sn) => {
      const row = document.createElement('div');
      row.className = 'season';
      row.dataset.season = sn;
      row.innerHTML = `<span class="sname">${sn}</span>`;
      wrap.appendChild(row); rows[sn] = row;
    });
    Object.entries(CONS).forEach(([k, c]) => {
      const box = rows[c.season];
      const b = document.createElement('button');
      b.className = 'chip' + (k === state.key ? ' on' : '');
      b.innerHTML = `${c.name}<small>${c.sub}</small>`;
      b.addEventListener('click', () => {
        if (state.key === k) return;
        state.key = k; state.sel = 0; stopPlay(); state.t = 0;
        state.cam3 = { yaw: 0, pitch: 0, zoom: 1 };
        state.cam4 = { yaw: 0.75, pitch: 0.3, zoom: 1 };
        renderChooser(); renderAll();
      });
      box.appendChild(b);
    });
  }
  function renderLists() {
    ['#list1', '#list2'].forEach((id, li) => {
      const box = $(id);
      box.innerHTML = '';
      con().stars.forEach((s, i) => {
        const p = prog(i);
        const b = document.createElement('button');
        b.className = (i === state.sel ? 'on ' : '') + ((li === 0 ? p.done1 : p.done2) ? 'done' : '');
        const vrTag = li === 1 && p.done1 && !p.done2 ? ' <small class="calcd" title="탐구 1에서 시선 속도를 구함">v<sub>r</sub>✓</small>' : '';
        b.innerHTML = `<span class="dot" style="background:${s.color}"></span>${s.ko} <small style="color:var(--muted)">${s.bayer}</small>${vrTag}`;
        b.addEventListener('click', () => { selectStar(i); });
        box.appendChild(b);
      });
    });
  }
  function selectStar(i) {
    state.sel = i;
    const p = prog(i);
    $('#inDl').value = p.dlIn || ''; $('#inVr').value = p.vrIn || '';
    ['inD', 'inMu', 'inVt', 'inV'].forEach((id, k) => { $('#' + id).value = p.in2 ? p.in2[k] : ''; });
    $$('.calc input').forEach((el) => { el.className = ''; });
    $('#fbVr').className = 'fb'; $('#fbVt').className = 'fb';
    if (p.done1) { $('#fbVr').className = 'fb ok'; $('#fbVr').innerHTML = `측정 완료 — ${star().ko}의 시선 속도 ${sgn(p.vrMine, 1)} km/s (탐구 2에서 이어서 사용)`; }
    if (p.done2) { $('#fbVt').className = 'fb ok'; $('#fbVt').innerHTML = `계산 완료 — ${star().ko}의 공간 속도 ${fx(vFor(i), 1)} km/s`; }
    else if (!p.done1 && !state.reveal[state.key]) {
      $('#fbVt').className = 'fb info';
      $('#fbVt').innerHTML = `${star().ko}의 시선 속도를 아직 구하지 않았습니다. ①~③(거리·고유 운동·접선 속도)은 먼저 계산할 수 있고, ④ 공간 속도는 탐구 1에서 시선 속도를 구한 뒤 계산할 수 있습니다.`;
    }
    state.cursor = 656.330;
    renderLists(); renderGiven2(); renderTable(); drawActive();
  }
  function drawActive() {
    if (state.step === 0) drawSpectrum();
    else if (state.step === 1) drawVec();
    else if (state.step === 2) drawStep3();
    else if (state.step === 3) drawStep4();
  }
  function renderAll() {
    selectStar(0);
    renderBars(); renderQA();
  }
  function setStep(n) {
    state.step = n;
    $$('#steps button').forEach((b) => b.classList.toggle('on', +b.dataset.step === n));
    $$('.panel').forEach((p) => p.classList.toggle('on', +p.dataset.panel === n));
    if (n !== 3) stopPlay();
    if (n === 4) renderQA();
    requestAnimationFrame(drawActive);
  }

  $$('#steps button').forEach((b) => b.addEventListener('click', () => setStep(+b.dataset.step)));
  $('#chkVr').addEventListener('click', check1);
  $('#chkVt').addEventListener('click', check2);
  ['#inDl', '#inVr'].forEach((id) => $(id).addEventListener('keydown', (e) => { if (e.key === 'Enter') check1(); }));
  ['#inD', '#inMu', '#inVt', '#inV'].forEach((id) => $(id).addEventListener('keydown', (e) => { if (e.key === 'Enter') check2(); }));
  $$('[data-hint]').forEach((b) => b.addEventListener('click', () => $('#' + b.dataset.hint).classList.toggle('on')));
  $('#revealAll').addEventListener('click', () => { state.reveal[state.key] = true; selectStar(state.sel); });
  // 탐구 사이 이동 버튼 (피드백 안의 ‘탐구 2로 이어서 계산하기’ 등)
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-goto]');
    if (!b) return;
    setStep(+b.dataset.goto);
    document.getElementById('steps').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // 탐구 3
  const VIEWS = { earth: [0, 0], side: [Math.PI / 2, 0.12], top: [0.0, 1.5] };
  $$('[data-view]').forEach((b) => b.addEventListener('click', () => {
    const v = VIEWS[b.dataset.view]; animateCam(state.cam3, v[0], v[1], drawStep3);
  }));
  [['#o3sight', 'sight'], ['#o3vel', 'vel'], ['#o3comp', 'comp'], ['#o3lab', 'labels']].forEach(([id, k]) =>
    $(id).addEventListener('change', (e) => { state.o3[k] = e.target.checked; drawStep3(); }));
  $('#o3years').addEventListener('change', (e) => { state.o3.years = +e.target.value; drawStep3(); });
  bind3D($('#c3d'), { get yaw() { return state.cam3.yaw; }, set yaw(v) { state.cam3.yaw = v; }, get pitch() { return state.cam3.pitch; }, set pitch(v) { state.cam3.pitch = v; }, get zoom() { return state.cam3.zoom; }, set zoom(v) { state.cam3.zoom = v; } }, drawStep3);

  // 탐구 4
  $('#tSlider').addEventListener('input', (e) => { stopPlay(); state.t = +e.target.value; drawStep4(); });
  $$('[data-t]').forEach((b) => b.addEventListener('click', () => { stopPlay(); state.t = +b.dataset.t; drawStep4(); }));
  $('#playBtn').addEventListener('click', () => {
    if (state.playing) { stopPlay(); return; }
    if (state.t >= 200000) state.t = 0;
    state.playing = true; lastFrame = 0; $('#playBtn').textContent = '❚❚ 멈춤';
    requestAnimationFrame(play);
  });
  [['#o4ghost', 'ghost'], ['#o4trail', 'trail'], ['#o4lab', 'labels']].forEach(([id, k]) =>
    $(id).addEventListener('change', (e) => { state.o4[k] = e.target.checked; drawStep4(); }));
  bind3D($('#c3dMini'), { get yaw() { return state.cam4.yaw; }, set yaw(v) { state.cam4.yaw = v; }, get pitch() { return state.cam4.pitch; }, set pitch(v) { state.cam4.pitch = v; }, get zoom() { return state.cam4.zoom; }, set zoom(v) { state.cam4.zoom = v; } }, drawMini);

  // 화면 테마
  const themeBtn = $('#themeBtn');
  const applyTheme = (t) => { document.documentElement.dataset.theme = t; themeBtn.textContent = t === 'dark' ? '☀️ 밝은 화면' : '🌙 어두운 화면'; };
  applyTheme(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  themeBtn.addEventListener('click', () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));

  let rz = 0;
  window.addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(drawActive); });

  renderChooser();
  renderAll();
  setStep(0);

  // [HoHo earth 홈페이지 추가] 결과 학습지 인쇄(report.js)가 탐구 결과를 읽을 수 있도록 공개 — 시뮬레이션 동작은 바뀌지 않음
  window.__CONST_SIM = { state, CONS, con, prog, vrFor, vFor, fx, sgn, fmtT, LY, angMoved, magAt, posAt };
})();

