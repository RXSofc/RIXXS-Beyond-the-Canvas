"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  nearestPathProgress,
  sampleCinematicPath,
  type CinematicSample,
} from "@/camera/cinematic-path";
import { syncScroll } from "@/controls/cinematic-scroll";
import { groundHeightAt, resolveCollisions } from "@/controls/colliders";
import { useExperience } from "@/state/experience-context";
import { explorationStore } from "@/state/exploration-store";

const EYE_HEIGHT = 1.7;
const BODY_RADIUS = 0.45;
const WALK_SPEED = 5.6;
const SPRINT_SPEED = 10.5;
const PITCH_LIMIT = THREE.MathUtils.degToRad(82);

interface Transition {
  elapsed: number;
  duration: number;
  fromPosition: THREE.Vector3;
  fromQuaternion: THREE.Quaternion;
  toPosition: THREE.Vector3;
  toQuaternion: THREE.Quaternion;
  toFov: number;
  finish: "cinematic" | "free-roam";
  /** Scroll progress to sync when returning to cinematic. */
  syncProgress?: number;
}

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

/**
 * Single owner of the camera across both modes and both transitions.
 * Exactly one branch drives the camera per frame, selected by phase:
 *   cinematic            -> GSAP-smoothed scroll along the path
 *   entering-free-roam   -> eased blend from cinematic pose to explorer
 *   free-roam            -> first-person input, collision, ground
 *   returning-to-cinematic -> eased blend to nearest path point + sync
 */
export function CameraRig() {
  const { phase, activeLocation, completeTransition, reportJourney } =
    useExperience();
  const camera = useThree((state) => state.camera);
  const transitionRef = useRef<Transition | null>(null);
  const sampleRef = useRef<CinematicSample>({
    position: new THREE.Vector3(),
    lookAt: new THREE.Vector3(),
    fov: 40,
    sequence: "",
  });
  const scratchRef = useRef({
    lookMatrix: new THREE.Matrix4(),
    quaternion: new THREE.Quaternion(),
    euler: new THREE.Euler(0, 0, 0, "YXZ"),
    direction: new THREE.Vector3(),
    reportTimer: 0,
    bobTime: 0,
  });

  // Begin transitions when the phase asks for one.
  useEffect(() => {
    const store = explorationStore;
    if (phase === "entering-free-roam") {
      // Capture the cinematic pose; the explorer starts exactly there.
      const direction = new THREE.Vector3();
      camera.getWorldDirection(direction);
      store.pose.yaw = Math.atan2(-direction.x, -direction.z);
      store.pose.pitch = THREE.MathUtils.clamp(
        Math.asin(THREE.MathUtils.clamp(direction.y, -1, 1)),
        -PITCH_LIMIT,
        PITCH_LIMIT,
      );
      store.pose.position = {
        x: camera.position.x,
        y: camera.position.y,
        z: camera.position.z,
      };
      store.pose.velocity = { x: 0, y: 0, z: 0 };
      const toQuaternion = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(store.pose.pitch, store.pose.yaw, 0, "YXZ"),
      );
      transitionRef.current = {
        elapsed: 0,
        duration: 1.15,
        fromPosition: camera.position.clone(),
        fromQuaternion: camera.quaternion.clone(),
        toPosition: camera.position.clone(),
        toQuaternion,
        toFov: 58,
        finish: "free-roam",
      };
    } else if (phase === "returning-to-cinematic") {
      const progress =
        explorationStore.returnProgress ??
        nearestPathProgress("the-awakening", camera.position);
      explorationStore.returnProgress = null;
      const sample = sampleCinematicPath("the-awakening", progress);
      const lookMatrix = new THREE.Matrix4().lookAt(
        sample.position,
        sample.lookAt,
        new THREE.Vector3(0, 1, 0),
      );
      transitionRef.current = {
        elapsed: 0,
        duration: 1.6,
        fromPosition: camera.position.clone(),
        fromQuaternion: camera.quaternion.clone(),
        toPosition: sample.position.clone(),
        toQuaternion: new THREE.Quaternion().setFromRotationMatrix(lookMatrix),
        toFov: sample.fov,
        finish: "cinematic",
        syncProgress: progress,
      };
    }
  }, [phase, activeLocation, camera]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const store = explorationStore;
    const scratch = scratchRef.current;
    const perspective = state.camera as THREE.PerspectiveCamera;

    if (phase === "cinematic") {
      // Integrate smoothed scroll toward the input target. Damping is
      // frame-rate independent and never restarts, so continuous
      // scrolling travels instead of oscillating.
      const scrollDamping = 1 - Math.exp(-2.4 * Math.min(delta, 0.1));
      store.scrollSmoothed +=
        (store.scrollTarget - store.scrollSmoothed) * scrollDamping;
      if (Math.abs(store.scrollTarget - store.scrollSmoothed) < 0.0004) {
        store.scrollSmoothed = store.scrollTarget;
      }
      const sample = sampleCinematicPath(
        "the-awakening",
        store.scrollSmoothed,
        sampleRef.current,
      );
      // Portrait pull-back so the composition survives narrow screens.
      const aspect = state.size.width / Math.max(1, state.size.height);
      const portraitFactor = THREE.MathUtils.clamp(1.25 / aspect, 1, 1.7);
      scratch.direction
        .copy(sample.position)
        .sub(sample.lookAt)
        .multiplyScalar(portraitFactor)
        .add(sample.lookAt);
      // Whisper of pointer parallax + breathing drift.
      const t = state.clock.elapsedTime;
      scratch.direction.x += state.pointer.x * 0.55 + Math.sin(t * 0.07) * 0.3;
      scratch.direction.y += state.pointer.y * 0.28 + Math.sin(t * 0.11) * 0.12;

      const damping = 1 - Math.exp(-3.2 * dt);
      state.camera.position.lerp(scratch.direction, damping);
      scratch.lookMatrix.lookAt(
        state.camera.position,
        sample.lookAt,
        state.camera.up,
      );
      scratch.quaternion.setFromRotationMatrix(scratch.lookMatrix);
      state.camera.quaternion.slerp(scratch.quaternion, damping);

      const targetFov =
        sample.fov + (portraitFactor > 1 ? Math.min(14, (portraitFactor - 1) * 20) : 0);
      perspective.fov = THREE.MathUtils.lerp(perspective.fov, targetFov, damping);
      perspective.updateProjectionMatrix();

      scratch.reportTimer += dt;
      if (scratch.reportTimer > 0.3) {
        scratch.reportTimer = 0;
        reportJourney(store.scrollSmoothed, sample.sequence);
      }
      return;
    }

    if (phase === "entering-free-roam" || phase === "returning-to-cinematic") {
      const transition = transitionRef.current;
      if (!transition) return;
      transition.elapsed += dt;
      const t = easeInOutCubic(
        Math.min(1, transition.elapsed / transition.duration),
      );
      state.camera.position.lerpVectors(
        transition.fromPosition,
        transition.toPosition,
        t,
      );
      state.camera.quaternion.slerpQuaternions(
        transition.fromQuaternion,
        transition.toQuaternion,
        t,
      );
      perspective.fov = THREE.MathUtils.lerp(
        perspective.fov,
        transition.toFov,
        1 - Math.exp(-3 * dt),
      );
      perspective.updateProjectionMatrix();

      if (transition.elapsed >= transition.duration) {
        const finish = transition.finish;
        if (finish === "cinematic" && transition.syncProgress !== undefined) {
          syncScroll(transition.syncProgress);
          const sample = sampleCinematicPath(
            "the-awakening",
            transition.syncProgress,
            sampleRef.current,
          );
          reportJourney(transition.syncProgress, sample.sequence);
        }
        transitionRef.current = null;
        completeTransition(finish);
      }
      return;
    }

    // ---- Free Roam ----
    const pose = store.pose;

    // Look: consume accumulated delta (pointer lock, drag, or touch).
    pose.yaw -= store.lookDelta.x;
    pose.pitch = THREE.MathUtils.clamp(
      pose.pitch - store.lookDelta.y,
      -PITCH_LIMIT,
      PITCH_LIMIT,
    );
    store.lookDelta.x = 0;
    store.lookDelta.y = 0;

    // Movement intent from keys + joystick.
    const keys = store.keys;
    let forward =
      (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) -
      (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0) +
      store.joystick.y;
    let strafe =
      (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) -
      (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0) +
      store.joystick.x;
    const intentLength = Math.hypot(forward, strafe);
    if (intentLength > 1) {
      forward /= intentLength;
      strafe /= intentLength;
    }
    const sprint = keys.has("ShiftLeft") || keys.has("ShiftRight");
    const speed = sprint ? SPRINT_SPEED : WALK_SPEED;
    const sinYaw = Math.sin(pose.yaw);
    const cosYaw = Math.cos(pose.yaw);
    const desiredX = (-sinYaw * forward + cosYaw * strafe) * speed;
    const desiredZ = (-cosYaw * forward - sinYaw * strafe) * speed;

    // Vertical: Space rises, C / Control descends (dream flight).
    let desiredY = 0;
    if (keys.has("Space")) desiredY += speed * 0.72;
    if (keys.has("KeyC") || keys.has("ControlLeft")) desiredY -= speed * 0.72;

    // Acceleration + deceleration through velocity damping.
    const accel = 1 - Math.exp(-7 * dt);
    pose.velocity.x += (desiredX - pose.velocity.x) * accel;
    pose.velocity.z += (desiredZ - pose.velocity.z) * accel;
    pose.velocity.y += (desiredY - pose.velocity.y) * accel;

    pose.position.x += pose.velocity.x * dt;
    pose.position.z += pose.velocity.z * dt;
    pose.position.y += pose.velocity.y * dt;

    // Ground: land gently on walkable surfaces, step up stairs.
    const ground = groundHeightAt(pose.position.x, pose.position.z);
    if (ground !== null) {
      const eyeTarget = ground + EYE_HEIGHT;
      if (pose.position.y < eyeTarget) {
        pose.position.y = Math.min(eyeTarget, pose.position.y + 6 * dt);
        if (pose.velocity.y < 0) pose.velocity.y = 0;
      } else if (desiredY <= 0 && pose.position.y > eyeTarget + 0.02) {
        // Soft gravity toward the floor when not intentionally flying up.
        pose.position.y = Math.max(eyeTarget, pose.position.y - 3.2 * dt);
      }
    }

    // World bounds: the dream is spacious, not infinite.
    const horizontal = Math.hypot(pose.position.x, pose.position.z);
    if (horizontal > 40) {
      pose.position.x *= 40 / horizontal;
      pose.position.z *= 40 / horizontal;
    }
    pose.position.y = THREE.MathUtils.clamp(pose.position.y, -7, 28);

    resolveCollisions(pose.position, BODY_RADIUS);

    // Head bob, barely there, only while moving near the ground.
    const planarSpeed = Math.hypot(pose.velocity.x, pose.velocity.z);
    scratch.bobTime += dt * planarSpeed * 1.35;
    const bob =
      ground !== null && planarSpeed > 0.6
        ? Math.sin(scratch.bobTime) * 0.035
        : 0;

    state.camera.position.set(
      pose.position.x,
      pose.position.y + bob,
      pose.position.z,
    );
    scratch.euler.set(pose.pitch, pose.yaw, 0);
    state.camera.quaternion.setFromEuler(scratch.euler);
    if (Math.abs(perspective.fov - 58) > 0.05) {
      perspective.fov = THREE.MathUtils.lerp(perspective.fov, 58, 1 - Math.exp(-4 * dt));
      perspective.updateProjectionMatrix();
    }
  });

  return null;
}
