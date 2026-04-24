/**
 * popup.js — React Icons SVG Downloader
 * Verifica se a aba ativa é o site do react-icons e atualiza o status.
 */

document.addEventListener('DOMContentLoaded', async () => {
  const dot = document.getElementById('status-dot');
  const statusText = document.getElementById('status-text');

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (tab && tab.url && tab.url.includes('react-icons.github.io/react-icons/icons/')) {
      dot.classList.add('active');
      statusText.textContent = '✓ Extensão ativa nesta página';
    } else if (tab && tab.url && tab.url.includes('react-icons.github.io')) {
      dot.classList.add('inactive');
      statusText.textContent = 'Navegue até uma categoria de ícones';
    } else {
      dot.classList.add('inactive');
      statusText.textContent = 'Abra o React Icons para usar';
    }
  } catch (err) {
    dot.classList.add('error');
    statusText.textContent = 'Erro ao verificar a aba atual';
  }
});
