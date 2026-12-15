const LIGHT = {
  name: 'light',
  card: '#FBF3EC',
  border: '#EAD3CC',
  text: '#1E0B0C',
  muted: '#7A5E5A',
  accent: '#E1141A',
  tile: '#F6E6E0',
  squares: ['#F1E2DD', '#F7C6BF', '#F08A80', '#E1141A', '#9A0B10'],
  // Reversed against the dark ramp so that shadows stay darker than skin in both modes.
  portrait: ['#4A0507', '#FBD9D3'],
  portraitMiddle: ['#9A0B10', '#E1141A', '#F08A80'],
  shine: '#FFFFFF',
};

const DARK = {
  name: 'dark',
  card: '#140A0B',
  border: '#2E1A1C',
  text: '#FBF3EC',
  muted: '#A98F8B',
  accent: '#FF5A5E',
  tile: '#211214',
  squares: ['#24100F', '#5A0D12', '#9A1218', '#E1141A', '#FF5A5E'],
  portrait: ['#420C10', '#FFC4BF'],
  portraitMiddle: ['#7A0F14', '#C4141A', '#FF5A5E'],
  shine: '#FFD9D6',
};

export const THEMES = [LIGHT, DARK];

const toRgb = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

const toHex = (rgb) => `#${rgb.map((value) => Math.round(value).toString(16).padStart(2, '0')).join('')}`;

export function mix(from, to, ratio) {
  const target = toRgb(to);
  return toHex(toRgb(from).map((value, index) => value + (target[index] - value) * ratio));
}

export function portraitShades(theme, count) {
  const stops = [theme.portrait[0], ...theme.portraitMiddle, theme.portrait[1]];
  return Array.from({ length: count }, (_, index) => {
    const position = (index / (count - 1)) * (stops.length - 1);
    const start = Math.min(Math.floor(position), stops.length - 2);
    return mix(stops[start], stops[start + 1], position - start);
  });
}

export function luminance(hex) {
  const [red, green, blue] = toRgb(hex);
  return (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
}
