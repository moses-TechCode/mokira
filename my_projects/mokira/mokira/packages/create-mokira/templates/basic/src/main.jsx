import { createRoot } from 'mokira/dom';
import App from './App';
import 'mokira/css';
import './styles/global.css';

createRoot(document.getElementById('root')).render(<App />);
