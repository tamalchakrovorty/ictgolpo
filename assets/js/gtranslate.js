/* ============================================================
   gtranslate.js — optional machine translation for dynamic content.

   The native i18n (i18n.js) still owns ALL interface text, so this
   layer exists only to translate user-generated content (Q&A answers,
   reviews, uploaded stories/articles) that has no hand-written pair.
   Only `.translatable-content` regions are marked translatable; the
   rest of the page carries translate="no" / .notranslate.

   It degrades to a no-op — original content, no errors — when the
   widget is blocked or the visitor is offline, so the offline
   single-file build (ict-golpo.html) keeps working untouched.
   ============================================================ */
(function () {
  "use strict";

  var KEY = "gtLang";        /* remembered choice: "bn" | "en" | "off" */
  var loaded = false;        /* has the remote script been requested? */
  var target = null;         /* desired target language right now */

  function readSaved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function online() { return navigator.onLine !== false; }
  function combo() { return document.querySelector(".goog-te-combo"); }

  function mount() {
    if (document.getElementById("google_translate_element")) return;
    var host = document.createElement("div");
    host.id = "google_translate_element";
    host.setAttribute("aria-hidden", "true");
    document.body.appendChild(host);
  }

  function loadScript() {
    if (loaded || !online()) return;
    loaded = true;
    mount();
    window.googleTranslateElementInit = function () {
      try {
        var G = window.google && window.google.translate;
        if (!G || !G.TranslateElement) return;
        new G.TranslateElement({ pageLanguage: "auto", includedLanguages: "en,bn", autoDisplay: false },
          "google_translate_element");
        push(10);
      } catch (e) { /* widget failed to initialise — keep original content */ }
    };
    var s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    s.async = true;
    s.onerror = function () { loaded = false; };  /* allow a retry once online */
    (document.head || document.documentElement).appendChild(s);
  }

  /* Google injects the .goog-te-combo asynchronously, so retry briefly.
     Always dispatch (even for the same value) so newly rendered content is
     (re)translated; the combo populates its options a tick after creation. */
  function push(tries) {
    if (!target || target === "off") return;
    var c = combo();
    if (c && c.options && c.options.length) {
      try {
        c.value = target;
        c.dispatchEvent(new Event("change", { bubbles: true }));
        return;
      } catch (e) { /* ignore — leave original text */ }
    }
    if (tries > 0) setTimeout(function () { push(tries - 1); }, 250);
  }

  function setTarget(l) {
    target = (l === "bn" || l === "en") ? l : "off";
    save(target);
    if (target === "off" || !online()) return;
    loadScript();
    push(12);
  }

  /* Our SPA replaces #root.innerHTML on every render, discarding the <font>
     wrappers Google injects. Google only re-scans when the combo value
     actually changes, so we hop to the other language and straight back to
     force a fresh translation of the newly rendered content. We hook the app
     render (App.js calls GT.refresh) instead of a DOM observer, because
     observing Google's own injected nodes would loop forever. */
  function refresh(tries) {
    if (!target || target === "off") return;
    if (!loaded) { loadScript(); }
    if (!document.querySelector(".translatable-content")) return;
    var c = combo();
    if (c && c.options && c.options.length) {
      var other = target === "bn" ? "en" : "bn";
      try {
        c.value = other;
        c.dispatchEvent(new Event("change", { bubbles: true }));
        c.value = target;
        c.dispatchEvent(new Event("change", { bubbles: true }));
      } catch (e) { /* ignore — leave original text */ }
      return;
    }
    if ((tries || 0) < 10) setTimeout(function () { refresh((tries || 0) + 1); }, 250);
  }

  window.addEventListener("online", function () { if (target && target !== "off") setTarget(target); });

  window.GT = {
    /* The native language is the source of truth: init follows I18N.getLang()
       (passed as `fallback`). A saved gtLang is honored only when it is "off",
       i.e. the visitor explicitly turned machine translation off. */
    init: function (fallback) {
      var s = readSaved();
      target = (s === "off") ? "off" : (fallback === "en" ? "en" : "bn");
      save(target);
      if (target !== "off") { loadScript(); push(12); }
      /* Google rewrites <html lang> to the translation source language; keep it
         aligned with our own selection so the lang attribute stays accurate. */
      if (typeof MutationObserver !== "undefined") {
        new MutationObserver(function () {
          var want = document.documentElement.getAttribute("data-lang") || "bn";
          if (document.documentElement.getAttribute("lang") !== want) {
            document.documentElement.setAttribute("lang", want);
          }
        }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
      }
    },
    setTarget: setTarget,
    refresh: refresh,
    getTarget: function () { return target; }
  };
})();
