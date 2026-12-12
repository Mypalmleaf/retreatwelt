/* Retreatwelt: Einwilligung für Google Analytics + Meta-Pixel (Stephan 10.12.2026: „wie bei Svaha“).
 * Regeln wie Svaha (Rechtscheck 19.10.2026, § 25 TDDDG): nichts lädt vor der Einwilligung; „Ablehnen“ gleich stark
 * wie „Akzeptieren“; nichts vorausgewählt; Widerruf jederzeit über „Cookie-Einstellungen“ im Fuß.
 * Cloudflare Web Analytics (ohne Cookies) zählt weiter alle Besuche – unabhängig von dieser Abfrage.
 * Seiten melden Ereignisse mit rwTrack(name, params); ohne Einwilligung passiert damit nichts.
 */
(function () {
  var CFG = { ga: "G-Y9TGC9ZZ7P", pixel: "906146602560001" };
  var KEY = "rw-consent-v1";
  var Q = window.rwQ || [];

  function read() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify({ messung: v, ts: new Date().toISOString() })); } catch (e) {} }

  var loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    /* Google Analytics 4 – Google-Signale und Anzeigen-Personalisierung aus */
    var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + CFG.ga; document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    window.gtag("js", new Date());
    window.gtag("config", CFG.ga, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 36288000 /* 14 Monate */ });
    /* Offizieller Meta-Pixel-Ladecode (gekürzt) */
    !function (f, b, e, v, n, t, x) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; x = b.getElementsByTagName(e)[0]; x.parentNode.insertBefore(t, x); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", CFG.pixel);
    window.fbq("track", "PageView");
    while (Q.length) send.apply(null, Q.shift());
  }

  /* Ein Ereignis → passende Namen für Google und Meta */
  var META = { view_item: "ViewContent", begin_checkout: "InitiateCheckout", add_payment_info: "AddPaymentInfo", purchase: "Purchase", generate_lead: "Lead" };
  function send(ev, p) {
    p = p || {};
    var items = p.id ? [{ item_id: p.id, item_name: p.name || p.id, item_brand: p.anbieter || undefined, price: p.value, quantity: 1 }] : undefined;
    var ga = { currency: "EUR" };
    if (p.value != null) ga.value = p.value;
    if (items) ga.items = items;
    if (p.nr) ga.transaction_id = p.nr;
    if (p.formular) ga.lead_source = p.formular;
    if (window.gtag) window.gtag("event", ev, ga);
    if (!window.fbq) return;
    var fb = {};
    if (p.value != null) { fb.value = p.value; fb.currency = "EUR"; }
    if (p.id) { fb.content_ids = [p.id]; fb.content_name = p.name || p.id; fb.content_type = "product"; }
    if (p.formular) fb.content_category = p.formular;
    if (META[ev]) window.fbq("track", META[ev], fb, p.nr ? { eventID: p.nr } : undefined);
    else window.fbq("trackCustom", ev, fb);
  }
  window.rwTrack = function (ev, params) {
    var c = read();
    if (loaded) send(ev, params);
    else if (!c) Q.push([ev, params]); /* noch keine Entscheidung: merken, falls gleich „Akzeptieren“ kommt */
  };

  var css = ".rwc{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;padding:16px max(16px,env(safe-area-inset-right,0px)) calc(16px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));" +
    "background:#2A2522;color:#FAF7F2;font-size:15px;line-height:1.5;font-family:inherit;box-shadow:0 -6px 24px rgba(0,0,0,.18)}" +
    ".rwc-in{max-width:1120px;margin:0 auto;display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;justify-content:space-between}" +
    ".rwc p{margin:0;max-width:72ch;min-width:0;flex:1 1 320px}.rwc a{color:#FAF7F2;text-decoration:underline}" +
    ".rwc-b{display:flex;gap:10px;flex-wrap:wrap}.rwc button{font:inherit;font-weight:600;cursor:pointer;border-radius:999px;padding:.7em 1.3em;min-width:9.5em;" +
    "border:1.5px solid #FAF7F2;background:#FAF7F2;color:#2A2522}" +
    ".rwc button:focus-visible{outline:3px solid #E9A23B;outline-offset:2px}" +
    "@media(max-width:600px){.rwc{font-size:12.5px;line-height:1.35;padding:9px 12px calc(9px + env(safe-area-inset-bottom,0px))}.rwc-in{gap:8px}.rwc p{flex-basis:100%}" +
    ".rwc-b{width:100%;flex-wrap:nowrap}.rwc button{flex:1;min-width:0;padding:.55em 1em;min-height:40px}}";

  /* Beim Widerruf: Cookies von Google Analytics und Meta wieder entfernen */
  function loesche() {
    var host = location.hostname, doms = ["", host, "." + host, "." + host.replace(/^www\./, "")];
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (/^(_ga|_gid|_gat|_fbp|_fbc)/.test(name)) doms.forEach(function (d) { document.cookie = name + "=; Max-Age=0; path=/" + (d ? "; domain=" + d : ""); });
    });
  }

  var box;
  function open() {
    if (box) { box.hidden = false; return; }
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    box = document.createElement("div"); box.className = "rwc"; box.setAttribute("role", "dialog"); box.setAttribute("aria-live", "polite");
    /* Englische Seiten (/en/, Stephan 12.12.2026): gleicher Banner auf Englisch, gleich starke Knöpfe */
    var en = document.documentElement.lang === "en";
    box.setAttribute("aria-label", en ? "Consent to measurement" : "Einwilligung zur Messung");
    box.innerHTML = en
      ? '<div class="rwc-in"><p>With your consent, we use Google Analytics (Google Ireland) to measure how our pages are used, ' +
        'and the Meta Pixel (Meta Platforms Ireland) to see whether our ads work. You can withdraw at any time under “Cookie settings” at the bottom of the page. ' +
        '<a href="/en/privacy/#messung">Privacy</a></p><div class="rwc-b"><button type="button" class="no">Decline</button><button type="button" class="ok">Accept</button></div></div>'
      : '<div class="rwc-in"><p>Mit deiner Einwilligung messen wir mit Google Analytics (Google Ireland), wie unsere Seiten genutzt werden, ' +
        'und mit dem Meta-Pixel (Meta Platforms Ireland), ob unsere Anzeigen wirken. Widerruf jederzeit unter „Cookie-Einstellungen“ unten auf der Seite. ' +
        '<a href="/datenschutz/#messung">Datenschutz</a></p><div class="rwc-b"><button type="button" class="no">Ablehnen</button><button type="button" class="ok">Akzeptieren</button></div></div>';
    document.body.appendChild(box);
    box.querySelector(".no").addEventListener("click", function () { save(false); Q.length = 0; box.hidden = true; loesche(); if (loaded) location.reload(); });
    box.querySelector(".ok").addEventListener("click", function () { save(true); box.hidden = true; load(); });
  }
  window.rwConsent = { open: open };

  function init() {
    document.querySelectorAll("[data-consent-open]").forEach(function (el) {
      el.hidden = false;
      el.addEventListener("click", function (e) { e.preventDefault(); open(); });
    });
    var c = read();
    /* Am Handy erst nach dem ersten Wischen oder nach 3 s, damit der erste Bildschirm frei bleibt. Vorher lädt ohnehin nichts. */
    var zeige = function () { if (box || read()) return; open(); };
    if (!c) {
      if (window.matchMedia && window.matchMedia("(max-width: 600px)").matches) {
        window.addEventListener("scroll", zeige, { once: true, passive: true });
        setTimeout(zeige, 3000);
      } else zeige();
    } else if (c.messung) load();
    else Q.length = 0;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
