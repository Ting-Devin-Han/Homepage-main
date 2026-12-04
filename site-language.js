(() => {
  'use strict';

  const button = document.getElementById('site-language-toggle');
  if (!button) return;
  const label = button.querySelector('span');
  const storageKey = 'ting-han-homepage-language';
  const translations = new Map();
  let language = 'en';
  try {
    if (localStorage.getItem(storageKey) === 'zh-CN') language = 'zh-CN';
  } catch (_) { /* Still support switching when storage is unavailable. */ }

  function translate(node, entry) {
    entry[0](node, entry[language === 'zh-CN' ? 2 : 1]);
  }
  function addTranslation(node, write, en, zh) {
    if (!translations.has(node)) translations.set(node, []);
    translations.get(node).push([write, en, zh]);
  }
  const writeText = (node, value) => { node.textContent = value; };
  const writeMarkup = (node, value) => { node.innerHTML = value; };

  document.querySelectorAll('[data-zh]').forEach(node =>
    addTranslation(node, writeText, node.textContent, node.dataset.zh));
  // These authored HTML fragments preserve links and emphasis in the bilingual biography.
  document.querySelectorAll('[data-zh-html]').forEach(node =>
    addTranslation(node, writeMarkup, node.innerHTML, node.dataset.zhHtml));
  for (const [selector, name, data] of [
    ['[data-zh-aria]', 'aria-label', 'zhAria'],
    ['[data-zh-placeholder]', 'placeholder', 'zhPlaceholder']
  ]) {
    document.querySelectorAll(selector).forEach(node =>
      addTranslation(node, (element, text) => element.setAttribute(name, text),
        node.getAttribute(name), node.dataset[data]));
  }

  function render() {
    document.documentElement.lang = language;
    for (const [node, entries] of translations) {
      if (!node.isConnected) { translations.delete(node); continue; }
      for (const entry of entries) translate(node, entry);
    }
    const chinese = language === 'zh-CN';
    label.textContent = chinese ? 'EN' : '中文';
    label.lang = chinese ? 'en' : 'zh-CN';
    button.setAttribute('aria-label', chinese ? '切换至英文' : 'Switch to Chinese');
  }

  // Update dynamic controls without losing their current state when switching language.
  window.siteLanguage = {
    setText(node, en, zh) {
      const entry = [writeText, en, zh];
      const others = (translations.get(node) || []).filter(item => item[0] !== writeText);
      translations.set(node, [...others, entry]);
      translate(node, entry);
    }
  };
  if (language === 'zh-CN') render();
  else button.setAttribute('aria-label', 'Switch to Chinese');
  button.hidden = false;
  button.addEventListener('click', () => {
    language = language === 'en' ? 'zh-CN' : 'en';
    try { localStorage.setItem(storageKey, language); } catch (_) {}
    render();
  });
})();
