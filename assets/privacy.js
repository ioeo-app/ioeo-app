// App tabs on the privacy page: only the chosen app's policy shows, the page itself does not change.
// /privacy/#workall opens that app directly (used by links inside the apps). Without this script every policy is listed.
(function () {
  var tabs = [].slice.call(document.querySelectorAll('.tabs [role="tab"]'));
  var ids = tabs.map(function (t) { return t.getAttribute('aria-controls'); });
  var bar = document.querySelector('.tabs');

  function show(id) {
    if (ids.indexOf(id) === -1) id = ids[0];
    tabs.forEach(function (t, i) {
      var on = ids[i] === id;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(ids[i]).hidden = !on;
      if (on) bar.scrollLeft = t.offsetLeft - (bar.clientWidth - t.offsetWidth) / 2;
    });
  }

  function pick(i, focus) {
    show(ids[i]);
    try { history.replaceState(null, '', '#' + ids[i]); } catch (e) {}
    if (focus) tabs[i].focus({ preventScroll: true });
    // Read from the top of the new policy, not from the middle of the page
    var top = bar.parentNode.querySelector('.doc').getBoundingClientRect().bottom + window.pageYOffset;
    if (window.pageYOffset > top) window.scrollTo(0, top);
  }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function (e) { e.preventDefault(); pick(i, false); });
    t.addEventListener('keydown', function (e) {
      var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      pick((n + tabs.length) % tabs.length, true);
    });
  });

  function fromHash() { show(location.hash.slice(1)); }
  window.addEventListener('hashchange', fromHash);
  fromHash();
  // The browser jumps to the section for #workall; start from the page top instead so the title and tabs are in view
  if (location.hash) window.addEventListener('load', function () { setTimeout(function () { window.scrollTo(0, 0); }, 0); });
})();
