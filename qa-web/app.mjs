import { BROWSER_QA_ITERATIONS, runBrowserCryptoProbe } from './crypto-probe.mjs';

const browserStatus = document.querySelector('#browser-status');
const browserDetail = document.querySelector('#browser-detail');
const runButton = document.querySelector('#run-tests');
const runLabel = runButton.querySelector('span');
const progress = document.querySelector('#progress');
const resultsRoot = document.querySelector('#results');
const summary = document.querySelector('#summary');

const secure = window.isSecureContext;
const supported = Boolean(globalThis.crypto?.subtle && globalThis.crypto?.getRandomValues);
if (secure && supported) {
  browserStatus.textContent = 'COMPATÍVEL';
  browserStatus.className = 'status ok';
  browserDetail.textContent = 'Web Crypto API disponível em contexto seguro. Os testes locais estão liberados.';
  runButton.disabled = false;
} else {
  browserStatus.textContent = 'INDISPONÍVEL';
  browserStatus.className = 'status fail';
  browserDetail.textContent = !secure
    ? 'Esta página precisa ser aberta por HTTPS ou localhost para acessar a Web Crypto API.'
    : 'Este navegador não oferece os recursos criptográficos necessários.';
}

function renderResult(result) {
  const row = document.createElement('article');
  row.className = `result ${result.status === 'passed' ? 'pass' : 'fail'}`;
  const icon = document.createElement('span');
  icon.className = 'result-icon';
  icon.textContent = result.status === 'passed' ? 'PASSOU' : 'FALHOU';
  const copy = document.createElement('div');
  const heading = document.createElement('h3');
  heading.textContent = result.name;
  const detail = document.createElement('p');
  detail.textContent = result.detail;
  copy.append(heading, detail);
  row.append(icon, copy);
  resultsRoot.append(row);
}

runButton.addEventListener('click', async () => {
  runButton.disabled = true;
  runLabel.textContent = 'Executando…';
  progress.hidden = false;
  resultsRoot.replaceChildren();
  summary.hidden = true;
  const started = performance.now();
  try {
    const results = await runBrowserCryptoProbe({ onResult: renderResult });
    const passed = results.filter(item => item.status === 'passed').length;
    const failed = results.filter(item => item.status === 'failed').length;
    summary.hidden = false;
    summary.className = failed ? 'summary failed' : 'summary';
    summary.textContent = `${passed} aprovados · ${failed} falhas · ${((performance.now() - started) / 1000).toFixed(2)} s · ${BROWSER_QA_ITERATIONS.toLocaleString('pt-BR')} iterações PBKDF2`;
  } catch (error) {
    renderResult({
      name: 'Execução do teste web',
      status: 'failed',
      detail: error instanceof Error ? error.message : String(error),
    });
    summary.hidden = false;
    summary.className = 'summary failed';
    summary.textContent = 'A execução não foi concluída.';
  } finally {
    progress.hidden = true;
    runButton.disabled = false;
    runLabel.textContent = 'Executar novamente';
  }
});
