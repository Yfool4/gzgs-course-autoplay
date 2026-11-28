// ==UserScript==
// @name         广工商网校 · 播完自动下一节
// @namespace    https://usc.gzgs.edu.cn/
// @version      1.0.0
// @description  打开网校播放器的自动连播，一个章节播完自动进下一个章节
// @match        https://usc.gzgs.edu.cn/*
// @match        https://study.gzgsmooc.org.cn/*
// @run-at       document-start
// @grant        none
// @noframes
// ==/UserScript==

(function () {
  'use strict';

  var PREFIX = 'vodStore';
  var FIELD = 'autoPlay';
  var SWEEP_MS = 5000;
  var CLICK_SWITCH = false;
  var RELOAD_ONCE = false;

  var nativeSetItem = Storage.prototype.setItem;

  function fixValue(raw) {
    if (typeof raw !== 'string') return null;
    var cfg;
    try { cfg = JSON.parse(raw); } catch (e) { return null; }
    if (!cfg || typeof cfg !== 'object') return null;
    if (!(FIELD in cfg)) return null;
    if (cfg[FIELD] === 1) return null;
    cfg[FIELD] = 1;
    return JSON.stringify(cfg);
  }

  Storage.prototype.setItem = function (key, value) {
    if (this === window.localStorage && typeof key === 'string' && key.indexOf(PREFIX) === 0) {
      var fixed = fixValue(value);
      if (fixed !== null) value = fixed;
    }
    return nativeSetItem.call(this, key, value);
  };

  function sweep() {
    var count = 0;
    for (var i = 0; i < localStorage.length; i++) {
      var key = localStorage.key(i);
      if (!key || key.indexOf(PREFIX) !== 0) continue;
      var fixed = fixValue(localStorage.getItem(key));
      if (fixed !== null) {
        nativeSetItem.call(localStorage, key, fixed);
        count++;
      }
    }
    return count;
  }

  var changed = sweep();
  if (changed > 0) console.log('[自动连播] 开启，修正 ' + changed + ' 条');

  setInterval(sweep, SWEEP_MS);

  if (CLICK_SWITCH) {
    var done = false;
    setInterval(function () {
      if (done) return;
      var nodes = document.querySelectorAll('label, .el-checkbox, span');
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        if (!el.textContent || el.textContent.replace(/\s+/g, '') !== '自动连播') continue;
        var box = el.querySelector('input[type="checkbox"]');
        if (box && box.checked) { done = true; return; }
        el.click();
        done = true;
        return;
      }
    }, 1500);
  }

  if (RELOAD_ONCE && changed > 0) {
    try {
      if (!sessionStorage.getItem('anReloaded')) {
        sessionStorage.setItem('anReloaded', '1');
        location.reload();
      }
    } catch (e) {}
  }
})();
