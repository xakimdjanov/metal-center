// Telegram ilovasi initData ni URL hash ichida beradi; sahifa yangilansa ham yo'qolmasin
export const getInitData = () => {
  try {
    const fresh = new URLSearchParams(window.location.hash.slice(1)).get('tgWebAppData');
    if (fresh) sessionStorage.setItem('mc_tg', fresh);
    return fresh || sessionStorage.getItem('mc_tg') || '';
  } catch { return ''; }
};
