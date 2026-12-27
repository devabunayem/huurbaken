export type MapPropertyFilter = "all" | "house" | "apartment" | "building";

export interface MapBuildingPlacement {
  id: string;
  model: "canal-house" | "townhouse" | "apartment-block";
  category: Exclude<MapPropertyFilter, "all">;
  /** Offset relative to city hub in Three.js world units */
  offset: [number, number];
  /** Y-axis rotation in radians */
  rotationY: number;
  /** Uniform scale multiplier */
  scale: number;
}

export interface MapCityHub {
  id: "amsterdam" | "rotterdam" | "utrecht" | "den-haag" | "eindhoven" | "apeldoorn";
  /** Three.js XZ position on the extruded nl-map.glb surface (Y = 0.6) */
  position: [number, number];
  /** Camera position when flying to this city */
  cameraOffset: [number, number, number];
  /** Dummy portfolio metrics (test data) */
  acquiredCount: number;
  avgClosingDays: number;
  portfolioLabel: string;
  featuredType: Exclude<MapPropertyFilter, "all">;
  buildings: MapBuildingPlacement[];
}

export const MAP_SURFACE_Y = 0.6;

export const MAP_CITY_HUBS: MapCityHub[] = [
  {
    id: "amsterdam",
    position: [-2.4, -2.0],
    cameraOffset: [4.2, 4.1, 6.2],
    acquiredCount: 46,
    avgClosingDays: 19,
    portfolioLabel: "€38M+",
    featuredType: "apartment",
    buildings: [
      { id: "ams-1", model: "canal-house", category: "house", offset: [-0.85, 0.35], rotationY: 0.25, scale: 0.72 },
      { id: "ams-2", model: "canal-house", category: "house", offset: [-0.15, -0.55], rotationY: 0.25, scale: 0.68 },
      { id: "ams-3", model: "apartment-block", category: "building", offset: [0.85, 0.45], rotationY: -0.35, scale: 0.62 },
      { id: "ams-4", model: "townhouse", category: "apartment", offset: [0.45, -0.85], rotationY: 0.1, scale: 0.7 },
    ],
  },
  {
    id: "rotterdam",
    position: [-4.8, 2.6],
    cameraOffset: [4.4, 4.3, 6.4],
    acquiredCount: 34,
    avgClosingDays: 21,
    portfolioLabel: "€26M+",
    featuredType: "building",
    buildings: [
      { id: "rtm-1", model: "apartment-block", category: "building", offset: [-0.85, -0.35], rotationY: 0.4, scale: 0.72 },
      { id: "rtm-2", model: "apartment-block", category: "building", offset: [0.75, 0.45], rotationY: -0.2, scale: 0.66 },
      { id: "rtm-3", model: "townhouse", category: "apartment", offset: [-0.15, 0.85], rotationY: 0.15, scale: 0.68 },
      { id: "rtm-4", model: "canal-house", category: "house", offset: [0.55, -0.75], rotationY: -0.45, scale: 0.64 },
    ],
  },
  {
    id: "utrecht",
    position: [-1.0, 0.8],
    cameraOffset: [4.0, 3.9, 5.9],
    acquiredCount: 28,
    avgClosingDays: 18,
    portfolioLabel: "€21M+",
    featuredType: "house",
    buildings: [
      { id: "utr-1", model: "canal-house", category: "house", offset: [-0.7, -0.4], rotationY: 0.3, scale: 0.72 },
      { id: "utr-2", model: "townhouse", category: "house", offset: [0.75, -0.25], rotationY: -0.25, scale: 0.7 },
      { id: "utr-3", model: "apartment-block", category: "building", offset: [0.25, 0.8], rotationY: 0.1, scale: 0.62 },
      { id: "utr-4", model: "canal-house", category: "apartment", offset: [-0.55, 0.65], rotationY: 0.5, scale: 0.65 },
    ],
  },
  {
    id: "den-haag",
    position: [-6.0, 1.2],
    cameraOffset: [4.3, 4.0, 6.0],
    acquiredCount: 22,
    avgClosingDays: 22,
    portfolioLabel: "€17M+",
    featuredType: "apartment",
    buildings: [
      { id: "dhg-1", model: "townhouse", category: "apartment", offset: [-0.8, 0.3], rotationY: 0.2, scale: 0.72 },
      { id: "dhg-2", model: "canal-house", category: "house", offset: [-0.2, -0.75], rotationY: -0.15, scale: 0.68 },
      { id: "dhg-3", model: "apartment-block", category: "building", offset: [0.85, 0.2], rotationY: -0.4, scale: 0.64 },
      { id: "dhg-4", model: "townhouse", category: "house", offset: [0.35, 0.85], rotationY: 0.45, scale: 0.66 },
    ],
  },
  {
    id: "eindhoven",
    position: [1.0, 7.2],
    cameraOffset: [4.1, 4.0, 6.1],
    acquiredCount: 16,
    avgClosingDays: 20,
    portfolioLabel: "€12M+",
    featuredType: "house",
    buildings: [
      { id: "ehv-1", model: "townhouse", category: "house", offset: [-0.75, -0.35], rotationY: 0.35, scale: 0.72 },
      { id: "ehv-2", model: "apartment-block", category: "building", offset: [0.7, 0.35], rotationY: -0.3, scale: 0.64 },
      { id: "ehv-3", model: "townhouse", category: "apartment", offset: [-0.2, 0.75], rotationY: 0.1, scale: 0.68 },
      { id: "ehv-4", model: "canal-house", category: "house", offset: [0.55, -0.7], rotationY: -0.2, scale: 0.65 },
    ],
  },
  {
    id: "apeldoorn",
    position: [3.8, -0.2],
    cameraOffset: [4.2, 4.0, 6.2],
    acquiredCount: 14,
    avgClosingDays: 23,
    portfolioLabel: "€9M+",
    featuredType: "house",
    buildings: [
      { id: "apd-1", model: "townhouse", category: "house", offset: [-0.8, 0.25], rotationY: 0.15, scale: 0.72 },
      { id: "apd-2", model: "canal-house", category: "house", offset: [0.25, -0.7], rotationY: -0.25, scale: 0.68 },
      { id: "apd-3", model: "apartment-block", category: "building", offset: [0.85, 0.4], rotationY: -0.35, scale: 0.62 },
      { id: "apd-4", model: "townhouse", category: "apartment", offset: [-0.3, 0.85], rotationY: 0.45, scale: 0.66 },
    ],
  },
];
