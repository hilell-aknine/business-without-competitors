/* influence: the last word of the title stands apart, and a person thinks in the gap before it.
   Finishing a lesson makes that word wait a moment before it comes back. */
(function () {
  'use strict';
  function last() {
    var t = document.getElementById('pcTitle'), el = t && t.querySelector('.inf-last');
    if (!t || el) return el;
    var w = t.textContent.trim().split(/\s+/);
    if (w.length < 2) return null;
    el = document.createElement('span');
    el.className = 'inf-last';
    el.textContent = w.pop();
    t.textContent = w.join(' ') + ' ';
    t.appendChild(el);
    return el;
  }
  function art(host, s) {
    var el = last();
    if (!host.firstChild) {
      var im = document.createElement('img');
      im.alt = ''; im.src = '../assets/books/influence/pause.webp';
      host.appendChild(im);
    }
    if (el && s.moved >= 0 && s.done[s.moved]) {
      el.classList.remove('is-pause'); void el.offsetWidth; el.classList.add('is-pause');
    }
  }
  function mark(host, st, i) {
    host.innerHTML = st === 'done' ? '<svg viewBox="0 0 22 28"><path d="M3 15l6 6L19 8"/></svg>' : '<span>' + (i + 1) + '</span>';
  }
  window.bwcBook = { art: art, mark: mark };
})();
