import type {
  AtmosphereConfig,
  AtmosphereMode,
  CameraPreset,
  CompatibleAssetSource,
} from '../types/world';

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: 'City Panorama',
    position: [34, 22, 38],
    target: [0, 3, -2],
    description: 'High-angle overview of Sector 01 ruins, roads, and infrastructure.',
  },
  {
    id: 'boulevard',
    label: 'Broken Boulevard',
    position: [8, 4.5, 24],
    target: [-2, 1.8, -6],
    description: 'Destroyed arterial avenue with stranded vehicles and streetlights.',
  },
  {
    id: 'power-station',
    label: 'Power Station',
    position: [-14, 7.5, 19],
    target: [-24, 2.5, 6],
    description: 'Abandoned substation transformers, cooling arrays, and conduits.',
  },
  {
    id: 'comm-tower',
    label: 'Comm Tower',
    position: [15, 12, -8],
    target: [24, 9, -20],
    description: 'Fractured lattice communications spire and tilted relay dishes.',
  },
  {
    id: 'street-level',
    label: 'Street Level',
    position: [-2.8, 2.1, 14],
    target: [3, 2.4, -12],
    description: 'Ground-level perspective among overgrown concrete and streetlights.',
  },
];

export const ATMOSPHERE_CONFIGS: Record<AtmosphereMode, AtmosphereConfig> = {
  dusk: {
    id: 'dusk',
    label: 'Amber Dusk',
    skyTop: '#0B0E14',
    skyHorizon: '#422518',
    fogColor: '#1B1413',
    fogDensity: 0.0135,
    sunColor: '#FF9352',
    sunIntensity: 2.35,
    sunPosition: [42, 26, -32],
    hemiSky: '#6C7D96',
    hemiGround: '#191412',
    hemiIntensity: 0.72,
    streetLightIntensity: 7.5,
    exposure: 1.06,
  },
  storm: {
    id: 'storm',
    label: 'Ash Storm',
    skyTop: '#111419',
    skyHorizon: '#2D2A28',
    fogColor: '#1C1B1B',
    fogDensity: 0.021,
    sunColor: '#C99B7A',
    sunIntensity: 1.35,
    sunPosition: [28, 34, 18],
    hemiSky: '#7C8594',
    hemiGround: '#181716',
    hemiIntensity: 0.85,
    streetLightIntensity: 9.5,
    exposure: 1.0,
  },
  night: {
    id: 'night',
    label: 'Night Blackout',
    skyTop: '#040508',
    skyHorizon: '#141923',
    fogColor: '#090C11',
    fogDensity: 0.0155,
    sunColor: '#8CA6CC',
    sunIntensity: 0.95,
    sunPosition: [-35, 38, -28],
    hemiSky: '#3A4A63',
    hemiGround: '#08090B',
    hemiIntensity: 0.48,
    streetLightIntensity: 12.0,
    exposure: 1.12,
  },
};

/**
 * Registry documenting CC0-compatible external GLB drop-in slots from Kenney, Quaternius,
 * and Poly Pizza. Leaving `glbUrl` undefined uses the built-in procedural 3D kit with zero
 * network 404s; dropping a local `.glb` in `/public/models/` activates GLTF loading automatically.
 */
export const COMPATIBLE_ASSET_CATALOG: CompatibleAssetSource[] = [
  {
    id: 'kenney-city-roads',
    name: 'City Kit Roads & Overpass',
    provider: 'Kenney',
    category: 'infrastructure',
    license: 'CC0 1.0',
  },
  {
    id: 'kenney-car-kit',
    name: 'Stranded Transit & Utility Vehicles',
    provider: 'Kenney',
    category: 'vehicle',
    license: 'CC0 1.0',
  },
  {
    id: 'quaternius-nature',
    name: 'Post-Apocalyptic Overgrown Trees & Grass',
    provider: 'Quaternius',
    category: 'vegetation',
    license: 'CC0 1.0',
  },
  {
    id: 'polypizza-towers',
    name: 'Damaged Sci-Fi Towers & Relay Spires',
    provider: 'Poly Pizza',
    category: 'building',
    license: 'CC-BY / CC0',
  },
];
