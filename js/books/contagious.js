/* contagious: one red line passes from head to head, one head a lesson, right to left and back again.
   A finished lesson: the head heard it and passes it on. The next one waits with a red outline. */
(function () {
  'use strict';
  var INK = '#123A33', PINK = '#F4C7C6', REST = '#D9A3A3', RED = '#E2391F', K = 0.104, COLS = 7;
  var HEAD = [
    { d: 'M150 0L150 -120L226 -250L230 -263L235 -281L242 -301L250 -320L260 -337L273 -353L285 -370L296 -385L305 -400L313 -414L320 -428L326 -440L331 -450L335 -459L339 -467L342 -475L345 -482L348 -489L351 -496L354 -505L358 -517L361 -531L365 -545L368 -560L370 -575L372 -590L373 -605L374 -620L374 -636L373 -652L371 -667L370 -680L369 -689L368 -697L367 -703L365 -710L364 -717L362 -724L360 -733L356 -745L351 -762L345 -783L338 -806L326 -830L311 -856L293 -883L271 -911L246 -935L216 -956L182 -975L146 -992L110 -1005L73 -1014L35 -1020L-3 -1022L-40 -1022L-77 -1019L-113 -1013L-148 -1004L-180 -992L-210 -976L-237 -956L-261 -934L-282 -912L-298 -889L-310 -865L-319 -842L-326 -820L-331 -801L-334 -783L-335 -767L-334 -752L-331 -739L-326 -727L-321 -716L-318 -706L-318 -697L-320 -690L-324 -682L-330 -672L-338 -659L-349 -644L-360 -628L-372 -612L-385 -596L-400 -580L-412 -565L-420 -552L-421 -542L-419 -533L-412 -526L-404 -520L-391 -516L-373 -514L-356 -512L-346 -508L-347 -500L-355 -490L-364 -480L-368 -470L-362 -462L-352 -454L-341 -446L-336 -438L-340 -430L-349 -421L-358 -413L-362 -404L-358 -395L-349 -386L-339 -378L-332 -370L-327 -364L-324 -359L-322 -354L-322 -345L-326 -332L-334 -316L-340 -298L-338 -282L-327 -266L-310 -249L-288 -234L-262 -222L-228 -217L-188 -216L-149 -214L-120 -205L-104 -185L-97 -156L-94 -129L-92 -110L-230 -120L-230 0Z', ear: [60, -610], mouth: [-352, -440] },
    { d: 'M150 0L150 -120L190 -262L186 -277L181 -299L177 -323L176 -345L179 -365L184 -386L192 -404L205 -415L224 -416L248 -410L274 -403L300 -402L327 -409L356 -419L383 -433L405 -450L422 -470L436 -495L446 -520L452 -545L453 -570L449 -595L441 -619L430 -640L414 -657L393 -672L370 -684L350 -692L331 -693L313 -689L298 -685L287 -690L285 -705L290 -726L295 -752L292 -780L280 -812L264 -848L242 -884L215 -915L182 -940L143 -961L102 -978L60 -990L18 -995L-27 -995L-70 -991L-110 -982L-147 -968L-181 -949L-212 -927L-238 -905L-259 -881L-274 -855L-287 -828L-296 -805L-302 -785L-306 -767L-306 -750L-306 -735L-303 -722L-297 -712L-291 -702L-290 -690L-294 -676L-302 -662L-312 -647L-322 -632L-334 -618L-347 -603L-359 -590L-366 -578L-367 -568L-365 -559L-359 -552L-352 -546L-340 -542L-325 -539L-310 -537L-302 -532L-304 -524L-312 -515L-322 -505L-326 -496L-322 -488L-313 -480L-304 -472L-300 -464L-303 -456L-310 -449L-317 -442L-320 -434L-315 -426L-306 -418L-296 -410L-290 -400L-291 -388L-296 -374L-300 -360L-298 -346L-287 -332L-269 -318L-252 -305L-240 -296L-230 -120L-230 0Z', ear: [10, -600], mouth: [-314, -462] }
  ];

  function rows(s) {
    var n = Math.ceil(s.total / COLS), step = 580 / n, o = '', line = '', last = null, moved = '', i;
    for (i = 0; i < s.total; i++) {
      var r = Math.floor(i / COLS), c = i % COLS, dir = r % 2 ? -1 : 1, y = Math.round((r + 1) * step), x = r % 2 ? 40 + c * 80 : 520 - c * 80,
        H = HEAD[(i * 2 + r) % 3 ? 0 : 1], on = !!s.done[i], now = i === s.now;
      if (!c) o += '<rect x="0" y="' + (y - 2) + '" width="560" height="' + (r === n - 1 ? 60 : 12) + '" fill="' + INK + '"/>';
      o += '<path transform="translate(' + x + ' ' + y + ') scale(' + dir * K + ' ' + K + ')" d="' + H.d + '" fill="' + (on ? INK : REST) + '"' +
        (now ? ' stroke="' + RED + '" stroke-width="34" stroke-linejoin="round"' : ' stroke="' + PINK + '" stroke-width="16"') + '/>';
      if (!on) { last = null; continue; }
      var e = [x + dir * H.ear[0] * K, y + H.ear[1] * K], m = [x + dir * H.mouth[0] * K, y + H.mouth[1] * K],
        a = last || [x + dir * 40, e[1] + 4], turn = last && !c,
        d = 'M' + a + (turn ? 'C' + [a[0] + dir * 46, a[1] + 20] + ' ' + [e[0] + dir * 50, e[1] - 10] + ' ' : 'Q' + [(a[0] + e[0]) / 2, Math.min(a[1], e[1]) - 14] + ' ') + e +
          'Q' + [(e[0] + m[0]) / 2, e[1] + 2] + ' ' + m;
      if (i === s.moved) moved = d; else line += d;
      last = m;
    }
    return o + '<path d="' + line + '" fill="none" stroke="' + RED + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
      (moved ? '<path class="con-line" pathLength="1" d="' + moved + '" fill="none" stroke="' + RED + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' : '');
  }

  function art(host, s) {
    host.innerHTML = '<svg viewBox="0 0 560 600" focusable="false"><rect width="560" height="600" fill="' + PINK + '"/>' + rows(s) + '</svg>';
  }
  function mark(host, st, i) { host.textContent = String(i + 1); }
  window.bwcBook = { art: art, mark: mark };
})();
