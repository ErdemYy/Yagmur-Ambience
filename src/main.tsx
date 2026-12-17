import { createRoot } from 'react-dom/client';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/playfair-display';
import './styles.css';
import './styles-motion.css';
import { App } from './app';
createRoot(document.getElementById('root')!).render(<App/>);
