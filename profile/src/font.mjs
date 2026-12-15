import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const FONT_FILES = {
  400: '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2',
  700: '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2',
};

const loadFont = async (path) => readFile(fileURLToPath(import.meta.resolve(path)));

const decodeXml = (value) =>
  value.replace(/&(amp|lt|gt|quot);/g, (_, name) => ({ amp: '&', lt: '<', gt: '>', quot: '"' })[name]);

function usedCharacters(body, isBold) {
  const texts = [...body.matchAll(/<text([^>]*)>([^<]*)<\/text>/g)]
    .filter(([, attributes]) => attributes.includes('class="b"') === isBold)
    .map(([, , content]) => decodeXml(content));
  return [...new Set(texts.join(''))].sort().join('');
}

export async function embedFont(body) {
  const faces = await Promise.all(
    Object.entries(FONT_FILES).map(async ([weight, path]) => {
      const characters = usedCharacters(body, weight === '700');
      if (!characters) return '';
      const subset = await subsetFont(await loadFont(path), characters, { targetFormat: 'woff2' });
      return `@font-face{font-family:'JetBrains Mono';font-weight:${weight};src:url(data:font/woff2;base64,${subset.toString('base64')}) format('woff2')}`;
    }),
  );
  return faces.join('');
}
