// @ts-nocheck
import {
  colors,
  typography,
  spacing,
  radius,
  dimensions,
  elevation,
} from "../src";

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const outputPath = resolve(import.meta.dirname, "../dist/tokens.css");

const toKebabCase = (name: string) =>
  name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

const generateColorTokens = (theme: keyof typeof colors) =>
  Object.entries(colors[theme])
    .map(([name, value]) => `    --geo-color-${toKebabCase(name)}: ${value};`)
    .join("\n");

const spacingTokens = Object.entries(spacing)
  .map(([name, value]) => `    --geo-spacing-${name}: ${value}px;`)
  .join("\n");

const radiusTokens = Object.entries(radius)
  .map(([name, value]) => `    --geo-radius-${name}: ${value}px;`)
  .join("\n");

const dimensionTokens = Object.entries(dimensions)
  .map(([name, value]) => `    --geo-${toKebabCase(name)}: ${value}px;`)
  .join("\n");

const elevationTokens = Object.entries(elevation)
  .map(([name, value]) => `    --geo-elevation-${name}: ${value};`)
  .join("\n");

const typographyTokens = Object.entries(typography)
  .flatMap(([name, value]) => [
    `    --geo-typography-${toKebabCase(name)}-font-family: ${value.fontFamily};`,
    `    --geo-typography-${toKebabCase(name)}-font-size: ${value.fontSize};`,
    `    --geo-typography-${toKebabCase(name)}-line-height: ${value.lineHeight};`,
    `    --geo-typography-${toKebabCase(name)}-font-weight: ${value.fontWeight};`,
  ])
  .join("\n");

const lightColorTokens = generateColorTokens("light");
const darkColorTokens = generateColorTokens("dark");

const content = `:root {
${lightColorTokens}

${spacingTokens}

${radiusTokens}

${dimensionTokens}

${elevationTokens}

${typographyTokens}
}

.dark {
${darkColorTokens}
}
`;

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, content);

console.log(`Generated ${outputPath}`);
