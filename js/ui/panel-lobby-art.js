/* 대기 탭 > 스탠딩 칸: 배경 위에 얹는 캐릭터 스탠딩(투명 PNG) */
(function () {
  const GM = window.GM;
  const { el, pickFile } = GM.UI;
  const S = GM.State;

  function nodes(ups) {
    const a = GM.Lobby.art();
    const up = el('button', { class: 'btn' + (a ? ' sm' : ''), text: a ? '교체 (투명 PNG)' : '+ 스탠딩 올리기 (투명 PNG)', onclick: () => pickFile('image/*', async (f) => GM.Lobby.setArt('asset:' + (await GM.Assets.addFile(f)))) });
    const copy = el('button', { class: 'btn sm', text: '캐릭터 결과의 스탠딩 가져오기', onclick: () => GM.Lobby.copyResultArt() });
    if (!a) return [up, copy, el('div', { class: 'hint', text: '투명 배경 PNG 스탠딩을 배경 위에 얹습니다. 올리면 화면 높이에 맞춰 들어가고, 타이틀·버튼보다 뒤에 놓입니다.' })];

    const sl = (label, get, set, min, max, step) => GM.PanelFx.slider(ups, label, get, set, min, max, step);
    const flip = el('input', { type: 'checkbox' }); flip.checked = !!a.flip;
    flip.addEventListener('change', () => { a.flip = flip.checked; GM.emit('render'); });
    return [
      el('div', { class: 'artprev' }, el('img', { src: GM.Assets.getUrl(a.ref) })),
      el('div', { class: 'btnrow' }, up, copy, GM.Crop.button(() => a.ref, (r) => { a.ref = r; GM.emit('render'); }), el('button', { class: 'btn sm', text: '제거', onclick: () => GM.Lobby.removeArt() })),
      sl('가로 위치', () => a.x, (v) => { a.x = v; }, 0, S.stage.w),
      sl('세로 위치', () => a.y, (v) => { a.y = v; }, 0, S.stage.h),
      sl('크기', () => a.scale, (v) => { a.scale = v; }, 0.1, 3, 0.01),
      el('label', { class: 'frow' }, el('span', { class: 'flabel', text: '좌우 반전' }), flip),
      el('button', { class: 'btn sm', text: '↺ 위치 초기화', onclick: () => { GM.Layers.resetPos(a); ups.forEach((u) => u()); } }),
      el('div', { class: 'hint', text: '캔버스에서 스탠딩을 손가락/마우스로 끌어 옮겨도 됩니다. 겹침 순서는 레이어 탭에서 바꿉니다.' }),
    ];
  }

  GM.LobbyArtPanel = { nodes };
})();
