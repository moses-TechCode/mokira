const hues = { slate: [215, 25], gray: [220, 10], red: [0, 80], orange: [25, 90], yellow: [45, 92], green: [142, 65], emerald: [160, 75], teal: [173, 75], cyan: [190, 85], blue: [217, 88], indigo: [239, 80], purple: [270, 80], pink: [330, 80] };
const shades = { 50: 97, 100: 94, 200: 87, 300: 77, 400: 66, 500: 55, 600: 47, 700: 40, 800: 25, 900: 15, 950: 8 };

const colors = { white: '#ffffff', black: '#000000', transparent: 'transparent' };
for (const [name, [h, s]] of Object.entries(hues)) {
  for (const [shade, l] of Object.entries(shades)) colors[`${name}-${shade}`] = `hsl(${h} ${s}% ${l}%)`;
}

export function createTheme(extend = {}) {
  return {
    colors: { ...colors, ...extend.colors },
    spacing: { ...Object.fromEntries([0, 1, 2, 3, 4, 6, 8, 12, 16].map(n => [n, n ? `${n / 4}rem` : '0'])), ...extend.spacing },
    radius: { '': '0.25rem', md: '0.375rem', lg: '0.5rem', xl: '0.75rem', full: '9999px', ...extend.borderRadius },
    fonts: { sans: 'system-ui, sans-serif', ...extend.fontFamily },
    screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1536px', ...extend.screens }
  };
}
