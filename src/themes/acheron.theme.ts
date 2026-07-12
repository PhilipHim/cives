import { coreTheme } from './core.theme';

// =======================================================
// Acheron Theme
// Palette: Crimson
// =======================================================

export const acheronTheme = {
  ...coreTheme,

  product: {
    name: 'Acheron',
    palette: 'Crimson',
  },

  accent: {
    rgb: '180,70,90',
    primary: '#B4465A',
    hover: '#C45A6E',
    dark: '#7A2030',
    soft: 'rgba(180,70,90,0.08)',
    medium: 'rgba(180,70,90,0.18)',
    strong: 'rgba(180,70,90,0.35)',
    glow: 'rgba(180,70,90,0.22)',
    border: 'rgba(180,70,90,0.30)',
  },

  feedback: {
    rgb: '225,200,140',
    primary: '#E1C88C',
    hover: '#EBD5A0',
    dark: '#A89050',
    soft: 'rgba(225,200,140,0.08)',
    border: 'rgba(225,200,140,0.30)',
  },

  gradients: {
    hero: `
      radial-gradient(
        circle at center,
        rgba(180,70,90,.18) 0%,
        rgba(180,70,90,.08) 45%,
        transparent 100%
      )
    `,
    surface: `
      linear-gradient(
        180deg,
        rgba(255,255,255,.02) 0%,
        rgba(255,255,255,.01) 100%
      )
    `,
    card: `
      linear-gradient(
        180deg,
        rgba(255,255,255,.03),
        rgba(255,255,255,.01)
      ),
      radial-gradient(
        circle at top,
        rgba(180,70,90,.15),
        transparent 70%
      ),
      #171717
    `,
    button: `
      linear-gradient(
        135deg,
        #B4465A,
        #7A2030
      )
    `,
    border: `
      linear-gradient(
        135deg,
        rgba(255,255,255,.10),
        rgba(180,70,90,.45),
        rgba(255,255,255,.05)
      )
    `,
  },

  effects: {
    glowSmall: '0 0 20px rgba(180,70,90,.12)',
    glowMedium: '0 0 35px rgba(180,70,90,.18)',
    glowLarge: '0 0 70px rgba(180,70,90,.22)',
  },
};
