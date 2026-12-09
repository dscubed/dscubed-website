"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import useRotation from "@/app/hooks/useRotation";
import MorphNetwork from "./MorphNetwork";
import SpaceDust from "./SpaceDust";
import SpaceGlows from "./SpaceGlows";

// Props expected: vocab list and precomputed embeddings
interface Props {
  vocab: string[];
  embeddings: number[][] | null;
  onLoaded?: () => void;
  isFullyRevealed?: boolean;
}

// Main scene component that renders the 3D embedding space
export default function Visualiser({ vocab, onLoaded, isFullyRevealed = false }: Props) {
  const cameraRef = useRef<THREE.Camera | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraZ, setCameraZ] = useState(-40);
  const [linesComplete, setLinesComplete] = useState(false);
  const currentVocab = vocab;

  const {
    groupRef,
    updateDynamicOffset,
    dynamicXOffset,
    dynamicYOffset,
    dynamicZOffset,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerLeave,
    handleTouchMove,
    handleTouchStart,
    handleTouchEnd,
    handleTouchCancel,
  } = useRotation(linesComplete);

  const updateGroupPosition = useCallback(() => {
    if (!cameraRef.current || !canvasRef.current) return;

    let screenX = 0;
    let screenY = 0;
    const canvasRect = canvasRef.current.getBoundingClientRect();

    if (window.innerWidth >= 1024) {
      screenX = canvasRect.width / 2 + Math.min(1280, canvasRect.width) / 5;
      screenY = canvasRect.height / 2 - 20;
      setCameraZ(-40);
    } else if (window.innerWidth >= 640) {
      screenX = canvasRect.width / 2;
      screenY = 63 + 96 * 2 + 450 + 100;
      setCameraZ(-60);
    } else if (window.innerWidth >= 480) {
      screenX = canvasRect.width / 2;
      screenY = 63 + 96 * 2 + 450 + 40;
      setCameraZ(-70);
    } else {
      // Phones: labels grow rightwards from each point, so shift the graph
      // left and pull the camera back to keep long labels on screen.
      screenX = canvasRect.width / 2 - 55;
      screenY = 63 + 96 * 2 + 450 + 10;
      setCameraZ(-88);
    }

    const pos = getTranslationToScreenPixel(
      screenX,
      screenY,
      canvasRect.width,
      canvasRect.height,
      cameraRef.current,
      0,
    );

    updateDynamicOffset(pos.x, pos.y, pos.z);
  }, [updateDynamicOffset]);

  useEffect(() => {
    const handleResize = () => requestAnimationFrame(updateGroupPosition);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [updateGroupPosition]);

  return (
    <Canvas
      key={cameraZ}
      ref={canvasRef}
      camera={{ position: [0, 0, cameraZ], fov: 50 }}
      className="lg:pointer-events-none! select-none"
      style={{
        background: "transparent",
        height: "100%",
        width: "100%",
        top: 0,
        left: 0,
        zIndex: 0,
        touchAction: "none",
      }}
      onCreated={({ camera }) => {
        cameraRef.current = camera;
        updateGroupPosition();
        if (onLoaded) {
          // Delay briefly to let the canvas render its first frame
          requestAnimationFrame(() => requestAnimationFrame(() => onLoaded()));
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
    >
      <ambientLight intensity={1} />

      {/* Background glow stays put while the graph spins in front of it */}
      <group position={[dynamicXOffset, dynamicYOffset, dynamicZOffset]}>
        <SpaceGlows />
      </group>

      <group
        ref={groupRef}
        position={[dynamicXOffset, dynamicYOffset, dynamicZOffset]}
      >
        <SpaceDust />

        {/* Neural-network web that morphs into the DSCubed logo when turned */}
        <MorphNetwork
          words={currentVocab}
          started={isFullyRevealed}
          onComplete={() => setLinesComplete(true)}
        />
      </group>
    </Canvas>
  );
}

function getTranslationToScreenPixel(
  screenX: number,
  screenY: number,
  screenWidth: number,
  screenHeight: number,
  camera: THREE.Camera,
  objectWorldZ = 0,
): THREE.Vector3 {
  const ndcX = (screenX / screenWidth) * 2 - 1;
  const ndcY = -(screenY / screenHeight) * 2 + 1;

  const ndc = new THREE.Vector3(ndcX, ndcY, 0.5);
  ndc.unproject(camera);

  const dir = ndc.sub(camera.position).normalize();

  const distance = (objectWorldZ - camera.position.z) / dir.z;
  const targetWorldPos = camera.position
    .clone()
    .add(dir.multiplyScalar(distance));

  return targetWorldPos;
}
