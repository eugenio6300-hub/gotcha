/* 시작점: 모듈 조립 */
(async function () {
  const GM = window.GM;
  const $ = (id) => document.getElementById(id);

  await GM.Store.init();

  GM.Stage.init($('stage'), $('stagewrap'));

  /* 탭 하나가 고장 나도(파일이 예전 버전으로 섞였을 때 등) 나머지는 동작하게 따로따로 만듦 */
  const make = (id, label, mod, file) => {
    try { return { id, label, panel: GM[mod].build() }; } catch (e) {
      GM.Guard.report(file, e);
      const root = GM.UI.el('div', { class: 'panel' }, GM.UI.el('div', { class: 'hint', text: '이 탭을 불러오지 못했습니다: ' + file + ' 파일을 다시 올리고 새로고침해 주세요.' }));
      return { id, label, panel: { root, refresh() {} } };
    }
  };
  const tabs = [
    make('char', '캐릭터', 'PanelChar', 'js/ui/panel-char.js'),
    make('lobby', '대기', 'PanelLobby', 'js/ui/panel-lobby.js'),
    make('card', '연출', 'PanelCard', 'js/ui/panel-card.js'),
    make('layers', '레이어', 'PanelLayers', 'js/ui/panel-layers.js'),
    make('slots', '아이콘', 'PanelSlots', 'js/ui/panel-slots.js'),
    make('stage', '화면', 'PanelStage', 'js/ui/panel-stage.js'),
  ];
  const nav = $('tabs'), body = $('tabbody');
  let show = function (id) {
    nav.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.id === id));
    body.replaceChildren(tabs.find((t) => t.id === id).panel.root);
    tabs.find((t) => t.id === id).panel.refresh();
  }
  tabs.forEach((t) => {
    const b = GM.UI.el('button', { class: 'tab', text: t.label, 'data-id': t.id, onclick: () => show(t.id) });
    nav.append(b);
  });
  show('char');

  /* 모바일: 캔버스에서 레이어를 누르면 레이어 탭으로 가서 그 레이어의 속성을 펼침 */
  let current = 'char';
  const showRaw = show;
  show = (id) => { current = id; showRaw(id); };
  /* 다른 곳에서 탭 이동 (sub: 대기 탭의 칸) + 모바일은 캔버스 바로 아래로 스크롤 */
  GM.Tabs = { show: (id, sub) => {
    if (id === 'lobby' && sub) GM.PanelLobby.setSub(sub);
    show(id);
    if (GM.PanelLayers.isMobile()) requestAnimationFrame(() => window.scrollBy({ top: nav.getBoundingClientRect().top - $('center').getBoundingClientRect().bottom - 2, behavior: 'smooth' }));
  } };
  GM.on('canvas-select', () => {
    const sel = GM.Layers.selected();
    const CHAR = { charBg: 'bg', charArt: 'art', charName: 'text', charLine: 'text' };
    if (sel && GM.PanelLayers.isMobile() && CHAR[sel.role]) { GM.PanelChar.setSub(CHAR[sel.role]); show('char'); return; } // 모바일: 결과 화면 → 캐릭터 탭
    if (sel && GM.PanelLayers.isMobile() && (sel.role === 'lobbyBg' || sel.role === 'lobbyArt')) { GM.Tabs.show('lobby', sel.role === 'lobbyArt' ? 'art' : 'bg'); return; } // 모바일: 대기 화면 배경/스탠딩 → 대기 탭
    if (!GM.PanelLayers.isMobile() || !sel) return;
    tabs.find((t) => t.id === 'layers').panel.open();
    if (current !== 'layers') show('layers'); else tabs.find((t) => t.id === 'layers').panel.refresh();
    GM.PanelLayers.scrollToOpen();
  });

  GM.Guard.run('js/ui/inspector.js', () => GM.Inspector.build($('inspector')));
  GM.Guard.run('js/ui/timeline-bar.js', () => GM.TimelineBar.build($('timeline')));

  $('btn-png').addEventListener('click', () => GM.Export.png());
  $('btn-help').addEventListener('click', () => GM.Help.open());
  $('btn-gif').addEventListener('click', () => GM.Gif.open());
  $('btn-typo').addEventListener('click', () => GM.TypoEditor.open(GM.Layers.selected() && GM.Layers.selected().typoId));
  $('btn-reset').addEventListener('click', () => { if (confirm('저장된 프로젝트 설정을 초기화할까요? (업로드한 이미지/폰트 파일은 유지됩니다)')) GM.Store.reset(); });

  GM.emit('stage');
  GM.emit('select');
  GM.Fonts.ensureAll();
  GM.Help.openFirstTime(); // 처음 방문이면 사용법을 한 번 보여줌
})();
