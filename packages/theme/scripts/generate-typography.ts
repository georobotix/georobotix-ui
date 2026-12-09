// @ts-nocheck
import { typography } from '../src';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const outputPath = resolve(
    import.meta.dirname,
    '../dist/typography.css'
);

const htmlMappings: Record<string, string> = {
    displayLarge: 'h1',
    headlineLarge: 'h2',
    headlineSmall: 'h3',
    titleLarge: 'h4',
    titleMedium: 'h5',
};

const toKebabCase = (name: string) =>
    name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);

const typographyTokens = Object.entries(typography)
    .flatMap(([name, value]) => {
        const tokenName = toKebabCase(name);

        return [
            `    --geo-typography-${tokenName}-font-family: ${value.fontFamily};`,
            `    --geo-typography-${tokenName}-font-size: ${value.fontSize};`,
            `    --geo-typography-${tokenName}-line-height: ${value.lineHeight};`,
            `    --geo-typography-${tokenName}-font-weight: ${value.fontWeight};`,
        ];
    })
    .join('\n');

const typographyClasses = Object.entries(typography)
    .map(([name]) => {
        const tokenName = toKebabCase(name);

        return `.geo-typography-${tokenName} {
    font-family: var(--geo-typography-${tokenName}-font-family);
    font-size: var(--geo-typography-${tokenName}-font-size);
    line-height: var(--geo-typography-${tokenName}-line-height);
    font-weight: var(--geo-typography-${tokenName}-font-weight);
}`;
    })
    .join('\n\n');

const htmlElements = Object.entries(htmlMappings)
    .map(([name, element]) => {
        const tokenName = toKebabCase(name);

        return `${element} {
    font-family: var(--geo-typography-${tokenName}-font-family);
    font-size: var(--geo-typography-${tokenName}-font-size);
    line-height: var(--geo-typography-${tokenName}-line-height);
    font-weight: var(--geo-typography-${tokenName}-font-weight);
}`;
    })
    .join('\n\n');

const fontImports = `@import "@fontsource/roboto/400.css";
@import "@fontsource/roboto/500.css";
@import "@fontsource/roboto-mono/400.css";`

const content = `${fontImports}\n
:root {
${typographyTokens}
}

${typographyClasses}

${htmlElements}
`;

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, content);

console.log(`Generated ${outputPath}`);