import { Component } from 'react';

const TX = {
  uz: ['Sahifa ochilmadi', "Internetni tekshirib, qayta yuklang.", 'Qayta yuklash'],
  uzc: ['Саҳифа очилмади', 'Интернетни текшириб, қайта юкланг.', 'Қайта юклаш'],
  ru: ['Страница не открылась', 'Проверьте интернет и обновите страницу.', 'Обновить'],
};

// Oq ekran o'rniga tushunarli xabar
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  render() {
    if (!this.state.failed) return this.props.children;
    let lang = 'uz';
    try { lang = localStorage.getItem('mc_lang') || 'uz'; } catch { /* xotira yopiq */ }
    const [title, text, button] = TX[lang] || TX.uz;
    return (
      <div role="alert" className="card mx-auto my-16 max-w-sm p-8 text-center">
        <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100">{title}</h2>
        <p className="mb-5 mt-1 text-sm text-stone-500 dark:text-stone-400">{text}</p>
        <button type="button" className="btn-primary" onClick={() => window.location.reload()}>{button}</button>
      </div>
    );
  }
}
