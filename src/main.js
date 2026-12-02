import './style.css';
import './loopit-game.css';
import { installLoopitCompatibility } from './runtime-shim.js';

installLoopitCompatibility();

// Run the published game bundle locally against the open compatibility layer.
// Neither the Loopit share-page chrome nor its hosted runtime is loaded.
const gameScript = document.createElement('script');
gameScript.src = `${import.meta.env.BASE_URL || './'}game.js`;
gameScript.async = false;
document.head.appendChild(gameScript);
