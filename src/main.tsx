import { createRoot } from 'react-dom/client';
import App from './App';
import { preloadAssets } from './lib/preload-assets';
import './index.css';

preloadAssets();

createRoot(document.getElementById('root')!).render(<App />);
