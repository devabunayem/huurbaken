export type MapPropertyFilter = "all" | "house" | "apartment" | "building";

export interface MapPropertyPin {
  id: string;
  category: Exclude<MapPropertyFilter, "all">;
  lngLat: [number, number];
}

export interface MapCityHub {
  id: "amsterdam" | "rotterdam" | "utrecht" | "den-haag" | "eindhoven" | "apeldoorn";
  /** Real [longitude, latitude] coordinates in the Netherlands */
  lngLat: [number, number];
  /** Zoom level when flying to this city */
  zoom: number;
  /** Dummy portfolio metrics (test data) */
  acquiredCount: number;
  avgClosingDays: number;
  portfolioLabel: string;
  featuredType: Exclude<MapPropertyFilter, "all">;
  pins: MapPropertyPin[];
}

export const NL_OVERVIEW_CENTER: [number, number] = [5.18, 52.12];
export const NL_OVERVIEW_ZOOM = 7.1;

export const MAP_CITY_HUBS: MapCityHub[] = [
  {
    id: "amsterdam",
    lngLat: [4.8952, 52.3702],
    zoom: 14.8,
    acquiredCount: 46,
    avgClosingDays: 19,
    portfolioLabel: "€38M+",
    featuredType: "apartment",
    pins: [
      { id: "ams-1", category: "house", lngLat: [4.8835, 52.3685] },
      { id: "ams-2", category: "house", lngLat: [4.8912, 52.3741] },
      { id: "ams-3", category: "building", lngLat: [4.9045, 52.3672] },
      { id: "ams-4", category: "apartment", lngLat: [4.8768, 52.3638] },
    ],
  },
  {
    id: "rotterdam",
    lngLat: [4.4777, 51.9244],
    zoom: 14.6,
    acquiredCount: 34,
    avgClosingDays: 21,
    portfolioLabel: "€26M+",
    featuredType: "building",
    pins: [
      { id: "rtm-1", category: "building", lngLat: [4.4895, 51.9281] },
      { id: "rtm-2", category: "building", lngLat: [4.4712, 51.9195] },
      { id: "rtm-3", category: "apartment", lngLat: [4.4824, 51.9162] },
      { id: "rtm-4", category: "house", lngLat: [4.5015, 51.9265] },
    ],
  },
  {
    id: "utrecht",
    lngLat: [5.1214, 52.0907],
    zoom: 14.8,
    acquiredCount: 28,
    avgClosingDays: 18,
    portfolioLabel: "€21M+",
    featuredType: "house",
    pins: [
      { id: "utr-1", category: "house", lngLat: [5.1182, 52.0942] },
      { id: "utr-2", category: "house", lngLat: [5.1315, 52.0918] },
      { id: "utr-3", category: "building", lngLat: [5.1145, 52.0852] },
      { id: "utr-4", category: "apartment", lngLat: [5.1268, 52.0868] },
    ],
  },
  {
    id: "den-haag",
    lngLat: [4.3007, 52.0705],
    zoom: 14.6,
    acquiredCount: 22,
    avgClosingDays: 22,
    portfolioLabel: "€17M+",
    featuredType: "apartment",
    pins: [
      { id: "dhg-1", category: "apartment", lngLat: [4.2895, 52.0815] },
      { id: "dhg-2", category: "house", lngLat: [4.3122, 52.0748] },
      { id: "dhg-3", category: "building", lngLat: [4.3045, 52.0655] },
      { id: "dhg-4", category: "house", lngLat: [4.2948, 52.0682] },
    ],
  },
  {
    id: "eindhoven",
    lngLat: [5.4697, 51.4416],
    zoom: 14.6,
    acquiredCount: 16,
    avgClosingDays: 20,
    portfolioLabel: "€12M+",
    featuredType: "house",
    pins: [
      { id: "ehv-1", category: "house", lngLat: [5.4622, 51.4445] },
      { id: "ehv-2", category: "building", lngLat: [5.4785, 51.4388] },
      { id: "ehv-3", category: "apartment", lngLat: [5.4724, 51.4462] },
      { id: "ehv-4", category: "house", lngLat: [5.4595, 51.4352] },
    ],
  },
  {
    id: "apeldoorn",
    lngLat: [5.9699, 52.2112],
    zoom: 14.5,
    acquiredCount: 14,
    avgClosingDays: 23,
    portfolioLabel: "€9M+",
    featuredType: "house",
    pins: [
      { id: "apd-1", category: "house", lngLat: [5.9615, 52.2145] },
      { id: "apd-2", category: "house", lngLat: [5.9762, 52.2082] },
      { id: "apd-3", category: "building", lngLat: [5.9685, 52.2055] },
      { id: "apd-4", category: "apartment", lngLat: [5.9795, 52.2165] },
    ],
  },
];
