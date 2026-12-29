import { useState, useEffect } from "mokira";
import { ThemeProvider, useTheme } from "./context/Theme";
import { useHashRoute } from "./hooks/useHashRoute";
import { docs } from "./content";
import SearchDialog from "./components/SearchDialog";
import Home from "./pages/Home";
import Examples from "./pages/Examples";
import Documentation from "./pages/Documentation";

function Header({ docsPage, menu, onMenu, onSearch }) {
    const { choice, setChoice } = useTheme();
    return (
        <header>
            {docsPage && (
                <button
                    className="menu"
                    aria-label="Menu"
                    aria-expanded={menu}
                    onClick={onMenu}
                >
                    ☰
                </button>
            )}
            <a className="brand" href="#/">
                <svg
                    width="28"
                    height="28"
                    viewBox="0 0 32 32"
                    aria-hidden="true"
                >
                    <rect width="32" height="32" rx="8" fill="#7c3aed" />
                    <path
                        d="M7 23V9l9 9 9-9v14"
                        fill="none"
                        stroke="#fff"
                        stroke-width="3"
                    />
                </svg>
                Mokira
            </a>
            <a href="#/docs/introduction">Docs</a>
            <a href="#/examples">Examples</a>
            <button className="search" onClick={onSearch} aria-label="Search">
                ⌕<span> Search Ctrl K</span>
            </button>
            <select
                aria-label="Theme"
                value={choice}
                onChange={e => setChoice(e.target.value)}
            >
                <option value="system">System</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
            </select>
        </header>
    );
}

export default function App() {
    const [section = "", id, anchor] = useHashRoute();
    const [menu, setMenu] = useState(false);
    const [searching, setSearching] = useState(false);
    const page = section === "docs" ? docs.find(d => d.id === id) : null;

    useEffect(() => {
        setMenu(false);
        document.title = page ? `${page.title} · Mokira` : "Mokira Docs";
        if (!page) scrollTo(0, 0);
    }, [section, id]);
    useEffect(() => {
        const key = e => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setSearching(true);
            }
        };
        addEventListener("keydown", key);
        return () => removeEventListener("keydown", key);
    }, []);

    return (
        <ThemeProvider>
            <button
                className="skip"
                onClick={() => {
                    const m = document.getElementById("content");
                    m.setAttribute("tabindex", "-1");
                    m.focus();
                }}
            >
                Skip to content
            </button>
            <Header
                docsPage={!!page}
                menu={menu}
                onMenu={() => setMenu(!menu)}
                onSearch={() => setSearching(true)}
            />
            {section === "" ? (
                <Home />
            ) : section === "examples" ? (
                <Examples />
            ) : page ? (
                <Documentation page={page} anchor={anchor} menu={menu} />
            ) : (
                <main id="content" className="wide">
                    <h1>Page not found</h1>
                    <p>That address doesn't match any page.</p>
                    <a className="btn" href="#/">
                        Go home
                    </a>
                </main>
            )}
            {searching && <SearchDialog onClose={() => setSearching(false)} />}
        </ThemeProvider>
    );
}
