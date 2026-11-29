export type ColorCategory = 'canvas' | 'surface' | 'silver' | 'accent';

export interface BrandColorToken {
  id: string;
  name: string;
  hex: string;
  rgb: string;
  ratioShare: string;
  category: ColorCategory;
  role: string;
  contrastNote: string;
}

export interface TypographySpec {
  id: string;
  role: string;
  fontFamily: string;
  cssFamily: string;
  weights: string;
  sample: string;
  scaleLabel: string;
  tracking: string;
  lineHeight: string;
  usage: string;
}

export interface LogoAssetSpec {
  id: string;
  title: string;
  filePath: string;
  dimensions: string;
  backgroundMode: 'dark-framed' | 'transparent' | 'checkerboard';
  description: string;
}

export type AppSection = 'overview' | 'identity' | 'palette' | 'typography';
