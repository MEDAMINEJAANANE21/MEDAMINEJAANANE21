const LIGHT = {
  name: 'light',
  card: '#F1F7FD',
  border: '#CBDDEE',
  text: '#0A1826',
  muted: '#52677C',
  accent: '#1273D0',
  tile: '#E1EDF8',
  squares: ['#DDE9F5', '#AFD5F5', '#62AEEA', '#1273D0', '#0A3F7A'],
  // Reversed against the dark ramp so that shadows stay darker than skin in both modes.
  portrait: ['#062347', '#CFE6F9'],
  portraitMiddle: ['#0A3F7A', '#1273D0', '#62AEEA'],
  shine: '#FFFFFF',
};

const DARK = {
  name: 'dark',
  card: '#091220',
  border: '#1B2D45',
  text: '#F0F7FF',
  muted: '#8DA3BC',
  accent: '#5BB8FF',
  tile: '#111F33',
  squares: ['#12203A', '#0D3D6E', '#1261AE', '#1F8CEB', '#6CC4FF'],
  portrait: ['#0D2C50', '#D3ECFF'],
  portraitMiddle: ['#0F4C8C', '#1C7FDA', '#5BB8FF'],
  shine: '#E6F5FF',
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
