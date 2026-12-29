## Configuration
All optional. Also accepts Vite settings such as `server` and `build`.
`lite.config.js`
```js
export default {
  style: {
    darkMode: 'class',   // or 'media' to follow the device setting
    reset: true,         // false removes the base reset
    safelist: ['bg-red-500'],
    theme: { extend: {
      colors: { primary: '#2563eb' },
      spacing: { 18: '4.5rem' },
      borderRadius: { card: '1.25rem' },
      fontFamily: { display: 'system-ui, sans-serif' },
      screens: { tablet: '900px' }
    } }
  }
};
```
Then use `bg-primary p-18 rounded-card font-display tablet:flex`.

