# Mokira docs

    npm install
    npm run dev       # development
    npm run build     # output in dist/ (needs a server)
    npm run preview   # serve dist/
    npm run build && node single-file.js   # one offline HTML file
    python3 tests/site.py                  # browser tests, needs Playwright

- `src/content/`: one Markdown file per page; also add new ids to `src/content.js`
- `src/pages/`, `src/components/`, `src/examples/`
- `public/favicon.svg` and the logo in `src/App.jsx` are placeholders
