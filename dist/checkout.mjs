// Public Paddle.js token. Private API keys and signing secrets stay on the server.
const clientToken = 'live_6600bc8b0fa186864131188d1c3';

export function prepareCheckout(win, doc) {
  const url = new URL(win.location.href);
  if (url.origin !== 'https://knowyourmind.ai') return;
  // Paddle.js can automatically open an existing transaction from _ptxn.
  // During verification initialize only the bare default link, with no purchase path.
  if (url.search || url.hash) return;
  const script = doc.createElement('script');
  script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
  script.onload = () => {
    if (!win.location.search && !win.location.hash) win.Paddle.Initialize({ token: clientToken });
  };
  doc.head.append(script);
}

if (typeof window !== 'undefined') prepareCheckout(window, document);
