import { createRoot } from 'react-dom/client'
import '@fontsource/bungee/latin-400.css'
import '@fontsource/nunito/latin-600.css'
import '@fontsource/nunito/latin-700.css'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/nunito/latin-900.css'
import './index.css'
import App from './App.jsx'
import { installIconTokens } from './game/uiIcons.js'
installIconTokens();
import { NativeBridge } from './services/nativeBridge.js'

// Initialize native mobile bridges (Capacitor, AdMob, Back Button)
if (typeof window !== 'undefined') {
  window.__nativeBridge = NativeBridge;
}
NativeBridge.init();

// Defense-in-depth frame-busting clickjacking protection
if (typeof window !== 'undefined' && window.top !== window.self) {
  try {
    window.top.location = window.self.location;
  } catch {
    document.documentElement.innerHTML = '';
  }
}

createRoot(document.getElementById('root')).render(
  <App />
)
// Inline pre-boot splash (index.html) hands over to the in-app boot shell.
requestAnimationFrame(() => { const pb = document.getElementById('preBoot'); if (pb) pb.remove(); });
