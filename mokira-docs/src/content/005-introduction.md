## Introduction
Mokira is a small, experimental UI library with JSX, hooks, a router, storage and LiteStyle utility CSS. It has its own renderer. It is not React, and LiteStyle is not Tailwind.

### Project structure
    index.html        page shell
    lite.config.js    optional settings
    public/           files copied as they are
    src/main.jsx      entry point
    src/App.jsx       root component

### JSX
JSX is turned into Mokira elements at build time. Use `{}` for JavaScript values and `className` for CSS classes. Text is always escaped.
