export const theme = {
  colors: {
    dark: {
      background: '#070708',      // Ultra deep dark background
      surface: '#121214',         // Sleek surface card background
      surfaceSecondary: '#1C1C1E', // Secondary surface for inner modals/inputs
      text: '#FFFFFF',            // Crisp White Text
      textSecondary: '#8E8E93',   // Muted Grey Text
      textMuted: '#48484A',       // Dark Grey Text
      border: '#2C2C2E',          // Subtle Border Grey
    },
    light: {
      background: '#F2F2F7',      // Soft light grey background
      surface: '#FFFFFF',         // Pure White surface card background
      surfaceSecondary: '#E5E5EA', // Secondary surface for light modals/inputs
      text: '#1C1C1E',            // Dark Charcoal Text
      textSecondary: '#636366',   // Muted Grey Text for light mode
      textMuted: '#AEAEB2',       // Light Grey Text
      border: '#E5E5EA',          // Subtle Border light grey
    },
    // Constants shared across both modes
    primary: '#00E5FF',           // Neon Electric Cyan
    accent: '#8A2BE2',            // Neon Purple
    success: '#39FF14',           // Neon Green
    error: '#FF3B30',             // Neon Coral Red
    warning: '#FF9500',           // Vibrant Amber
    cardShadow: 'rgba(0, 0, 0, 0.1)',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 6,
    md: 12,
    lg: 20,
    xl: 30,
    round: 9999,
  },
  typography: {
    fontFamily: 'System',
    sizes: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 20,
      xl: 28,
      xxl: 44,
      giant: 64,
    },
  },
};
export type ThemeColors = typeof theme.colors.dark & {
  primary: string;
  accent: string;
  success: string;
  error: string;
  warning: string;
  cardShadow: string;
};
export type ColorPalette = typeof theme.colors;
