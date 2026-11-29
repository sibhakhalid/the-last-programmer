export type AtmosphereMode = 'dusk' | 'storm' | 'night';

export type CameraPresetId =
  'overview' | 'boulevard' | 'power-station' | 'comm-tower' | 'street-level';

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  description: string;
}

export interface AtmosphereConfig {
  id: AtmosphereMode;
  label: string;
  skyTop: string;
  skyHorizon: string;
  fogColor: string;
  fogDensity: number;
  sunColor: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  streetLightIntensity: number;
  exposure: number;
}

export interface CompatibleAssetSource {
  id: string;
  name: string;
  provider: 'Kenney' | 'Quaternius' | 'Poly Pizza';
  category: 'building' | 'vehicle' | 'vegetation' | 'infrastructure';
  license: string;
  glbUrl?: string;
}
