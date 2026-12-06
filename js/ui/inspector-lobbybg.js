/* 레이어 탭/오른쪽 속성창에서 대기 화면 배경·스탠딩을 골랐을 때: 대기 탭으로 안내 */
(function () {
  const GM = window.GM;
  const { el, section } = GM.UI;

  function pointer(sub) {
    return section('대기 화면 편집', true,
      el('button', { class: 'btn', text: '대기 탭에서 편집하기', onclick: () => GM.Tabs.show('lobby', sub) }),
      el('div', { class: 'hint', text: '배경색·질감·배경 이미지·스탠딩은 "대기" 탭에서 편집합니다.' }));
  }

  /* 결과 화면 배경 → 캐릭터 탭의 배경 칸 */
  const charBgSections = () => [section('결과 화면 배경 편집', true,
    el('button', { class: 'btn', text: '캐릭터 탭에서 편집하기', onclick: () => { GM.PanelChar.setSub('bg'); GM.Tabs.show('char'); } }),
    el('div', { class: 'hint', text: '배경색·질감·배경 이미지는 "캐릭터" 탭의 🎨 배경 칸에서 편집합니다.' }))];

  GM.InspectorLobbyBg = { bgSections: () => [pointer('bg')], artSections: () => [pointer('art')], charBgSections };
})();
