/* Akalantos of Grimwell — Analytics com consentimento (LGPD) e gancho Search Console.
   Desligado por padrão enquanto site/config.json -> analytics.provider / ID estiver vazio:
   zero scripts externos, zero cookies, zero banner até ser configurado.
   Respeita Do-Not-Track (DNT) e Global Privacy Control (GPC). */
(function () {
  'use strict';

  var STORAGE_KEY = 'ak_consent_v1';
  var state = {
    configured: false,
    provider: '',
    plausibleDomain: '',
    plausibleScript: 'https://plausible.io/js/script.tagged-events.js',
    ga4Id: '',
    loaded: false,
    consent: null, // 'granted' | 'denied' | null
    preview: false
  };

  function dntActive() {
    return navigator.doNotTrack === '1'
      || window.doNotTrack === '1'
      || navigator.msDoNotTrack === '1'
      || navigator.globalPrivacyControl === true;
  }

  function readConsent() {
    try {
      var v = localStorage.getItem(STORAGE_KEY);
      return (v === 'granted' || v === 'denied') ? v : null;
    } catch (e) {
      return null;
    }
  }

  function saveConsent(val) {
    state.consent = val;
    try { localStorage.setItem(STORAGE_KEY, val); } catch (e) {}
  }

  function setSearchConsoleMeta(token) {
    if (!token || typeof token !== 'string') return;
    var clean = token.trim();
    if (!clean) return;
    var meta = document.querySelector('meta[name="google-site-verification"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'google-site-verification';
      document.head.appendChild(meta);
    }
    meta.content = clean;
  }

  function loadProviderScript() {
    if (state.loaded || !state.configured || state.consent !== 'granted' || dntActive()) return;
    state.loaded = true;

    if (state.provider === 'plausible' && state.plausibleDomain) {
      var s = document.createElement('script');
      s.defer = true;
      s.setAttribute('data-domain', state.plausibleDomain);
      s.src = state.plausibleScript;
      document.head.appendChild(s);
      window.plausible = window.plausible || function () {
        (window.plausible.q = window.plausible.q || []).push(arguments);
      };
      return;
    }

    if (state.provider === 'ga4' && /^G-[A-Z0-9]+$/i.test(state.ga4Id)) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied' });
      window.gtag('js', new Date());
      window.gtag('config', state.ga4Id, { anonymize_ip: true });
      var g = document.createElement('script');
      g.async = true;
      g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(state.ga4Id);
      document.head.appendChild(g);
    }
  }

  function showBanner(visible) {
    var el = document.getElementById('consent-banner');
    if (!el) return;
    el.hidden = !visible;
  }

  function wireUi() {
    var accept = document.getElementById('consent-accept');
    var decline = document.getElementById('consent-decline');
    var manageWrap = document.getElementById('rodape-privacidade-wrap');
    var manageBtn = document.getElementById('btn-privacidade');

    if (accept) {
      accept.addEventListener('click', function () {
        saveConsent('granted');
        showBanner(false);
        loadProviderScript();
      });
    }
    if (decline) {
      decline.addEventListener('click', function () {
        saveConsent('denied');
        showBanner(false);
      });
    }
    if (manageWrap && (state.configured || state.preview)) {
      manageWrap.hidden = false;
    }
    if (manageBtn) {
      manageBtn.addEventListener('click', function () {
        showBanner(true);
      });
    }
  }

  function init(config) {
    var seo = (config && config.seo) || {};
    setSearchConsoleMeta(seo.googleSiteVerification);

    var a = (config && config.analytics) || {};
    var provider = typeof a.provider === 'string' ? a.provider.trim().toLowerCase() : '';
    var pDom = typeof a.plausibleDomain === 'string' ? a.plausibleDomain.trim() : '';
    var gId = typeof a.ga4MeasurementId === 'string' ? a.ga4MeasurementId.trim() : '';

    state.provider = provider;
    state.plausibleDomain = pDom;
    if (typeof a.plausibleScript === 'string' && /^https:\/\//.test(a.plausibleScript.trim())) {
      state.plausibleScript = a.plausibleScript.trim();
    }
    state.ga4Id = gId;
    state.configured = (provider === 'plausible' && !!pDom) || (provider === 'ga4' && /^G-[A-Z0-9]+$/i.test(gId));
    state.preview = /[?&]consentPreview=1\b/.test(window.location.search);

    wireUi();

    if (dntActive()) {
      showBanner(false);
      return;
    }
    if (!state.configured) {
      showBanner(state.preview);
      return;
    }

    state.consent = readConsent();
    if (state.consent === 'granted') {
      loadProviderScript();
      showBanner(false);
    } else if (state.consent === 'denied') {
      showBanner(false);
    } else {
      showBanner(true);
    }
  }

  function track(eventName, props) {
    if (!state.configured || state.consent !== 'granted' || dntActive() || !eventName) return;
    if (state.provider === 'plausible' && typeof window.plausible === 'function') {
      window.plausible(eventName, props ? { props: props } : undefined);
    } else if (state.provider === 'ga4' && typeof window.gtag === 'function') {
      window.gtag('event', eventName, props || {});
    }
  }

  window.AKAnalytics = {
    init: init,
    track: track,
    isEnabled: function () { return state.configured && state.consent === 'granted' && !dntActive(); }
  };
})();
