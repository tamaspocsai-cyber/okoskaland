import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// Szándékosan StrictMode nélkül: a dupla effekt-futtatás fejlesztői módban
// kétszer indítaná el a hangos felolvasást.
createRoot(document.getElementById('root')!).render(<App />);
