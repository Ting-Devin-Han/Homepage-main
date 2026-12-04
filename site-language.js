(() => {
  'use strict';

  const button = document.getElementById('site-language-toggle');
  if (!button) return;
  const label = button.querySelector('span');
  const storageKey = 'ting-han-homepage-language-v2';
  const localFile = location.protocol === 'file:';
  const normalize = value => value === 'en' ? 'en' : value === 'zh' || value === 'zh-CN' ? 'zh-CN' : null;
  const translations = new Map();
  const dynamic = new WeakMap();
  let preference = null;
  let canStore = true;
  try { preference = normalize(localStorage.getItem(storageKey)); }
  catch (_) { canStore = false; }
  const pageLanguage = normalize(new URL(location.href).searchParams.get('lang'));
  let language = pageLanguage || preference || 'zh-CN';

  function add(node, write, zh, en) {
    if (!translations.has(node)) translations.set(node, []);
    translations.get(node).push([write, zh, en]);
  }
  const writeText = (node, value) => { node.textContent = value; };
  const writeMarkup = (node, value) => { node.innerHTML = value; };
  document.querySelectorAll('[data-en]').forEach(node =>
    add(node, writeText, node.textContent, node.dataset.en));
  // Only authored static HTML fragments are registered here.
  document.querySelectorAll('[data-en-html]').forEach(node =>
    add(node, writeMarkup, node.innerHTML, node.dataset.enHtml));
  for (const [suffix, name] of [
    ['aria', 'aria-label'], ['placeholder', 'placeholder'], ['alt', 'alt'],
    ['title', 'title'], ['content', 'content']
  ]) {
    const attribute = 'data-en-' + suffix;
    document.querySelectorAll('[' + attribute + ']').forEach(node =>
      add(node, (element, text) => element.setAttribute(name, text),
        node.getAttribute(name), node.getAttribute(attribute)));
  }

  function updateLocalLinks() {
    if (!localFile && canStore && !pageLanguage) return;
    document.querySelectorAll('nav.nav-links a[href]').forEach(link => {
      const href = link.getAttribute('href');
      if (!/^[\w-]+\.html(?:[?#].*)?$/.test(href)) return;
      const url = new URL(href, location.href);
      url.searchParams.set('lang', language === 'en' ? 'en' : 'zh');
      link.setAttribute('href', url.pathname.split('/').pop() + url.search + url.hash);
    });
  }

  function render() {
    document.documentElement.lang = language;
    const index = language === 'en' ? 2 : 1;
    for (const [node, entries] of translations) {
      if (!node.isConnected) { translations.delete(node); continue; }
      for (const entry of entries) entry[0](node, entry[index]);
    }
    const english = language === 'en';
    label.textContent = english ? '中文' : 'EN';
    label.lang = english ? 'zh-CN' : 'en';
    button.setAttribute('aria-label', english ? 'Switch to Chinese' : '切换为英文');
    updateLocalLinks();
    document.dispatchEvent(new CustomEvent('site-language-change', { detail: language }));
  }

  window.siteLanguage = {
    get current() { return language; },
    pick(en, zh) { return language === 'en' ? en : zh; },
    setText(node, en, zh) {
      if (!node) return;
      const old = dynamic.get(node);
      const others = (translations.get(node) || []).filter(item => item !== old);
      const entry = [writeText, zh, en];
      dynamic.set(node, entry);
      translations.set(node, [...others, entry]);
      writeText(node, language === 'en' ? en : zh);
    }
  };
  render();
  button.hidden = false;
  button.addEventListener('click', () => {
    language = language === 'en' ? 'zh-CN' : 'en';
    try { localStorage.setItem(storageKey, language); }
    catch (_) { canStore = false; }
    if (localFile || !canStore || pageLanguage) {
      const url = new URL(location.href);
      url.searchParams.set('lang', language === 'en' ? 'en' : 'zh');
      try { history.replaceState(history.state, '', url); } catch (_) {}
    }
    render();
  });
})();
