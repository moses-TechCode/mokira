#!/usr/bin/env node
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

async function loadConfig() {
    const file = resolve("lite.config.js");
    if (!existsSync(file)) return {};
    const config = (await import(pathToFileURL(file))).default;
    const object = v => v && typeof v === "object" && !Array.isArray(v);
    if (!object(config))
        throw new Error("lite.config.js must `export default` an object");
    for (const key of ["style", "server", "build", "preview", "resolve"]) {
        if (key in config && !object(config[key]))
            throw new Error(`lite.config.js: "${key}" must be an object`);
    }
    if (config.plugins && !Array.isArray(config.plugins))
        throw new Error('lite.config.js: "plugins" must be an array');
    const port = config.server?.port;
    if (
        port !== undefined &&
        !(Number.isInteger(port) && port > 0 && port < 65536)
    )
        throw new Error('lite.config.js: "server.port" must be a port number');
    if (
        config.style?.darkMode &&
        !["class", "media"].includes(config.style.darkMode)
    )
        throw new Error(
            "lite.config.js: style.darkMode must be 'class' or 'media'"
        );
    for (const group of Object.values(config.style?.theme?.extend || {})) {
        for (const v of Object.values(group)) {
            if (/[{};<]/.test(String(v)))
                throw new Error(`lite.config.js: unsafe theme value "${v}"`);
        }
    }
    return config;
}

async function main() {
    const { values, positionals } = parseArgs({
        allowPositionals: true,
        options: { port: { type: "string" }, host: { type: "boolean" } }
    });
    const command = positionals[0];
    if (!["dev", "build", "preview"].includes(command))
        throw new Error(
            "Usage: lite dev | build | preview [--port 3000] [--host]"
        );
    const vite = await import("vite");
    const { default: liteStyle } = await import("../src/style/vite.js");
    const { style, entry, alias, plugins = [], ...user } = await loadConfig();
    const flags = {
        ...(values.port && { port: Number(values.port) }),
        ...(values.host && { host: true })
    };

    const config = vite.mergeConfig(
        {
            configFile: false,
            root: process.cwd(),
            base: "./",
            envPrefix: "LITE_",
            esbuild: { jsx: "automatic", jsxImportSource: "mokira" },
            resolve: { dedupe: ["mokira"], alias: alias || {} },
            optimizeDeps: { exclude: ["mokira"] },
            build: { outDir: "dist" },
            plugins: [
                liteStyle({ config: { style } }),
                entry && {
                    name: "lite-entry",
                    transformIndexHtml: {
                        order: "pre",
                        handler: html =>
                            html.replace(
                                "/src/main.jsx",
                                "/" + entry.replace(/^\.?\//, "")
                            )
                    }
                },
                ...plugins
            ]
        },
        vite.mergeConfig(user, { server: flags, preview: flags })
    );

    if (command === "build") return vite.build(config);
    const server =
        command === "dev"
            ? await (await vite.createServer(config)).listen()
            : await vite.preview(config);
    server.printUrls();
}

main().catch(error => {
    console.error(`lite: ${error.message}`);
    process.exit(1);
});
