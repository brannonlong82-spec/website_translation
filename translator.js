/**
 * GHL Custom Website Translation Widget - Header Integrated
 * Author: Brannon Long
 * Description: Self-injecting vanilla JS translation widget that docks into
 *              the main menu header (with fixed top-right fallback).
 */

(function () {
  if (window.GHLTranslatorLoaded) return;
  window.GHLTranslatorLoaded = true;

  const RTL_LANGS = ['ar', 'fa', 'ps', 'he'];
  const FLAG_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/flag-icon-css/6.6.6/flags/4x3';

  // 1. Inject Scoped CSS Styles
  const style = document.createElement('style');
  style.id = 'ghl-translate-styles';
  style.textContent = `
    #ghl-translate-wrapper {
      position: relative;
      display: inline-flex;
      align-items: center;
      z-index: 9999;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      flex-shrink: 0;
    }
    /* Fallback only when no header/nav container exists */
    #ghl-translate-wrapper.ghl-translate-fixed {
      position: fixed;
      top: 16px;
      right: 16px;
      z-index: 999999;
    }
    #ghl-translate-dropdown {
      position: relative;
      background: #ffffff;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
      border: 1px solid #e5e7eb;
      min-width: 148px;
    }
    .ghl-translate-toggle {
      background: #ffffff;
      border: none;
      border-radius: 8px;
      padding: 7px 11px;
      font-size: 13px;
      font-weight: 600;
      color: #374151;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      outline: none;
      width: 100%;
      text-align: left;
      white-space: nowrap;
    }
    .ghl-translate-toggle:hover {
      background: #f9fafb;
    }
    .ghl-translate-menu {
      display: none;
      position: absolute;
      top: calc(100% + 6px);
      right: 0;
      min-width: 195px;
      flex-direction: column;
      background: #ffffff;
      border-radius: 8px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.16);
      border: 1px solid #e5e7eb;
      max-height: 260px;
      overflow-y: auto;
      z-index: 1000000;
    }
    [dir="rtl"] .ghl-translate-menu {
      right: auto;
      left: 0;
    }
    .ghl-translate-menu.active {
      display: flex;
    }
    .ghl-lang-option {
      padding: 8px 12px;
      font-size: 13px;
      color: #4b5563;
      background: transparent;
      border: none;
      text-align: left;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 9px;
      transition: background 0.15s;
      white-space: nowrap;
    }
    .ghl-lang-option:hover {
      background: #eff6ff;
      color: #1d4ed8;
    }
    .ghl-flag-icon {
      width: 18px;
      height: 13px;
      object-fit: cover;
      border-radius: 2px;
      box-shadow: 0 0 1px rgba(0, 0, 0, 0.3);
      flex-shrink: 0;
    }
    /* Hide Google's native clutter & banner frames */
    .goog-te-banner-frame,
    .skiptranslate > iframe.goog-te-banner-frame,
    #goog-gt-tt,
    .goog-tooltip {
      display: none !important;
    }
    body {
      top: 0px !important;
      position: static !important;
    }
    #google_translate_element {
      display: none !important;
    }
    @media (max-width: 768px) {
      #ghl-translate-dropdown {
        min-width: auto;
      }
      .ghl-translate-toggle {
        padding: 6px 8px;
      }
      #ghl-current-lang {
        display: none;
      }
    }
  `;
  document.head.appendChild(style);

  // 2. Create Custom Widget HTML Structure
  const wrapper = document.createElement('div');
  wrapper.id = 'ghl-translate-wrapper';
  wrapper.innerHTML = `
    <div id="ghl-translate-dropdown">
      <button type="button" class="ghl-translate-toggle" id="ghl-toggle-btn" aria-expanded="false" aria-label="Select language">
        <img class="ghl-flag-icon" src="${FLAG_BASE}/us.svg" alt="US Flag">
        <span id="ghl-current-lang">English</span>
      </button>
      <div class="ghl-translate-menu" id="ghl-menu" role="menu">
        <button type="button" class="ghl-lang-option" data-lang="en" data-text="English" data-flag="us"><img class="ghl-flag-icon" src="${FLAG_BASE}/us.svg" alt=""> English</button>
        <button type="button" class="ghl-lang-option" data-lang="es" data-text="Español" data-flag="es"><img class="ghl-flag-icon" src="${FLAG_BASE}/es.svg" alt=""> Español</button>
        <button type="button" class="ghl-lang-option" data-lang="fr" data-text="Français" data-flag="fr"><img class="ghl-flag-icon" src="${FLAG_BASE}/fr.svg" alt=""> Français</button>
        <button type="button" class="ghl-lang-option" data-lang="de" data-text="Deutsch" data-flag="de"><img class="ghl-flag-icon" src="${FLAG_BASE}/de.svg" alt=""> Deutsch</button>
        <button type="button" class="ghl-lang-option" data-lang="zh-CN" data-text="中文" data-flag="cn"><img class="ghl-flag-icon" src="${FLAG_BASE}/cn.svg" alt=""> 中文 (Chinese)</button>
        <button type="button" class="ghl-lang-option" data-lang="ja" data-text="日本語" data-flag="jp"><img class="ghl-flag-icon" src="${FLAG_BASE}/jp.svg" alt=""> 日本語 (Japanese)</button>
        <button type="button" class="ghl-lang-option" data-lang="ko" data-text="한국어" data-flag="kr"><img class="ghl-flag-icon" src="${FLAG_BASE}/kr.svg" alt=""> 한국어 (Korean)</button>
        <button type="button" class="ghl-lang-option" data-lang="he" data-text="עברית" data-flag="il"><img class="ghl-flag-icon" src="${FLAG_BASE}/il.svg" alt=""> עברית (Hebrew)</button>
        <button type="button" class="ghl-lang-option" data-lang="ar" data-text="العربية" data-flag="sa"><img class="ghl-flag-icon" src="${FLAG_BASE}/sa.svg" alt=""> العربية (Arabic)</button>
        <button type="button" class="ghl-lang-option" data-lang="ps" data-text="پښتو" data-flag="af"><img class="ghl-flag-icon" src="${FLAG_BASE}/af.svg" alt=""> پښتو (Pashto)</button>
        <button type="button" class="ghl-lang-option" data-lang="fa" data-text="فارسی" data-flag="ir"><img class="ghl-flag-icon" src="${FLAG_BASE}/ir.svg" alt=""> فارسی (Farsi)</button>
      </div>
    </div>
    <div id="google_translate_element"></div>
  `;

  // 3. Mount Into Main Menu Header (with fallback)
  function findHeaderTarget() {
    const selectors = [
      '[data-ghl-translate-slot]',
      '.nav-menu-wrapper',
      '.header-nav',
      'header nav',
      '[class*="nav-menu"]',
      'header',
    ];
    for (const selector of selectors) {
      const el = document.querySelector(selector);
      if (el) return el;
    }
    return null;
  }

  function mountWidget() {
    const target = findHeaderTarget();
    if (target) {
      wrapper.classList.remove('ghl-translate-fixed');
      if (target.hasAttribute('data-ghl-translate-slot')) {
        target.appendChild(wrapper);
      } else {
        // Place at the right end of flex/nav headers if possible
        const computed = window.getComputedStyle(target);
        if (computed.display !== 'flex' && computed.display !== 'grid') {
          target.style.display = 'flex';
          target.style.alignItems = 'center';
          target.style.justifyContent = 'space-between';
          target.style.gap = '12px';
        }
        target.appendChild(wrapper);
      }
      return true;
    }
    wrapper.classList.add('ghl-translate-fixed');
    document.body.appendChild(wrapper);
    return false;
  }

  // Retry briefly in case GHL renders the header asynchronously
  let attempts = 0;
  const mountInterval = setInterval(() => {
    attempts += 1;
    const mountedToHeader = mountWidget();
    if (mountedToHeader || attempts >= 20) {
      clearInterval(mountInterval);
    }
  }, 250);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountWidget);
  } else {
    mountWidget();
  }

  // 4. Toggle Menu Visibility & Event Handling
  const toggleBtn = document.getElementById('ghl-toggle-btn');
  const menu = document.getElementById('ghl-menu');

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = menu.classList.toggle('active');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('click', () => {
    menu.classList.remove('active');
    toggleBtn.setAttribute('aria-expanded', 'false');
  });

  // 5. Trigger Google Translate Programmatically
  function triggerGoogleTranslate(langCode) {
    const select = document.querySelector('.goog-te-combo');
    if (select) {
      select.value = langCode;
      select.dispatchEvent(new Event('change'));
    }
  }

  // Handle Language Selection Clicks
  document.querySelectorAll('.ghl-lang-option').forEach((button) => {
    button.addEventListener('click', () => {
      const langCode = button.getAttribute('data-lang');
      const langText = button.getAttribute('data-text');
      const flagCountry = button.getAttribute('data-flag');

      document.getElementById('ghl-current-lang').textContent = langText;
      toggleBtn.querySelector('img').src = `${FLAG_BASE}/${flagCountry}.svg`;
      menu.classList.remove('active');
      toggleBtn.setAttribute('aria-expanded', 'false');

      document.documentElement.setAttribute(
        'dir',
        RTL_LANGS.includes(langCode) ? 'rtl' : 'ltr'
      );

      triggerGoogleTranslate(langCode);
    });
  });

  // 6. Initialize Google Translate Engine
  window.googleTranslateElementInit = function () {
    new google.translate.TranslateElement(
      {
        pageLanguage: 'en',
        includedLanguages: 'en,es,fr,de,zh-CN,ja,ko,he,ar,ps,fa',
        autoDisplay: false,
      },
      'google_translate_element'
    );
  };

  const script = document.createElement('script');
  script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  script.async = true;
  document.body.appendChild(script);
})();
