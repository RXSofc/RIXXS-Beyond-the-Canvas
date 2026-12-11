"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { discoveries, locationCentres } from "@/data/interactables";
import { useExperience } from "@/state/experience-context";

/**
 * Proximity detection for discoveries. Runs inside the render loop,
 * throttled to every sixth frame, and only touches React state when
 * the nearest in-range discovery actually changes.
 */
export function InteractionSystem() {
  const { setActiveDiscovery, setActiveLocation } = useExperience();
  const frameRef = useRef(0);
  const currentRef = useRef<string | null>(null);
  const locationRef = useRef<string>("the-awakening");

  useFrame((state) => {
    frameRef.current += 1;
    if (frameRef.current % 6 !== 0) return;

    const { x, y, z } = state.camera.position;
    let nearestId: string | null = null;
    let nearestDistance = Infinity;
    for (const discovery of discoveries) {
      const [dx, dy, dz] = discovery.position;
      const distance = Math.hypot(x - dx, y - dy, z - dz);
      if (distance <= discovery.activationRadius && distance < nearestDistance) {
        nearestDistance = distance;
        nearestId = discovery.id;
      }
    }

    if (nearestId !== currentRef.current) {
      currentRef.current = nearestId;
      setActiveDiscovery(nearestId);
    }

    // Nearest location centre drives the location indicator.
    let nearestLocation = "the-awakening" as keyof typeof locationCentres;
    let nearestLocationDistance = Infinity;
    for (const [id, centre] of Object.entries(locationCentres)) {
      const distance = Math.hypot(x - centre[0], y - centre[1], z - centre[2]);
      if (distance < nearestLocationDistance) {
        nearestLocationDistance = distance;
        nearestLocation = id as keyof typeof locationCentres;
      }
    }
    if (nearestLocation !== locationRef.current) {
      locationRef.current = nearestLocation;
      setActiveLocation(nearestLocation);
    }
  });

  return null;
}
