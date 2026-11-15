import React, { useEffect, useRef } from 'react';
import { QuantumSceneManager, type CameraPreset } from '../3d/QuantumSceneManager';

interface QuantumCanvasProps {
  onSceneReady?: (sceneManager: QuantumSceneManager) => void;
  activeCameraPreset: CameraPreset;
  is12Bit: boolean;
  isEveActive: boolean;
}

export const QuantumCanvas: React.FC<QuantumCanvasProps> = ({
  onSceneReady,
  activeCameraPreset,
  is12Bit,
  isEveActive,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneManagerRef = useRef<QuantumSceneManager | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const manager = new QuantumSceneManager(mountRef.current);
    sceneManagerRef.current = manager;

    if (onSceneReady) {
      onSceneReady(manager);
    }

    return () => {
      manager.destroy();
      sceneManagerRef.current = null;
    };
  }, []);

  // Sync Camera Preset changes
  useEffect(() => {
    if (sceneManagerRef.current) {
      sceneManagerRef.current.setCameraPreset(activeCameraPreset);
    }
  }, [activeCameraPreset]);

  // Sync 12-Bit SWAP mode changes
  useEffect(() => {
    if (sceneManagerRef.current) {
      sceneManagerRef.current.setBitstringMode(is12Bit);
    }
  }, [is12Bit]);

  // Sync Eve Intercept state
  useEffect(() => {
    if (sceneManagerRef.current) {
      sceneManagerRef.current.toggleEve(isEveActive);
    }
  }, [isEveActive]);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing overflow-hidden select-none"
      style={{ touchAction: 'none' }}
    />
  );
};
