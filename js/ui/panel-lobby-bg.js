/* 대기 탭 > 배경 칸: 배경색 / 배경 이미지(내 배경 목록) / 질감 / 블러 프레임 */
(function () {
  const GM = window.GM;
  const { el, pickFile } = GM.UI;
  const S = GM.State;
  let texBox = null, frameBox = null; // 한 번만 만들어 다시 붙임 (js/ui/panel-fx.js)

  function nodes(ups) {
    const b = GM.Lobby.bg();
    if (!b) return [el('div', { class: 'hint', text: '대기 화면 배경 레이어가 없습니다. 초기화하면 다시 만들어집니다.' })];
    if (!texBox) { texBox = GM.PanelFx.texture(() => GM.Lobby.bg()); frameBox = GM.PanelFx.frame(() => GM.Lobby.bg(), () => GM.Lobby.art()); }
    const fill = b.bgFill, cur = b.art ? b.art.replace('asset:', '') : null;
    const color = (k) => { const i = el('input', { type: 'color', value: fill[k] }); i.addEventListener('input', () => { GM.Lobby.setColors(k === 'c1' ? i.value : b.bgFill.c1, k === 'c2' ? i.value : b.bgFill.c2); }); return i; };

    const chips = el('div', { class: 'chips' }, Object.entries(GM.Char.THEMES).map(([k, t]) =>
      el('button', { class: 'chip', title: t.name, style: `background:linear-gradient(135deg,${t.bg[0]},${t.bg[1]})`, onclick: () => GM.Lobby.applyPreset(k) }, el('small', { text: t.name }))));

    /* 배경 이미지: [색만] + 내 배경 목록 + [+ 불러오기] */
    const lib = S.bgLib.filter((id) => GM.Assets.getUrl('asset:' + id));
    const grid = el('div', { class: 'bggrid' },
      el('button', { class: 'texthumb' + (cur ? '' : ' on'), onclick: () => GM.BgImage.apply('lobby', null) }, el('span', { text: '색만' })),
      lib.map((id) => el('div', { class: 'bgthumb' + (id === cur ? ' on' : '') }, el('img', { src: GM.Assets.getUrl('asset:' + id), onclick: () => GM.BgImage.apply('lobby', id) }))),
      el('button', { class: 'texthumb add', onclick: () => pickFile('image/*', async (f) => { GM.BgImage.apply('lobby', await GM.BgImage.addToLibrary(f)); GM.Store.save(); }, true) }, el('span', { text: '+' }), el('small', { text: '불러오기' })));

    const out = [
      el('h4', { text: '배경색 (위 / 아래)' }),
      el('div', { class: 'srow' }, color('c1'), color('c2')), chips,
      el('h4', { text: '배경 이미지' }), grid,
    ];
    if (cur) {
      const fit = el('select', {}, [['cover', '채우기'], ['contain', '맞추기'], ['stretch', '늘이기']].map(([v, t]) => el('option', { value: v, text: t })));
      fit.value = b.bfit || 'cover'; fit.addEventListener('change', () => { b.bfit = fit.value; GM.emit('render'); });
      const sl = (label, get, set, min, max, step) => GM.PanelFx.slider(ups, label, get, set, min, max, step);
      out.push(
        el('label', { class: 'frow' }, el('span', { class: 'flabel', text: '맞춤' }), fit),
        sl('확대', () => b.artScale || 1, (v) => { b.artScale = v; }, 0.5, 3, 0.01),
        sl('가로 이동', () => b.artX || 0, (v) => { b.artX = v; }, -S.stage.w / 2, S.stage.w / 2),
        sl('세로 이동', () => b.artY || 0, (v) => { b.artY = v; }, -S.stage.h / 2, S.stage.h / 2),
        sl('어둡게(%)', () => b.dim || 0, (v) => { b.dim = v; }, 0, 90),
        sl('흐리게', () => b.blur || 0, (v) => { b.blur = v; }, 0, 40),
        el('div', { class: 'btnrow' },
          GM.Crop.button(() => b.art, (r) => { S.bgLib.push(r.replace('asset:', '')); GM.BgImage.apply('lobby', r.replace('asset:', '')); }),
          el('button', { class: 'btn sm', text: '↺ 위치·확대 초기화', onclick: () => { b.artScale = 1; b.artX = 0; b.artY = 0; ups.forEach((u) => u()); GM.emit('render'); } })));
    } else out.push(el('div', { class: 'hint', text: '이미지 없이 배경색만 써도 됩니다. 불러온 이미지는 목록에 모이고, 누르면 바로 적용됩니다.' }));
    out.push(texBox, el('details', { class: 'sec' }, el('summary', { text: '블러 프레임 / 원형 그라데이션' }), frameBox));
    return out;
  }

  GM.LobbyBgPanel = { nodes };
})();
