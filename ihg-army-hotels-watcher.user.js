// ==UserScript==
// @name         IHG Army Hotels Availability Watcher
// @namespace    ingrid.ihg.watcher
// @version      1.0
// @description  Auto-reloads an IHG Army Hotels search results page and alerts (desktop notification + sound) when the "no availability" message disappears — i.e. a room may have opened up.
// @match        https://www.ihg.com/armyhotels/*
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  // ====== CONFIG — adjust these ======================================

  // How often to reload the page, in seconds.
  // 120–180s is polite and plenty. Do NOT set this very low (e.g. <60)
  // or you risk tripping IHG's anti-bot protection.
  const RELOAD_EVERY_SECONDS = 150;

  // Text that appears ON THE PAGE when there is NO availability.
  // These match the real IHG Army Hotels wording (verified from screenshot).
  // If ANY of these is found, the script treats it as "still full" and stays quiet.
  //
  // Target stay: Fort Jackson, 08/11/2026 - 08/13/2026, 1 room / 1 guest.
  const SOLD_OUT_PHRASES = [
    'The IHG Army Hotels(s) on this installation have no available rooms on these dates.'
  ];

  // Optional: only alert during your target window (24h clock, local time).
  // Set ENFORCE_WINDOW = false to run all day.
  const ENFORCE_WINDOW = true;
  const WINDOW_START_HOUR = 0; // 0:00
  const WINDOW_END_HOUR = 24;  // 24:00 (check-out release peak)

  // ===================================================================

  const KEY = 'ihgWatcherArmed';

  function inWindow() {
    if (!ENFORCE_WINDOW) return true;
    const h = new Date().getHours();
    return h >= WINDOW_START_HOUR && h < WINDOW_END_HOUR;
  }

  function pageSaysSoldOut() {
    const text = (document.body.innerText || '').toLowerCase();
    return SOLD_OUT_PHRASES.some(p => text.includes(p.toLowerCase()));
  }

  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = 'sine'; o.frequency.value = 880;
      g.gain.value = 0.2;
      o.start();
      // three short beeps
      let t = ctx.currentTime;
      for (let i = 0; i < 20; i++) {
        g.gain.setValueAtTime(0.2, t);
        g.gain.setValueAtTime(0.0, t + 0.15);
        t += 0.3;
      }
      o.stop(t + 0.1);
    } catch (e) { /* ignore */ }
  }

  function alertMaybeAvailable() {
    beep();
    if (Notification && Notification.permission === 'granted') {
      new Notification('🏨 IHG — possible availability!', {
        body: 'The "no rooms" message is gone. Check the page and book fast.',
        requireInteraction: true,
      });
    }
    document.title = '🔔 ROOM? — ' + document.title;
    // Stop auto-reloading so you don't lose the open room by reloading.
    sessionStorage.setItem(KEY, 'off');
  }

  function scheduleReload() {
    setTimeout(() => {
      if (sessionStorage.getItem(KEY) === 'off') return; // paused after a hit
      location.reload();
    }, RELOAD_EVERY_SECONDS * 1000);
  }

  function run() {
    if (Notification && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Give the page's JS time to render room results before checking.
    setTimeout(() => {
      if (!inWindow()) {
        console.log('[IHG watcher] outside target window — reloading later.');
        scheduleReload();
        return;
      }

      if (pageSaysSoldOut()) {
        console.log('haha [IHG watcher] still full at', new Date().toLocaleTimeString());
        scheduleReload();
      } else {
        console.log('[IHG watcher] sold-out text NOT found — alerting!');
        alertMaybeAvailable();
      }
    }, 6000); // wait 6s for dynamic content
  }

  run();
})();
