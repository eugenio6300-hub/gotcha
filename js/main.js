/* 시작점: 모듈 조립 */
(async function () {
  const GM = window.GM;
  const $ = (id) => document.getElementById(id);

  await GM.Store.init();

  GM.Stage.init($('stage'), $('stagewrap'));

  const tabs = [
    { id: 'char', label: '캐릭터', panel: GM.PanelChar.build() },
    { id: 'lobby', label: '대기', panel: GM.PanelLobby.build() },
    { id: 'card', label: '연출', panel: GM.PanelCard.build() },
    { id: 'layers', label: '레이어', panel: GM.PanelLayers.build() },
    { id: 'slots', label: '아이콘', panel: GM.PanelSlots.build() },
    { id: 'stage', label: '화면', panel: GM.PanelStage.build() },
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
    if (sel && GM.PanelLayers.isMobile() && (sel.role === 'lobbyBg' || sel.role === 'lobbyArt')) { GM.Tabs.show('lobby', sel.role === 'lobbyArt' ? 'art' : 'bg'); return; } // 모바일: 대기 화면 배경/스탠딩 → 대기 탭
    if (!GM.PanelLayers.isMobile() || !sel) return;
    tabs.find((t) => t.id === 'layers').panel.open();
    if (current !== 'layers') show('layers'); else tabs.find((t) => t.id === 'layers').panel.refresh();
    GM.PanelLayers.scrollToOpen();
  });

  GM.Inspector.build($('inspector'));
  GM.TimelineBar.build($('timeline'));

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
