/**
 * background.js — React Icons SVG Downloader
 * Service Worker responsável por receber mensagens do content script
 * e acionar a API de downloads do Chrome.
 */

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action !== 'downloadSVG') return;

  const { svgData, fileName } = message;

  // Cria um Blob URL com os dados SVG
  // O service worker não tem acesso a URL.createObjectURL diretamente,
  // então usamos um data URL base64 para o download.
  const base64 = btoa(unescape(encodeURIComponent(svgData)));
  const dataUrl = `data:image/svg+xml;base64,${base64}`;

  chrome.downloads.download(
    {
      url: dataUrl,
      filename: fileName,
      saveAs: false, // Salva diretamente na pasta de downloads padrão
    },
    (downloadId) => {
      if (chrome.runtime.lastError) {
        console.error('[React Icons DL] Erro ao baixar:', chrome.runtime.lastError.message);
        sendResponse({ ok: false, error: chrome.runtime.lastError.message });
      } else {
        console.log(`[React Icons DL] Download iniciado — ID: ${downloadId} | ${fileName}`);
        sendResponse({ ok: true, downloadId });
      }
    }
  );

  // Indica ao Chrome que sendResponse será chamado de forma assíncrona
  return true;
});
