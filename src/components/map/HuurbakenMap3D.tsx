"use client";

import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  MAP_CITY_HUBS,
  NL_OVERVIEW_CENTER,
  NL_OVERVIEW_ZOOM,
  type MapCityHub,
  type MapPropertyFilter,
} from "@/data/mapCities";

interface HuurbakenMap3DProps {
  selectedCityId: MapCityHub["id"] | null;
  propertyFilter: MapPropertyFilter;
  autoTour: boolean;
  reducedMotion: boolean;
  onSelectCity: (cityId: MapCityHub["id"]) => void;
  onLoaded?: () => void;
  onWebGLError?: () => void;
}

const OPENFREEMAP_LIBERTY_STYLE = "https://tiles.openfreemap.org/styles/liberty";

export function HuurbakenMap3D({
  selectedCityId,
  propertyFilter,
  autoTour,
  reducedMotion,
  onSelectCity,
  onLoaded,
  onWebGLError,
}: HuurbakenMap3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const pinMarkersRef = useRef<
    { marker: maplibregl.Marker; category: Exclude<MapPropertyFilter, "all">; el: HTMLElement }[]
  >([]);

  const selectedCityRef = useRef(selectedCityId);
  const onSelectCityRef = useRef(onSelectCity);
  const onLoadedRef = useRef(onLoaded);
  const onWebGLErrorRef = useRef(onWebGLError);

  useEffect(() => {
    onSelectCityRef.current = onSelectCity;
    onLoadedRef.current = onLoaded;
    onWebGLErrorRef.current = onWebGLError;
  }, [onSelectCity, onLoaded, onWebGLError]);

  // Initialize MapLibre GL JS 3D Map
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const initialHub = selectedCityId
      ? MAP_CITY_HUBS.find((c) => c.id === selectedCityId)
      : null;

    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container,
        style: OPENFREEMAP_LIBERTY_STYLE,
        center: initialHub ? initialHub.lngLat : NL_OVERVIEW_CENTER,
        zoom: initialHub ? initialHub.zoom : NL_OVERVIEW_ZOOM,
        pitch: initialHub ? 58 : 30,
        bearing: initialHub ? -18 : 0,
        maxPitch: 75,
        minZoom: 5.5,
        maxZoom: 18,
      });
    } catch {
      onWebGLErrorRef.current?.();
      return;
    }

    mapRef.current = map;

    map.on("error", (e) => {
      // Only trigger fallback if WebGL context itself fails
      if (e?.error?.message?.toLowerCase().includes("webgl")) {
        onWebGLErrorRef.current?.();
      }
    });

    map.on("load", () => {
      // Add subtle blue-hour sky/fog if supported by MapLibre GL
      try {
        map.setSky?.({
          "sky-color": "#03045E",
          "sky-horizon-blend": 0.45,
          "horizon-color": "#0077B6",
          "horizon-fog-blend": 0.65,
          "fog-color": "#CAF0F8",
          "fog-ground-blend": 0.15,
        });
      } catch {
        // Older style fallback: safe to ignore
      }

      const createdPins: {
        marker: maplibregl.Marker;
        category: Exclude<MapPropertyFilter, "all">;
        el: HTMLElement;
      }[] = [];

      // Create 6 city hub beacons + 24 individual property pins
      MAP_CITY_HUBS.forEach((hub) => {
        // City Beacon Marker
        const hubEl = document.createElement("button");
        hubEl.type = "button";
        hubEl.ariaLabel = hub.id;
        hubEl.className =
          "group relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#03045E] shadow-[0_4px_16px_rgba(3,4,94,0.45)] transition-transform hover:scale-110 focus:outline-none";
        hubEl.innerHTML = `
          <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00B4D8] opacity-55"></span>
          <span class="relative h-3 w-3 rounded-full bg-[#00B4D8]"></span>
        `;
        hubEl.addEventListener("click", (ev) => {
          ev.stopPropagation();
          onSelectCityRef.current(hub.id);
        });

        new maplibregl.Marker({ element: hubEl, anchor: "center" })
          .setLngLat(hub.lngLat)
          .addTo(map);

        // 4 Individual Property Pins per city (24 total)
        hub.pins.forEach((pin) => {
          const pinEl = document.createElement("button");
          pinEl.type = "button";
          pinEl.ariaLabel = `${hub.id} ${pin.category}`;
          pinEl.className =
            "flex h-5 w-5 items-center justify-center rounded-full border border-white/90 bg-[#0077B6] shadow-md transition-all duration-300 hover:scale-125 focus:outline-none";
          pinEl.innerHTML = `<span class="h-1.5 w-1.5 rounded-full bg-[#CAF0F8]"></span>`;
          pinEl.addEventListener("click", (ev) => {
            ev.stopPropagation();
            onSelectCityRef.current(hub.id);
          });

          const marker = new maplibregl.Marker({ element: pinEl, anchor: "center" })
            .setLngLat(pin.lngLat)
            .addTo(map);

          createdPins.push({ marker, category: pin.category, el: pinEl });
        });
      });

      pinMarkersRef.current = createdPins;
      onLoadedRef.current?.();
    });

    return () => {
      pinMarkersRef.current = [];
      mapRef.current = null;
      map.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fly to selected city or overview when selectedCityId changes
  useEffect(() => {
    selectedCityRef.current = selectedCityId;
    const map = mapRef.current;
    if (!map) return;

    if (selectedCityId) {
      const hub = MAP_CITY_HUBS.find((c) => c.id === selectedCityId);
      if (!hub) return;
      map.flyTo({
        center: hub.lngLat,
        zoom: hub.zoom,
        pitch: 58,
        bearing: -18,
        duration: reducedMotion ? 0 : 1800,
        essential: true,
      });
    } else {
      map.flyTo({
        center: NL_OVERVIEW_CENTER,
        zoom: NL_OVERVIEW_ZOOM,
        pitch: 30,
        bearing: 0,
        duration: reducedMotion ? 0 : 1600,
        essential: true,
      });
    }
  }, [selectedCityId, reducedMotion]);

  // Filter individual property pins
  useEffect(() => {
    for (const item of pinMarkersRef.current) {
      const matches =
        propertyFilter === "all" || item.category === propertyFilter;
      item.el.style.opacity = matches ? "1" : "0.2";
      item.el.style.transform = matches ? "scale(1)" : "scale(0.65)";
    }
  }, [propertyFilter]);

  // Auto-tour between the 6 cities
  useEffect(() => {
    if (!autoTour || reducedMotion) return;
    const timer = window.setInterval(() => {
      const currentIdx = selectedCityRef.current
        ? MAP_CITY_HUBS.findIndex((c) => c.id === selectedCityRef.current)
        : -1;
      const next = MAP_CITY_HUBS[(currentIdx + 1) % MAP_CITY_HUBS.length];
      onSelectCityRef.current(next.id);
    }, 5500);

    return () => window.clearInterval(timer);
  }, [autoTour, reducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D Netherlands live map"
      className="h-full w-full"
    />
  );
}
