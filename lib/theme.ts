const spacingScale = {
  xs: "var(--md-sys-spacing-xs)",
  sm: "var(--md-sys-spacing-sm)",
  md: "var(--md-sys-spacing-md)",
  lg: "var(--md-sys-spacing-lg)",
  xl: "var(--md-sys-spacing-xl)",
} as const;

const elevationScale = {
  1: "var(--md-sys-elevation-1)",
  2: "var(--md-sys-elevation-2)",
  3: "var(--md-sys-elevation-3)",
  4: "var(--md-sys-elevation-4)",
  5: "var(--md-sys-elevation-5)",
} as const;

const radiusScale = {
  s: "var(--radius-s)",
  m: "var(--radius-m)",
  l: "var(--radius-l)",
  xl: "var(--radius-xl)",
  pill: "999px",
} as const;

const surfaceTokens = {
  surface: "--md-sys-color-surface",
  surfaceBright: "--md-sys-color-surface-bright",
  surfaceDim: "--md-sys-color-surface-dim",
  container: "--md-sys-color-surface-container",
  containerLow: "--md-sys-color-surface-container-low",
  containerLowest: "--md-sys-color-surface-container-lowest",
  containerHigh: "--md-sys-color-surface-container-high",
  containerHighest: "--md-sys-color-surface-container-highest",
  variant: "--md-sys-color-surface-variant",
} as const;

export type SurfaceToken = keyof typeof surfaceTokens;
export type ElevationLevel = keyof typeof elevationScale;
export type SpacingKey = keyof typeof spacingScale;
export type RadiusKey = keyof typeof radiusScale;

export const materialTheme = {
  spacing: spacingScale,
  elevation: elevationScale,
  radius: radiusScale,
  surfaces: surfaceTokens,
} as const;

export const surfaceColor = (token: SurfaceToken = "surface") =>
  `hsl(var(${surfaceTokens[token]}))`;

export const elevation = (level: ElevationLevel = 1) =>
  elevationScale[level];

export const spacing = (size: SpacingKey = "md") => spacingScale[size];

export const radius = (size: RadiusKey = "m") => radiusScale[size];

