/* 대기 탭 > 배경 칸: 공용 배경 편집기(js/ui/bg-editor.js)를 대기 화면 배경에 연결 */
(function () {
  const GM = window.GM;

  function nodes(ups) {
    return GM.BgEditor.nodes(ups, {
      target: 'lobby',
      layer: () => GM.Lobby.bg(),
      center: () => GM.Lobby.art(),
      preset: (k) => GM.Lobby.applyPreset(k),
    });
  }

  GM.LobbyBgPanel = { nodes };
})();
