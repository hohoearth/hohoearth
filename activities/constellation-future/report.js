/* =====================================================================
   HoHo earth 추가 기능 (시뮬레이션 동작은 그대로)
   - 학번·이름·일시와 '정리' 답변을 이 브라우저에 저장
     (정리 화면은 탭을 바꿀 때마다 새로 그려지므로, 적은 답을 별자리별로 기억해 다시 채움)
   - [결과 학습지 인쇄 / PDF]: 탐구 결과로 A4 학습지를 만들어 인쇄
   ===================================================================== */
(function () {
  var SIM = window.__CONST_SIM;
  var g = function (id) { return document.getElementById(id); };
  var KEY = 'hohoearth_constellation_sim_v1';
  var data = { info: {}, ans: {} };
  try { data = JSON.parse(localStorage.getItem(KEY) || 'null') || data; } catch (e) {}
  data.info = data.info || {}; data.ans = data.ans || {};
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function save(say) {
    ['wsId', 'wsName', 'wsDate'].forEach(function (k) { data.info[k] = g(k).value; });
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
    if (say) alert('학번·이름과 정리 답변을 이 브라우저에 임시 저장했습니다.');
  }

  /* 학번·이름·일시 */
  var now = new Date();
  g('wsDate').value = now.getFullYear() + '.' + (now.getMonth() + 1) + '.' + now.getDate();
  ['wsId', 'wsName'].forEach(function (k) { if (data.info[k]) g(k).value = data.info[k]; });
  var t = 0;
  function later() { clearTimeout(t); t = setTimeout(function () { save(false); }, 500); }
  ['wsId', 'wsName', 'wsDate'].forEach(function (k) { g(k).addEventListener('input', later); });

  /* 정리 답변: 별자리별로 기억하고, 정리 화면이 새로 그려지면 다시 채움 */
  var qa = g('qaList');
  function curKey() { return SIM ? SIM.state.key : 'x'; }
  function restore() {
    var a = data.ans[curKey()] || {};
    qa.querySelectorAll('.qa textarea').forEach(function (ta, i) { if (a[i] && !ta.value) ta.value = a[i]; });
  }
  qa.addEventListener('input', function (e) {
    if (e.target.tagName !== 'TEXTAREA') return;
    var list = Array.prototype.slice.call(qa.querySelectorAll('.qa textarea'));
    var a = data.ans[curKey()] = data.ans[curKey()] || {};
    a[list.indexOf(e.target)] = e.target.value;
    later();
  });
  if ('MutationObserver' in window) new MutationObserver(restore).observe(qa, { childList: true });
  restore();

  g('wsSave').onclick = g('wsSave2').onclick = function () { save(true); };
  g('wsReset').onclick = function () {
    if (!confirm('학번·이름과 정리 답변을 모두 지울까요? (시뮬레이션 진행 상황은 그대로입니다)')) return;
    data = { info: {}, ans: {} };
    try { localStorage.removeItem(KEY); } catch (e) {}
    g('wsId').value = ''; g('wsName').value = '';
    qa.querySelectorAll('textarea').forEach(function (ta) { ta.value = ''; });
  };

  /* ---------------- 결과 학습지 ---------------- */
  function img(id, cap) {
    var cv = g(id);
    if (!cv || !cv.width || !cv.height) return '';
    try { return '<div class="avoid"><img src="' + cv.toDataURL('image/png') + '" alt="">' + (cap ? '<p class="muted">' + cap + '</p>' : '') + '</div>'; } catch (e) { return ''; }
  }
  function starTable(key) {
    var c = SIM.CONS[key], st = SIM.state, fx = SIM.fx, sgn = SIM.sgn;
    var pg = (st.prog[key] || {});
    var h = '<table><tr><th>별</th><th>Δλ (nm)</th><th>시선 속도 v<sub>r</sub><br>(km/s)</th><th>거리 d<br>(pc)</th><th>고유 운동 μ<br>(″/년)</th><th>접선 속도 v<sub>t</sub><br>(km/s)</th><th>공간 속도 v<br>(km/s)</th><th>확인</th></tr>';
    c.stars.forEach(function (s, i) {
      var p = pg[i] || {}, in2 = p.in2 || [];
      var cell = function (v) { return v !== undefined && v !== null && v !== '' ? '<span class="mine">' + esc(v) + '</span>' : '-'; };
      var ok = [p.done1 ? '탐구1 ✓' : '', p.done2 ? '탐구2 ✓' : ''].filter(Boolean).join(' · ') || '-';
      h += '<tr><td>' + esc(s.ko) + ' <small>' + esc(s.bayer) + '</small></td><td>' + cell(p.dlIn) + '</td><td>' + cell(p.vrIn) + '</td><td>' + cell(in2[0]) + '</td><td>' + cell(in2[1]) + '</td><td>' + cell(in2[2]) + '</td><td>' + cell(in2[3]) + '</td><td>' + ok + '</td></tr>';
    });
    return h + '</table>';
  }
  function used(key) {
    var pg = SIM.state.prog[key] || {};
    return Object.keys(pg).some(function (i) { var p = pg[i]; return p && (p.dlIn || p.vrIn || p.in2 || p.done1 || p.done2); });
  }

  function buildReport() {
    if (!SIM) return;
    var st = SIM.state, c = SIM.con();
    var h = '<h1>먼 미래에 우리가 보는 별자리의 모양은 어떻게 달라질까? · 탐구 결과</h1>' +
      '<div class="who"><span>학번: <b>' + esc(g('wsId').value) + '</b></span><span>이름: <b>' + esc(g('wsName').value) + '</b></span><span>일시: ' + esc(g('wsDate').value) + '</span><span>탐구한 별자리: <b>' + esc(c.name) + '</b></span></div>';

    h += '<h2>탐구 1 · 2 — 시선 속도, 접선 속도, 공간 속도</h2>' +
      '<p class="muted">빨간 글씨는 내가 입력한 값입니다. 확인 칸의 ✓는 시뮬레이션에서 정답으로 확인된 단계입니다.</p>';
    h += '<h3>' + esc(c.name) + ' (' + esc(c.sub) + ')</h3>' + starTable(st.key);
    Object.keys(SIM.CONS).forEach(function (k) {
      if (k !== st.key && used(k)) h += '<h3>' + esc(SIM.CONS[k].name) + '</h3>' + starTable(k);
    });
    var vec = img('vecCanvas', '시선 속도 · 접선 속도 · 공간 속도의 관계 (탐구 2 그림, 마지막으로 본 별)');
    if (vec) h += vec;

    var f3 = img('c3d', '별자리의 실제 3차원 모양 (탐구 3, 마지막으로 본 시점)');
    if (f3) h += '<h2>탐구 3 — 별자리의 실제 3차원 모양</h2>' + f3;

    var sky = img('skyCanvas', '지구에서 본 천구 · ' + esc(SIM.fmtT(st.t))), mini = img('c3dMini', '같은 시각의 3차원 배치');
    if (sky || mini) {
      h += '<h2>탐구 4 — 현재와 먼 미래의 천구 위 별자리 (' + esc(SIM.fmtT(st.t)) + ')</h2><div class="figs">' + sky + mini + '</div>';
      if (st.t !== 0) {
        h += '<table><tr><th>별</th><th>천구 위 이동 각도</th><th>거리 (광년)</th><th>겉보기 등급</th></tr>';
        c.stars.forEach(function (s) {
          var d = Math.hypot.apply(null, SIM.posAt(s, st.t));
          h += '<tr><td>' + esc(s.ko) + '</td><td>' + SIM.fx(SIM.angMoved(s, st.t), 2) + '°</td><td>' + Math.round(d * SIM.LY).toLocaleString('ko-KR') + '</td><td>' + SIM.fx(SIM.magAt(s, st.t), 2) + '</td></tr>';
        });
        h += '</table>';
      }
    }

    h += '<h2>정리 — 결론 및 생각해 보기 (' + esc(c.name) + ')</h2>';
    var qs = qa.querySelectorAll('.qa');
    if (!qs.length) h += '<p class="muted">정리 화면을 열어 질문에 답을 적어 보세요.</p>';
    qs.forEach(function (q) {
      var qq = q.querySelector('.qq'), ta = q.querySelector('textarea');
      h += '<div class="avoid"><p><b>' + esc(qq ? qq.textContent : '') + '</b></p><div class="box">' + esc(ta ? ta.value : '') + '</div></div>';
    });
    g('report').innerHTML = h;
  }
  function doPrint() { save(false); buildReport(); window.print(); }
  g('wsPrint').onclick = g('wsPrint2').onclick = doPrint;
  window.addEventListener('beforeprint', buildReport);   // Ctrl+P로 인쇄해도 결과 학습지가 나오도록
})();
