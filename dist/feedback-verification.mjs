let loading;

function loadTurnstile() {
  if (window.turnstile?.render) return Promise.resolve(window.turnstile);
  if (!loading) loading = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const timer = setTimeout(failed, 15000);
    function failed() {
      clearTimeout(timer);
      script.remove();
      loading = undefined;
      reject(new Error('verification_unavailable'));
    }
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onerror = failed;
    script.onload = () => {
      if (!window.turnstile?.render) return failed();
      clearTimeout(timer);
      resolve(window.turnstile);
    };
    document.head.append(script);
  });
  return loading;
}

export function challengeLanguage(locale) {
  return ['bn', 'ur', 'mr', 'ta', 'te'].includes(locale) ? 'auto' : locale;
}

// Request a new single-use token on every attempt, even when retrying the same note.
export async function verifyVisitor(container, locale, signal) {
  const config = await fetch('/api/config', {signal: AbortSignal.any([signal, AbortSignal.timeout(10000)])});
  const sitekey = config.ok && (await config.json()).feedbackSiteKey;
  if (!sitekey) throw new Error('verification_unavailable');
  const api = await loadTurnstile();
  signal.throwIfAborted();
  let widget, timer, cancel;
  try {
    return await new Promise((resolve, reject) => {
      cancel = () => { reject(new Error('verification_failed')); return true; };
      signal.addEventListener('abort', cancel, {once:true});
      timer = setTimeout(cancel, 180000);
      widget = api.render(container, {
        sitekey, action: 'feedback', language: challengeLanguage(locale),
        appearance: 'interaction-only', size: container.closest('form').querySelector('[type=submit]').clientWidth < 300 ? 'compact' : 'normal',
        retry: 'never', 'response-field': false, 'refresh-expired': 'never', 'refresh-timeout': 'never',
        'before-interactive-callback': () => requestAnimationFrame(() => {
          container.scrollIntoView({block:'nearest'});
          container.querySelector('iframe')?.focus({preventScroll:true});
        }),
        callback: resolve, 'error-callback': cancel, 'timeout-callback': cancel,
        'expired-callback': cancel, 'unsupported-callback': cancel,
      });
    });
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', cancel);
    if (widget != null) api.remove(widget);
    container.replaceChildren();
  }
}
