/**
 * content.js — React Icons SVG Downloader (v2)
 *
 * Estrutura real do site react-icons.github.io:
 *   <div class="item" tabindex="0">
 *     <div class="icon h2"><svg ...></svg></div>
 *     <div class="name">md Md10Mp</div>   ← nome com prefixo da lib
 *   </div>
 *
 * Estratégia:
 *   - Seleciona todos os `div.item` que contenham `div.name` e `svg`
 *   - Extrai o nome do ícone a partir de `div.name` (remove prefixo da lib)
 *   - Injeta botão de download absoluto no hover
 */

(function () {
  'use strict';

  if (window.__riDlLoaded) return;
  window.__riDlLoaded = true;

  // ─── Extrai o nome "limpo" do ícone ──────────────────────────────────────
  // O texto em div.name é algo como "md Md10Mp" → retorna "Md10Mp"
  // Pega a última "palavra" que começa com maiúscula
  function getIconName(itemEl) {
    const nameEl = itemEl.querySelector('.name');
    if (!nameEl) return null;

    const text = nameEl.textContent.trim();
    // Pega o último token que começa com letra maiúscula (o nome real do ícone)
    const parts = text.split(/\s+/);
    for (let i = parts.length - 1; i >= 0; i--) {
      if (/^[A-Z]/.test(parts[i])) return parts[i];
    }
    return text.replace(/\s+/g, ''); // fallback
  }

  // ─── Extrai e serializa o SVG ─────────────────────────────────────────────
  function extractSvgString(itemEl) {
    const svgEl = itemEl.querySelector('svg');
    if (!svgEl) return null;

    const clone = svgEl.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

    // Garante viewBox
    if (!clone.hasAttribute('viewBox')) {
      const w = svgEl.getAttribute('width') || 24;
      const h = svgEl.getAttribute('height') || 24;
      clone.setAttribute('viewBox', `0 0 ${w} ${h}`);
    }

    clone.setAttribute('width', '24');
    clone.setAttribute('height', '24');
    clone.removeAttribute('focusable');
    clone.removeAttribute('aria-hidden');
    clone.removeAttribute('class');

    // Substitui currentColor por preto para exportação
    ['fill', 'stroke'].forEach((attr) => {
      if (clone.getAttribute(attr) === 'currentColor') {
        clone.setAttribute(attr, '#000000');
      }
    });
    clone.querySelectorAll('[fill="currentColor"]').forEach((el) => el.setAttribute('fill', '#000000'));
    clone.querySelectorAll('[stroke="currentColor"]').forEach((el) => el.setAttribute('stroke', '#000000'));

    return '<?xml version="1.0" encoding="UTF-8"?>\n' + clone.outerHTML;
  }

  // ─── Download via background ──────────────────────────────────────────────
  function downloadSvg(svgString, fileName) {
    chrome.runtime.sendMessage({ action: 'downloadSVG', svgData: svgString, fileName });
  }

  // ─── Toast ────────────────────────────────────────────────────────────────
  function showToast(message, type = 'info') {
    let container = document.getElementById('ri-dl-toasts');
    if (!container) {
      container = document.createElement('div');
      container.id = 'ri-dl-toasts';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `ri-toast ri-toast--${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('ri-toast--in'));
    setTimeout(() => {
      toast.classList.remove('ri-toast--in');
      setTimeout(() => toast.remove(), 350);
    }, 2800);
  }

  // ─── Botão de download ────────────────────────────────────────────────────
  function createBtn(itemEl) {
    const btn = document.createElement('button');
    btn.className = 'ri-dl-btn';
    btn.setAttribute('title', 'Baixar como SVG');
    btn.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
        '<polyline points="8 12 12 17 16 12"></polyline>' +
        '<line x1="12" y1="5" x2="12" y2="17"></line>' +
        '<line x1="5" y1="20" x2="19" y2="20"></line>' +
      '</svg>';

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const name = getIconName(itemEl);
      if (!name) { showToast('❌ Nome do ícone não encontrado', 'error'); return; }

      const svg = extractSvgString(itemEl);
      if (!svg) { showToast('❌ SVG não encontrado', 'error'); return; }

      downloadSvg(svg, `${name}.svg`);
      showToast(`⬇ ${name}.svg`, 'success');
    });

    return btn;
  }

  // ─── Menu de contexto (botão direito) ────────────────────────────────────
  // Alternativa extra: também dispara o download pelo menu de contexto nativo
  // (implementado via menu flutuante custom já que extensões MV3 não têm acesso
  //  ao contextMenus API em content scripts diretamente)

  function attachContextMenu(itemEl) {
    itemEl.addEventListener('contextmenu', (e) => {
      // Remove menu de contexto anterior se existir
      const old = document.getElementById('ri-ctx-menu');
      if (old) old.remove();

      e.preventDefault();
      e.stopPropagation();

      const name = getIconName(itemEl);
      if (!name) return;

      const menu = document.createElement('div');
      menu.id = 'ri-ctx-menu';
      menu.className = 'ri-ctx-menu';
      menu.style.top = `${e.clientY + window.scrollY}px`;
      menu.style.left = `${e.clientX + window.scrollX}px`;

      const menuItem = document.createElement('button');
      menuItem.className = 'ri-ctx-menu__item';
      menuItem.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
          '<polyline points="8 12 12 17 16 12"></polyline>' +
          '<line x1="12" y1="5" x2="12" y2="17"></line>' +
          '<line x1="5" y1="20" x2="19" y2="20"></line>' +
        '</svg>' +
        ` Baixar ${name}.svg`;

      menuItem.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const svg = extractSvgString(itemEl);
        if (svg) {
          downloadSvg(svg, `${name}.svg`);
          showToast(`⬇ ${name}.svg`, 'success');
        }
        menu.remove();
      });

      menu.appendChild(menuItem);
      document.body.appendChild(menu);

      // Fecha ao clicar fora
      const closeMenu = () => { menu.remove(); document.removeEventListener('click', closeMenu); };
      setTimeout(() => document.addEventListener('click', closeMenu), 10);
    });
  }

  // ─── Transforma o div.name em link de download ───────────────────────────
  function makeNameClickable(itemEl) {
    const nameEl = itemEl.querySelector('.name');
    if (!nameEl || nameEl.dataset.riDlLink) return;
    nameEl.dataset.riDlLink = '1';

    const name = getIconName(itemEl);
    if (!name) return;

    // Substitui o conteúdo por um <a> estilizado
    const originalText = nameEl.textContent.trim();
    nameEl.innerHTML = '';

    const link = document.createElement('a');
    link.className = 'ri-dl-name-link';
    link.textContent = originalText;
    link.title = `Baixar ${name}.svg`;
    link.href = '#';

    link.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const svg = extractSvgString(itemEl);
      if (!svg) { showToast('❌ SVG não encontrado', 'error'); return; }

      downloadSvg(svg, `${name}.svg`);
      showToast(`⬇ ${name}.svg`, 'success');
    });

    nameEl.appendChild(link);
  }

  // ─── Injeção principal ────────────────────────────────────────────────────
  function inject() {
    // Seleciona todos os div.item que tenham um SVG dentro (ícones reais)
    const items = document.querySelectorAll('div.item');

    items.forEach((itemEl) => {
      if (itemEl.dataset.riDl) return; // já processado
      if (!itemEl.querySelector('svg')) return; // pula itens sem SVG

      itemEl.dataset.riDl = '1';

      // Garante position:relative para posicionar o botão de hover
      const pos = window.getComputedStyle(itemEl).position;
      if (pos === 'static') itemEl.style.position = 'relative';

      // 1) Botão flutuante no hover (canto inferior direito)
      const btn = createBtn(itemEl);
      itemEl.appendChild(btn);
      itemEl.addEventListener('mouseenter', () => btn.classList.add('ri-dl-btn--show'));
      itemEl.addEventListener('mouseleave', () => btn.classList.remove('ri-dl-btn--show'));

      // 2) Nome do ícone vira link de download
      makeNameClickable(itemEl);

      // 3) Menu de contexto (botão direito)
      attachContextMenu(itemEl);
    });
  }

  // ─── Observer para SPA / lazy-loading ────────────────────────────────────
  setTimeout(inject, 800);

  let debounceTimer = null;
  const observer = new MutationObserver(() => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(inject, 400);
  });
  observer.observe(document.body, { childList: true, subtree: true });

  window.addEventListener('beforeunload', () => observer.disconnect());
})();
