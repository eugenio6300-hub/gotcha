/* "대기" 탭: 대기 화면 편집 (모바일/PC 공용, 캔버스 바로 아래에서 편집)
   위: 사용/대기 시간/직접 눌러보기 → 칸 전환(배경 / 스탠딩 / 버튼)
   각 칸의 내용은 panel-lobby-bg.js, panel-lobby-art.js */
(function () {
  const GM = window.GM;
  const { el, Fields } = GM.UI;
  const S = GM.State;
  let sub = 'bg';
  const SUBS = [['bg', '🎨 배경'], ['art', '🧍 스탠딩'], ['btn', '🔘 버튼']];

  function sync() { GM.Reveal.sync(true); GM.emit('structure'); GM.emit('time'); GM.emit('render'); }

  /* 버튼 칸 */
  function buttonNodes() {
    const add = el('button', { class: 'btn', text: '+ 뽑기 버튼 추가', onclick: () => {
      const b = GM.Layers.makeButton({ x: S.stage.w / 2, y: S.stage.h * 0.85 });
      GM.Layers.add(b);
      const i = S.layers.indexOf(b), cardIdx = S.layers.findIndex((l) => l.type === 'card' && l.role !== 'lobbyBg');
      if (cardIdx >= 0 && cardIdx < i) { S.layers.splice(i, 1); S.layers.splice(cardIdx, 0, b); }
      sync();
    } });
    return [add, el('div', { class: 'hint', text: '버튼 글자·가격·색은 캔버스에서 버튼을 누르거나 레이어 탭에서 고릅니다. 연출 재생 시 "누르는 버튼"으로 지정된 버튼이 눌립니다.' })];
  }

  function build() {
    const F = Fields(), lb = S.gacha.lobby;
    const root = el('div', { class: 'panel' }), seg = el('div', { class: 'seg' }), body = el('div', { class: 'lbody' });
    let ups = [];
    const tryBtn = el('button', { class: 'btn', text: '🎮 직접 눌러보기', onclick: () => GM.Button.startTry() });

    function refresh() {
      ups = [];
      seg.replaceChildren(...SUBS.map(([k, t]) => el('button', { class: k === sub ? 'on' : '', text: t, onclick: () => { sub = k; refresh(); } })));
      const nodes = sub === 'bg' ? GM.LobbyBgPanel.nodes(ups) : sub === 'art' ? GM.LobbyArtPanel.nodes(ups) : buttonNodes();
      body.replaceChildren(...nodes);
      F.refresh(); ups.forEach((u) => u());
    }

    root.append(
      F.check('대기 화면 사용', { get: () => lb.on, set: (v) => { lb.on = v; sync(); } }),
      F.num('누르기 전 대기(초)', { step: 0.1, min: 0.3, max: 10, get: () => lb.hold, set: (v) => { lb.hold = v; sync(); } }),
      tryBtn, seg, body);
    GM.on('structure', refresh);
    GM.on('props', () => ups.forEach((u) => u()));
    return { root, refresh };
  }

  /* 캔버스에서 대기 화면 배경/스탠딩을 눌렀을 때 해당 칸으로 이동 */
  const setSub = (k) => { sub = k; };
  GM.PanelLobby = { build, setSub };
})();
