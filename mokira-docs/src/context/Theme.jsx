import { createContext, useContext, useEffect } from 'mokira';
import { useStorage } from 'mokira/storage';

const Theme = createContext({ choice: 'system', setChoice() {} });
export const useTheme = () => useContext(Theme);

export function ThemeProvider({ children }) {
  const [saved, setChoice] = useStorage('docs-theme', 'system');
  const choice = ['light', 'dark'].includes(saved) ? saved : 'system';
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => { document.documentElement.dataset.theme = choice === 'system' ? (media.matches ? 'dark' : 'light') : choice; };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [choice]);
  return <Theme.Provider value={{ choice, setChoice }}>{children}</Theme.Provider>;
}
