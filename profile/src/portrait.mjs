import sharp from 'sharp';

export const PORTRAIT_GRID = 40;
export const PORTRAIT_SHADES = 7;

const OPAQUE_THRESHOLD = 128;

function percentile(sorted, ratio) {
  return sorted[Math.round((sorted.length - 1) * ratio)];
}

export async function readPortrait(file, crop) {
  const { width, height } = await sharp(file).metadata();
  const side = Math.min(Math.round(width * crop.size), height);
  const pixels = await sharp(file)
    .ensureAlpha()
    .extract({ left: Math.round(width * crop.left), top: Math.round(height * crop.top), width: side, height: side })
    .resize(PORTRAIT_GRID, PORTRAIT_GRID, { kernel: 'lanczos3' })
    .raw()
    .toBuffer();

  const cells = Array.from({ length: PORTRAIT_GRID * PORTRAIT_GRID }, (_, index) => {
    const [red, green, blue, alpha] = pixels.subarray(index * 4, index * 4 + 4);
    const brightness = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    return {
      column: index % PORTRAIT_GRID,
      row: Math.floor(index / PORTRAIT_GRID),
      brightness: alpha >= OPAQUE_THRESHOLD ? brightness : null,
    };
  });

  const sorted = cells.flatMap(({ brightness }) => (brightness === null ? [] : [brightness])).sort((a, b) => a - b);
  const darkest = percentile(sorted, 0.03);
  const brightest = percentile(sorted, 0.97);

  return cells.map(({ column, row, brightness }) => {
    if (brightness === null) return { column, row, shade: null };
    const ratio = Math.min(Math.max((brightness - darkest) / (brightest - darkest), 0), 1);
    return { column, row, shade: Math.round(ratio * (PORTRAIT_SHADES - 1)) };
  });
}
