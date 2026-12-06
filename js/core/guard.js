/* 고장 안내: 스크립트 파일이 안 불러와지거나 예전 버전이 섞였을 때 화면 위에 어떤 파일인지 알려줌
   (GitHub에 올릴 때 일부 파일이 빠지거나, 브라우저가 예전 파일을 캐시로 쓸 때 대비) */
(function () {
  const GM = (window.GM = window.GM || {});
  const bad = new Set();
  let box = null;

  function show() {
    if (!document.body) { addEventListener('DOMContentLoaded', show); return; }
    if (!box) {
      box = document.createElement('div');
      box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;background:#5a1020;color:#fff;border:1px solid #ff6f9a;border-radius:10px;padding:10px 12px;font:13px/1.5 sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.5)';
      document.body.append(box);
    }
    box.innerHTML = '<b>일부 파일을 불러오지 못했습니다</b><br>' + [...bad].map((f) => '· ' + f).join('<br>')
      + '<br>해당 파일을 GitHub에 다시 올리고, 1~2분 뒤 새로고침해 주세요. (계속되면 브라우저 캐시 삭제)'
      + '<br><button style="margin-top:6px" onclick="this.parentNode.remove()">닫기</button>';
  }
  function report(file, err) { bad.add(file + (err ? ' (' + (err.message || err) + ')' : '')); show(); console.error(file, err); }
  function run(file, fn) { try { return fn(); } catch (e) { report(file, e); } }

  /* <script src> 자체가 404 등으로 안 불러와질 때 */
  addEventListener('error', (e) => { const t = e.target; if (t && t.tagName === 'SCRIPT') report(t.getAttribute('src').split('?')[0], '파일 없음'); }, true);

  GM.Guard = { report, run };
})();
