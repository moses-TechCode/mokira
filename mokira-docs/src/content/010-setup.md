## Setup
    npm create mokira@latest my-app
    cd my-app
    npm install
    npm run dev

**Not published yet**, so the first command does not work today. From the repository, with Node 18.3+:

    npm install
    mkdir -p ~/packs
    npm pack -w mokira -w create-mokira --pack-destination ~/packs
    cd ..
    npm exec --yes --package="$HOME/packs/create-mokira-0.1.0.tgz" -- create-mokira my-app --local ~/packs/mokira-0.1.0.tgz

`npm run build` writes to `dist/`, and `npm run preview` serves it. Add `-- --host` to reach the server from another device.

Mokira has its own renderer and hooks. It is not React, and LiteStyle is not Tailwind.

