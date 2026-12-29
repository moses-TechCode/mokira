#!/usr/bin/env node
import {
    cpSync,
    copyFileSync,
    existsSync,
    mkdirSync,
    readFileSync,
    readdirSync,
    renameSync,
    statSync,
    writeFileSync
} from "node:fs";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { createInterface } from "node:readline/promises";

const root = fileURLToPath(new URL("..", import.meta.url));
const release = JSON.parse(
    readFileSync(join(root, "package.json"), "utf8")
).mokira;

async function main() {
    const { values, positionals } = parseArgs({
        allowPositionals: true,
        options: {
            template: { type: "string", default: "basic" },
            local: { type: "string" }
        }
    });
    let target = positionals[0];
    if (!target && process.stdin.isTTY) {
        const rl = createInterface({
            input: process.stdin,
            output: process.stdout
        });
        target = (await rl.question("Project name: ")).trim();
        rl.close();
    }
    if (!target)
        throw new Error(
            "Usage: create-mokira <project-name> [--template basic] [--local mokira.tgz]"
        );

    const dir = resolve(target),
        name = basename(dir);
    if (name.length > 214 || !/^[a-z0-9~-][a-z0-9._~-]*$/.test(name))
        throw new Error(
            `"${name}" is not a valid package name. Use lowercase letters, digits and hyphens.`
        );
    if (
        existsSync(dir) &&
        (!statSync(dir).isDirectory() || readdirSync(dir).length)
    )
        throw new Error(`"${target}" already exists and is not empty`);
    const templates = readdirSync(join(root, "templates"));
    if (!templates.includes(values.template))
        throw new Error(`Unknown template. Available: ${templates.join(", ")}`);

    const tarball = values.local && resolve(values.local);
    if (tarball && !(existsSync(tarball) && tarball.endsWith(".tgz")))
        throw new Error("--local needs a .tgz made with `npm pack`");
    const engine = process.env.MOKIRA_ENGINE || release.engine;
    if (!tarball && !engine)
        throw new Error(
            "No published Mokira package is configured yet. Use --local <mokira.tgz>."
        );

    cpSync(join(root, "templates", values.template), dir, { recursive: true });
    renameSync(join(dir, "gitignore"), join(dir, ".gitignore"));
    let dependency =
        engine === "mokira"
            ? `^${release.version}`
            : `npm:${engine}@^${release.version}`;
    if (tarball) {
        mkdirSync(join(dir, "vendor"));
        copyFileSync(tarball, join(dir, "vendor", basename(tarball)));
        dependency = `file:vendor/${basename(tarball)}`;
    }
    writeFileSync(
        join(dir, "package.json"),
        JSON.stringify(
            {
                name,
                version: "0.0.0",
                private: true,
                type: "module",
                scripts: {
                    dev: "mokira dev",
                    build: "mokira build",
                    preview: "mokira preview"
                },
                dependencies: { mokira: dependency }
            },
            null,
            2
        ) + "\n"
    );
    console.log(
        `\nCreated ${name}. Next:\n  cd "${target}"\n  npm install\n  npm run dev`
    );
}

main().catch(error => {
    console.error(`create-mokira: ${error.message}`);
    process.exit(1);
});
