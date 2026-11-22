/** Ari Sten — paleta oficial, inspirada no símbolo aprovado. */
export const colors = {
  brand: {
    deepTeal: '#003A4A',
    darkTeal: '#002F3D',
    turquoise: '#20DCCE',
    turquoisePressed: '#12B9AF',
    white: '#FFFFFF',
  },
  light: {
    background: '#F5FAFB',
    surface: '#FFFFFF',
    text: '#14333D',
    textSecondary: '#526970',
    border: '#CFDEE1',
    primary: '#006778',
    primaryText: '#FFFFFF',
    accent: '#087F78',
    accentText: '#FFFFFF',
    error: '#B3261E',
  },
  dark: {
    background: '#002C39',
    surface: '#063E4C',
    text: '#F8FEFF',
    textSecondary: '#B3D1D6',
    border: '#31616C',
    primary: '#20DCCE',
    primaryText: '#003A4A',
    accent: '#20DCCE',
    accentText: '#003A4A',
    error: '#FFB4AB',
  },
} as const;

export type ColorScheme = 'light' | 'dark';
export const getThemeColors = (scheme: ColorScheme) => colors[scheme];
