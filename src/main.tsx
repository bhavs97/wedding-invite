import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {resolvePublicAssetUrl} from './lib/publicAsset.ts';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const swUrl = resolvePublicAssetUrl('sw.js');
    navigator.serviceWorker.register(swUrl).catch(() => {
      // ignore SW registration failure in restricted preview frames
    });
  });
}
