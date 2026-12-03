import './style.css';
import './loopit-game.css';
import { installLoopitCompatibility } from './runtime-shim.js';

installLoopitCompatibility();

// Run the published game bundle locally against the open compatibility layer.
// Neither the Loopit share-page chrome nor its hosted runtime is loaded.
const root = document.getElementById('root');
let gameStarted = false;
const showStartError = () => {
  if (gameStarted || !root) return;
  gameStarted = true;
  root.innerHTML = '<main style="position:fixed;inset:0;display:grid;place-content:center;gap:14px;background:#0b0a12;color:#f5d680;font:700 16px system-ui;text-align:center;padding:24px"><div style="font-size:24px">NEON FURY</div><div>Não foi possível iniciar o menu.</div><div style="font-size:13px;color:#ddd">Feche e abra o jogo novamente. Se continuar, envie uma captura desta tela.</div><button onclick="location.reload()" style="margin:auto;border:1px solid #f5d680;border-radius:12px;padding:12px 24px;background:#241d10;color:#f5d680;font-weight:800">TENTAR DE NOVO</button></main>';
};
window.addEventListener('error', (event) => {
  if (!gameStarted && event.target?.tagName === 'SCRIPT') showStartError();
});
window.addEventListener('unhandledrejection', () => showStartError());
const gameScript = document.createElement('script');
gameScript.src = `${import.meta.env.BASE_URL || './'}game.js`;
gameScript.async = false;
gameScript.onerror = showStartError;
document.head.appendChild(gameScript);
