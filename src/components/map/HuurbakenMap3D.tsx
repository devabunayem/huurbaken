"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  MAP_CITY_HUBS,
  MAP_SURFACE_Y,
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

const OVERVIEW_CAM = new THREE.Vector3(0, 16.5, 22.5);
const OVERVIEW_TARGET = new THREE.Vector3(0, 0.5, 0.5);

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
  const selectedCityRef = useRef(selectedCityId);
  const filterRef = useRef(propertyFilter);
  const autoTourRef = useRef(autoTour);
  const onSelectCityRef = useRef(onSelectCity);
  const onLoadedRef = useRef(onLoaded);
  const onWebGLErrorRef = useRef(onWebGLError);

  // Sync latest props into refs for the animation loop without re-creating the WebGL context
  const flyTargetCamRef = useRef<THREE.Vector3 | null>(null);
  const flyTargetLookRef = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    selectedCityRef.current = selectedCityId;
    if (selectedCityId) {
      const hub = MAP_CITY_HUBS.find((c) => c.id === selectedCityId);
      if (hub) {
        flyTargetCamRef.current = new THREE.Vector3(
          hub.position[0] + hub.cameraOffset[0],
          hub.cameraOffset[1],
          hub.position[1] + hub.cameraOffset[2]
        );
        flyTargetLookRef.current = new THREE.Vector3(
          hub.position[0],
          MAP_SURFACE_Y + 0.85,
          hub.position[1]
        );
      }
    } else {
      flyTargetCamRef.current = OVERVIEW_CAM.clone();
      flyTargetLookRef.current = OVERVIEW_TARGET.clone();
    }
  }, [selectedCityId]);

  useEffect(() => {
    filterRef.current = propertyFilter;
  }, [propertyFilter]);

  useEffect(() => {
    autoTourRef.current = autoTour;
  }, [autoTour]);

  useEffect(() => {
    onSelectCityRef.current = onSelectCity;
    onLoadedRef.current = onLoaded;
    onWebGLErrorRef.current = onWebGLError;
  }, [onSelectCity, onLoaded, onWebGLError]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      onWebGLErrorRef.current?.();
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x02052e);
    scene.fog = new THREE.FogExp2(0x02052e, 0.019);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 180);
    // Start slightly higher for an opening establishing sweep
    camera.position.set(0, reducedMotion ? 16.5 : 24, reducedMotion ? 22.5 : 31);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2.22;
    controls.minPolarAngle = 0.25;
    controls.minDistance = 4.5;
    controls.maxDistance = 42;
    controls.target.copy(OVERVIEW_TARGET);

    // Yield camera fly-to as soon as user interacts manually
    const stopFlyTo = () => {
      flyTargetCamRef.current = null;
      flyTargetLookRef.current = null;
    };
    controls.addEventListener("start", stopFlyTo);

    if (!reducedMotion) {
      flyTargetCamRef.current = OVERVIEW_CAM.clone();
      flyTargetLookRef.current = OVERVIEW_TARGET.clone();
    }

    // Blue-hour lighting setup
    const hemiLight = new THREE.HemisphereLight(0x90e0ef, 0x020424, 1.05);
    scene.add(hemiLight);

    const moonLight = new THREE.DirectionalLight(0xcaf0f8, 1.35);
    moonLight.position.set(-14, 24, -14);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.width = 1024;
    moonLight.shadow.mapSize.height = 1024;
    moonLight.shadow.camera.near = 2;
    moonLight.shadow.camera.far = 65;
    const d = 18;
    moonLight.shadow.camera.left = -d;
    moonLight.shadow.camera.right = d;
    moonLight.shadow.camera.top = d;
    moonLight.shadow.camera.bottom = -d;
    scene.add(moonLight);

    const tealRim = new THREE.DirectionalLight(0x0077b6, 1.1);
    tealRim.position.set(18, 10, 16);
    scene.add(tealRim);

    // Reflective canal-water ground plane + subtle grid
    const waterGeo = new THREE.PlaneGeometry(180, 180);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x02083a,
      roughness: 0.24,
      metalness: 0.65,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.02;
    water.receiveShadow = true;
    scene.add(water);

    const grid = new THREE.GridHelper(90, 45, 0x0077b6, 0x071559);
    grid.position.y = 0.01;
    const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material];
    for (const mat of gridMaterials) {
      mat.transparent = true;
      mat.opacity = 0.22;
    }
    scene.add(grid);

    // Ambient floating blue-hour light motes
    const moteCount = 160;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 34;
      motePositions[i * 3 + 1] = 1.0 + Math.random() * 9.5;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 34;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0x00b4d8,
      size: 0.11,
      transparent: true,
      opacity: 0.48,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // Interactive object registries
    const clickableTargets: THREE.Object3D[] = [];
    const beaconPins: { mesh: THREE.Object3D; baseY: number; phase: number }[] = [];
    const pulseRings: { mesh: THREE.Mesh; phase: number }[] = [];
    const buildingItems: {
      group: THREE.Object3D;
      category: Exclude<MapPropertyFilter, "all">;
      baseScale: number;
    }[] = [];

    // Connecting glowing arcs between Dutch hubs
    const arcPairs: [number, number][] = [
      [0, 2], // Amsterdam - Utrecht
      [0, 3], // Amsterdam - Den Haag
      [3, 1], // Den Haag - Rotterdam
      [1, 2], // Rotterdam - Utrecht
      [2, 4], // Utrecht - Eindhoven
      [2, 5], // Utrecht - Apeldoorn
    ];
    for (const [aIdx, bIdx] of arcPairs) {
      const a = MAP_CITY_HUBS[aIdx];
      const b = MAP_CITY_HUBS[bIdx];
      const start = new THREE.Vector3(a.position[0], MAP_SURFACE_Y + 0.25, a.position[1]);
      const end = new THREE.Vector3(b.position[0], MAP_SURFACE_Y + 0.25, b.position[1]);
      const mid = start.clone().lerp(end, 0.5);
      mid.y += start.distanceTo(end) * 0.22;
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.028, 6, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: 0x00b4d8,
        transparent: true,
        opacity: 0.36,
      });
      scene.add(new THREE.Mesh(tubeGeo, tubeMat));
    }

    // Load all 5 Sculta GLB assets
    const loader = new GLTFLoader();
    let disposed = false;

    const enhanceMaterial = (obj: THREE.Object3D) => {
      obj.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          const mat = child.material;
          if (mat instanceof THREE.MeshStandardMaterial) {
            if (mat.name === "lit_window") {
              mat.emissiveIntensity = 1.85;
            } else if (mat.name === "beacon_core") {
              mat.emissiveIntensity = 2.0;
            }
          }
        }
      });
    };

    Promise.all([
      loader.loadAsync("/models/nl-map.glb"),
      loader.loadAsync("/models/canal-house.glb"),
      loader.loadAsync("/models/townhouse.glb"),
      loader.loadAsync("/models/apartment-block.glb"),
      loader.loadAsync("/models/beacon-pin.glb"),
    ])
      .then(([mapGltf, canalGltf, townGltf, aptGltf, pinGltf]) => {
        if (disposed) return;

        // 1. Netherlands extruded landmass
        const mapRoot = mapGltf.scene;
        mapRoot.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.receiveShadow = true;
            child.castShadow = true;
          }
        });
        scene.add(mapRoot);

        const templates = {
          "canal-house": canalGltf.scene,
          townhouse: townGltf.scene,
          "apartment-block": aptGltf.scene,
        };

        // 2. Populate all 6 hubs with 24 instanced/cloned 3D houses + beacon pins + radar rings
        MAP_CITY_HUBS.forEach((hub, hubIndex) => {
          const hubGroup = new THREE.Group();
          hubGroup.position.set(hub.position[0], MAP_SURFACE_Y, hub.position[1]);
          hubGroup.userData.cityId = hub.id;
          scene.add(hubGroup);

          // Warm evening ambient glow for each city's lit windows
          const cityGlow = new THREE.PointLight(0xffb703, 1.5, 6.5);
          cityGlow.position.set(0, 1.8, 0);
          hubGroup.add(cityGlow);

          // Place 4 varied 3D buildings per hub (24 total across the map)
          for (const b of hub.buildings) {
            const clone = templates[b.model].clone(true);
            enhanceMaterial(clone);
            clone.position.set(b.offset[0], 0, b.offset[1]);
            clone.rotation.y = b.rotationY;
            clone.scale.setScalar(b.scale);
            clone.userData.cityId = hub.id;
            hubGroup.add(clone);
            clickableTargets.push(clone);
            buildingItems.push({
              group: clone,
              category: b.category,
              baseScale: b.scale,
            });
          }

          // Floating Huurbaken 3D Beacon Pin
          const pin = pinGltf.scene.clone(true);
          enhanceMaterial(pin);
          const basePinY = 2.35;
          pin.position.set(0, basePinY, 0);
          pin.scale.setScalar(0.68);
          pin.userData.cityId = hub.id;
          hubGroup.add(pin);
          clickableTargets.push(pin);
          beaconPins.push({ mesh: pin, baseY: basePinY, phase: hubIndex * 1.1 });

          // Expanding radar ring on the map surface
          const ringGeo = new THREE.RingGeometry(0.45, 0.56, 32);
          const ringMat = new THREE.MeshBasicMaterial({
            color: 0x00b4d8,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.75,
          });
          const ring = new THREE.Mesh(ringGeo, ringMat);
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(0, 0.04, 0);
          ring.userData.cityId = hub.id;
          hubGroup.add(ring);
          clickableTargets.push(ring);
          pulseRings.push({ mesh: ring, phase: hubIndex * 0.9 });
        });

        onLoadedRef.current?.();
      })
      .catch(() => {
        if (!disposed) onWebGLErrorRef.current?.();
      });

    // Raycaster for clicking & hovering city hubs
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const getHitCityId = (clientX: number, clientY: number): MapCityHub["id"] | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableTargets, true);
      for (const hit of hits) {
        let obj: THREE.Object3D | null = hit.object;
        while (obj) {
          if (obj.userData?.cityId) return obj.userData.cityId as MapCityHub["id"];
          obj = obj.parent;
        }
      }
      return null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return; // Ignore orbit drags
      const cityId = getHitCityId(e.clientX, e.clientY);
      if (cityId) {
        onSelectCityRef.current(cityId);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const cityId = getHitCityId(e.clientX, e.clientY);
      renderer.domElement.style.cursor = cityId ? "pointer" : "grab";
    };

    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);
    renderer.domElement.addEventListener("pointermove", handlePointerMove);

    // ResizeObserver for crisp responsive canvas
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Animation loop
    const clock = new THREE.Clock();
    let animFrame = 0;
    let tourTimer = 0;

    const animate = () => {
      animFrame = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Auto-tour cycling
      if (autoTourRef.current && !reducedMotion) {
        tourTimer += dt;
        if (tourTimer > 5.5) {
          tourTimer = 0;
          const idx = selectedCityRef.current
            ? MAP_CITY_HUBS.findIndex((c) => c.id === selectedCityRef.current)
            : -1;
          const next = MAP_CITY_HUBS[(idx + 1) % MAP_CITY_HUBS.length];
          onSelectCityRef.current(next.id);
        }
      }

      // Smooth camera fly-to interpolation
      if (flyTargetCamRef.current && flyTargetLookRef.current) {
        const lerpAlpha = reducedMotion ? 1 : 1 - Math.exp(-3.4 * dt);
        camera.position.lerp(flyTargetCamRef.current, lerpAlpha);
        controls.target.lerp(flyTargetLookRef.current, lerpAlpha);
        if (camera.position.distanceTo(flyTargetCamRef.current) < 0.05) {
          flyTargetCamRef.current = null;
          flyTargetLookRef.current = null;
        }
      }

      // Animate beacon pins, radar rings & subtle motes
      if (!reducedMotion) {
        for (const pin of beaconPins) {
          pin.mesh.position.y = pin.baseY + Math.sin(elapsed * 2.1 + pin.phase) * 0.14;
          pin.mesh.rotation.y = elapsed * 0.65 + pin.phase;
        }
        for (const ring of pulseRings) {
          const cycle = (elapsed * 0.55 + ring.phase) % 1;
          const s = 1 + cycle * 2.4;
          ring.mesh.scale.setScalar(s);
          const mat = ring.mesh.material as THREE.MeshBasicMaterial;
          mat.opacity = (1 - cycle) * 0.72;
        }
        motes.rotation.y = elapsed * 0.018;
      }

      // Smoothly scale buildings based on active property filter
      const activeFilter = filterRef.current;
      for (const item of buildingItems) {
        const matches = activeFilter === "all" || item.category === activeFilter;
        const targetS = matches ? item.baseScale : item.baseScale * 0.42;
        const currentS = item.group.scale.x;
        const nextS = THREE.MathUtils.lerp(currentS, targetS, reducedMotion ? 1 : 0.12);
        item.group.scale.setScalar(nextS);
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(animFrame);
      resizeObserver.disconnect();
      controls.removeEventListener("start", stopFlyTo);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      renderer.domElement.removeEventListener("pointermove", handlePointerMove);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D Netherlands property map"
      className="h-full w-full select-none touch-none"
    />
  );
}
