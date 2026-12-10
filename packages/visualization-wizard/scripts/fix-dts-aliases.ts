// Rewrites the "@/..." path alias (tsconfig `paths`) in emitted declaration files to
// relative paths. vue-tsc keeps aliases as-is, and they don't resolve for consumers.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const distDir = resolve(import.meta.dirname, '../dist');

const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const fullPath = join(dir, entry.name);
        if (entry.isDirectory()) return walk(fullPath);
        return entry.name.endsWith('.d.ts') ? [fullPath] : [];
    });

// Matches `from "@/x"`, `import "@/x"` and `import("@/x")`.
const aliasPattern = /((?:from|import)\s*\(?\s*)(['"])@\/([^'"]+)\2/g;

let rewrittenFiles = 0;

for (const file of walk(distDir)) {
    const source = readFileSync(file, 'utf8');
    const output = source.replace(aliasPattern, (_match, prefix, quote, target) => {
        let relativePath = relative(dirname(file), join(distDir, target)).split('\\').join('/');
        if (!relativePath.startsWith('.')) relativePath = `./${relativePath}`;
        return `${prefix}${quote}${relativePath}${quote}`;
    });

    if (output !== source) {
        writeFileSync(file, output);
        rewrittenFiles++;
    }
}

console.log(`fix-dts-aliases: rewrote "@/" imports in ${rewrittenFiles} declaration file(s).`);
