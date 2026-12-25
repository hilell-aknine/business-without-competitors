/* Registers /sw.js. No update banner and no forced reload: the worker is
   network-first, so a fresh deploy shows on the next load by itself.
   The path is taken from this script's own address, so it works from /pages/
   and from the GitHub Pages mirror, which serves the site under a sub-folder. */
(function () {
    'use strict';
    var me = document.currentScript;
    if (!me || !('serviceWorker' in navigator) || !window.isSecureContext) return;
    var url = new URL('../sw.js', me.src);
    function register() {
        navigator.serviceWorker.register(url, { updateViaCache: 'none' }).catch(function () {});
    }
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register);
})();
