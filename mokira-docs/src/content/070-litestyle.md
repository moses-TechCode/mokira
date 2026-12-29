## LiteStyle
`import 'mokira/css';` gives you these classes.

| Group | Classes |
|---|---|
| Display | block, inline, inline-block, flex, inline-flex, grid, contents, hidden |
| Flex | flex-row, flex-col, flex-wrap, flex-1, items-{start,center,end,stretch}, justify-{start,center,end,between,around} |
| Grid | grid-cols-{1-4}, col-span-{1,2} |
| Spacing | p, px, py, pt, pr, pb, pl, m, mx, my, mt, mr, mb, ml, gap, each with -{0,1,2,3,4,6,8,12,16}; margins also -auto |
| Size | w-{full,auto,1/2}, h-{full,auto,screen}, min-h-screen, max-w-{sm,md,lg} |
| Text | text-{xs,sm,base,lg,xl,2xl,4xl}, text-{left,center,right}, font-{normal,medium,semibold,bold,sans}, leading-normal, tracking-wide |
| Borders | border, border-0, border-2, border-solid, rounded, rounded-{md,lg,xl,full} |
| Color | text-, bg-, border-, ring- followed by a color |
| Effects | shadow, shadow-{sm,md,lg}, opacity-{0,50,100}, ring-2 |
| Position | static, relative, absolute, fixed, sticky, inset-0, top-0, right-0, bottom-0, left-0, z-{10,20,50} |
| Motion | scale-{95,100,105}, rotate-45, transition, transition-all, duration-{150,300}, ease-{in,out} |

**Colors:** white, black, transparent, and slate, gray, red, orange, yellow, green, emerald, teal, cyan, blue, indigo, purple, pink with shades 50, 100 to 900, and 950. Example: `bg-blue-600`.

**Variants**
- Screen (mobile first): `sm:` 640px, `md:` 768px, `lg:` 1024px, `xl:` 1280px, `2xl:` 1536px
- State: `hover:`, `focus:`, `focus-visible:`, `active:`, `disabled:`, `checked:`, `first:`, `last:`, `odd:`, `even:`, `group-hover:` (parent needs class `group`)
- Theme: `dark:`
- Combine them: `md:hover:bg-blue-700`

**Arbitrary values:** `w-[250px]`, `p-[13px]`, `bg-[#123456]`, `text-[18px]`. Only plain lengths, hex, rgb/hsl colors, z-index and opacity are accepted; `calc()` is not.

In an app, `mokira/css` contains only the classes found in `index.html` and `src/`, in development and production.

**Dynamic names** such as `bg-${color}-500` are not detected. Write full names: `{ red: 'bg-red-500' }[color]`.

**Dark mode:** put `className="dark"` on a parent, then use `dark:bg-slate-900`.

**Plain HTML:** copy `mokira/dist/style/lite.css` and add `<link rel="stylesheet" href="lite.css">`.

