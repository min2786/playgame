/* 축구·농구: 3D 엔진은 게임을 열 때만 불러와요 */
(function () {
  var V = '20261224-s3', loading = null;
  function load() { if (window.ChoiSports && window.ChoiSports._ok) return Promise.resolve(); if (loading) return loading; loading = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = 'games/sports3d.js?v=' + V; s.onload = function () { window.ChoiSports._ok = true; res(); }; s.onerror = function () { loading = null; s.remove(); rej(new Error('load')); }; document.head.appendChild(s); }); return loading; }
  function make(id, title) {
    return { mount: function (el, api, vs) {
      var inst = null, dead = false, muted = null;
      function go() {
        el.innerHTML = '<div style="position:absolute;inset:0;display:grid;place-items:center;background:#0a1022;color:#fff;text-align:center;font-size:18px"><div><b style="font-weight:400;font-size:26px;display:block;margin-bottom:8px">' + title + '</b>경기장을 준비하고 있어요…</div></div>';
        load().then(function () { if (dead) return; el.innerHTML = ''; inst = window.ChoiSports[id](el, api, 'assets/sports/'); if (muted != null) inst.onMute(muted); })
          .catch(function () { if (dead) return; el.innerHTML = '<div style="position:absolute;inset:0;display:grid;place-items:center;background:#0a1022;color:#fff;text-align:center;padding:20px"><div><b style="font-weight:400;font-size:22px;display:block;margin-bottom:10px">불러오지 못했어요</b><button type="button" style="min-height:48px;padding:0 22px;border:0;border-radius:14px;font:inherit;font-size:18px;background:#ffd43b;color:#10152a">다시 불러오기</button></div></div>'; el.querySelector('button').onclick = go; });
      }
      go();
      return { pause: function () { inst && inst.pause(); }, onMute: function (on) { muted = on; inst && inst.onMute(on); }, destroy: function () { dead = true; inst && inst.destroy(); inst = null; } };
    } };
  }
  window.ChoiGames = window.ChoiGames || {};
  window.ChoiGames.soccer = make('soccer', '최씨네 축구');
  window.ChoiGames.basket = make('basket', '최씨네 농구');
})();
