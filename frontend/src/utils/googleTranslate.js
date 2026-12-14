export const SUPPORTED_LANGUAGES = [
  { code: 'en-GH', gtCode: 'en', label: 'English (Ghana)' },
  { code: 'en-US', gtCode: 'en', label: 'English (International)' },
  { code: 'ak', gtCode: 'ak', label: 'Twi (Akan)' },
  { code: 'ee', gtCode: 'ee', label: 'Ewe (Eʋegbe)' },
  { code: 'gaa', gtCode: 'gaa', label: 'Ga' },
  { code: 'ha', gtCode: 'ha', label: 'Hausa' },
  { code: 'yo', gtCode: 'yo', label: 'Yoruba (Yorùbá)' },
  { code: 'ig', gtCode: 'ig', label: 'Igbo' },
  { code: 'sw', gtCode: 'sw', label: 'Swahili (Kiswahili)' },
  { code: 'fr', gtCode: 'fr', label: 'French (Français)' },
  { code: 'es', gtCode: 'es', label: 'Spanish (Español)' },
  { code: 'pt', gtCode: 'pt', label: 'Portuguese (Português)' },
  { code: 'ar', gtCode: 'ar', label: 'Arabic (العربية)' },
  { code: 'de', gtCode: 'de', label: 'German (Deutsch)' },
  { code: 'it', gtCode: 'it', label: 'Italian (Italiano)' },
  { code: 'nl', gtCode: 'nl', label: 'Dutch (Nederlands)' },
  { code: 'ru', gtCode: 'ru', label: 'Russian (Русский)' },
  { code: 'zh-CN', gtCode: 'zh-CN', label: 'Chinese Simplified (简体中文)' },
  { code: 'zh-TW', gtCode: 'zh-TW', label: 'Chinese Traditional (繁體中文)' },
  { code: 'ja', gtCode: 'ja', label: 'Japanese (日本語)' },
  { code: 'ko', gtCode: 'ko', label: 'Korean (한국어)' },
  { code: 'hi', gtCode: 'hi', label: 'Hindi (हिन्दी)' },
  { code: 'tr', gtCode: 'tr', label: 'Turkish (Türkçe)' },
  { code: 'pl', gtCode: 'pl', label: 'Polish (Polski)' },
  { code: 'sv', gtCode: 'sv', label: 'Swedish (Svenska)' },
  { code: 'no', gtCode: 'no', label: 'Norwegian (Norsk)' },
  { code: 'da', gtCode: 'da', label: 'Danish (Dansk)' },
  { code: 'fi', gtCode: 'fi', label: 'Finnish (Suomi)' },
  { code: 'el', gtCode: 'el', label: 'Greek (Ελληνικά)' },
  { code: 'iw', gtCode: 'iw', label: 'Hebrew (עברית)' },
  { code: 'th', gtCode: 'th', label: 'Thai (ไทย)' },
  { code: 'vi', gtCode: 'vi', label: 'Vietnamese (Tiếng Việt)' },
  { code: 'id', gtCode: 'id', label: 'Indonesian (Bahasa Indonesia)' },
  { code: 'ms', gtCode: 'ms', label: 'Malay (Bahasa Melayu)' },
  { code: 'tl', gtCode: 'tl', label: 'Filipino (Tagalog)' },
  { code: 'uk', gtCode: 'uk', label: 'Ukrainian (Українська)' },
  { code: 'cs', gtCode: 'cs', label: 'Czech (Čeština)' },
  { code: 'ro', gtCode: 'ro', label: 'Romanian (Română)' },
  { code: 'hu', gtCode: 'hu', label: 'Hungarian (Magyar)' },
  { code: 'am', gtCode: 'am', label: 'Amharic (አማርኛ)' },
  { code: 'so', gtCode: 'so', label: 'Somali (Soomaali)' },
  { code: 'zu', gtCode: 'zu', label: 'Zulu (isiZulu)' },
  { code: 'xh', gtCode: 'xh', label: 'Xhosa (isiXhosa)' },
  { code: 'af', gtCode: 'af', label: 'Afrikaans' },
];

export const resolveGoogleTranslateCode = (langCode) => {
  if (!langCode) return 'en';
  if (langCode === 'tw') return 'ak';
  const match = SUPPORTED_LANGUAGES.find((l) => l.code === langCode);
  return match ? match.gtCode : langCode;
};

const setGoogTransCookie = (value) => {
  if (typeof document === 'undefined') return;
  const expires = value ? '' : '; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  document.cookie = `googtrans=${value}; path=/${expires}`;
  try {
    const hostParts = window.location.hostname.split('.');
    if (hostParts.length >= 2 && !window.location.hostname.includes('localhost')) {
      const rootDomain = `.${hostParts.slice(-2).join('.')}`;
      document.cookie = `googtrans=${value}; path=/; domain=${rootDomain}${expires}`;
    }
  } catch {
    // Ignore domain cookie errors
  }
};

export const ensureGoogleTranslateElement = () => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  if (!document.getElementById('google_translate_element')) {
    const container = document.createElement('div');
    container.id = 'google_translate_element';
    container.style.display = 'none';
    container.setAttribute('aria-hidden', 'true');
    document.body.appendChild(container);
  }

  window.googleTranslateElementInit = () => {
    if (window.google?.translate?.TranslateElement) {
      new window.google.translate.TranslateElement(
        { pageLanguage: 'en', autoDisplay: false },
        'google_translate_element',
      );
    }
  };

  if (!document.querySelector('script[data-google-translate="true"]')) {
    const script = document.createElement('script');
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    script.setAttribute('data-google-translate', 'true');
    document.head.appendChild(script);
  }
};

export const applyGoogleTranslateLanguage = (langCode) => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const gtCode = resolveGoogleTranslateCode(langCode);
  document.documentElement.lang = gtCode;

  if (gtCode === 'en') {
    setGoogTransCookie('');
    const combo = document.querySelector('.goog-te-combo');
    if (combo && combo.value !== 'en') {
      combo.value = 'en';
      combo.dispatchEvent(new Event('change'));
    }
    return;
  }

  setGoogTransCookie(`/en/${gtCode}`);
  ensureGoogleTranslateElement();

  let attempts = 0;
  const triggerCombo = () => {
    const combo = document.querySelector('.goog-te-combo');
    if (combo) {
      combo.value = gtCode;
      combo.dispatchEvent(new Event('change'));
      return;
    }
    attempts += 1;
    if (attempts < 25) {
      setTimeout(triggerCombo, 200);
    }
  };

  triggerCombo();
};
