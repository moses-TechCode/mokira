## Troubleshooting
- `ENOENT package.json`: you are in the wrong folder. Run `ls` and `cd` into the project.
- `/tmp` is read-only in Termux: use a folder under `~`.
- A class has no effect: check the dev server output for an unknown utility warning.
- Blank page from a file: build the single HTML file, since a normal `dist` build needs a server.

### Version notes
These pages describe Mokira 0.1.0, earlier called LiteJS. The command line tool is still `lite`.
