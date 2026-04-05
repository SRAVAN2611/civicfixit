import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Sphere, MeshDistortMaterial, Float, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { useTheme } from '../../context/ThemeContext';

function AnimatedSphere({ theme }) {
  const sphereRef = useRef();

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (sphereRef.current) {
      sphereRef.current.rotation.x = time * 0.1;
      sphereRef.current.rotation.y = time * 0.2;
    }
  });

  const materialColor = theme === 'dark' ? "#3b82f6" : "#2563eb";

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
        <Sphere ref={sphereRef} args={[1.2, 128, 128]} scale={1.5}>
          <MeshDistortMaterial
            color={materialColor}
            attach="material"
            distort={0.4}
            speed={2}
            roughness={0.2}
            metalness={0.8}
            clearcoat={1}
            clearcoatRoughness={0.1}
          />
        </Sphere>
    </Float>
  );
}

function FloatingShapes({ count = 15 }) {
    const meshes = useMemo(() => {
        return new Array(count).fill().map((_, i) => ({
            position: [
                (Math.random() - 0.5) * 15,
                (Math.random() - 0.5) * 15,
                (Math.random() - 0.5) * 15 - 5
            ],
            scale: Math.random() * 0.5 + 0.1,
            rotation: [Math.random() * Math.PI, Math.random() * Math.PI, 0]
        }));
    }, [count]);

    return (
        <group>
            {meshes.map((props, i) => (
                <Float key={i} speed={Math.random() * 2 + 1} rotationIntensity={1.5} floatIntensity={3}>
                    <mesh position={props.position} scale={props.scale} rotation={props.rotation}>
                        <sphereGeometry args={[0.5, 32, 32]} />
                        <meshStandardMaterial color="#8b5cf6" opacity={0.6} transparent roughness={0.1} metalness={0.8} />
                    </mesh>
                </Float>
            ))}
        </group>
    );
}

function CameraOscillator() {
  useFrame((state) => {
    // Slow camera oscillation
    state.camera.position.x = Math.sin(state.clock.elapsedTime * 0.2) * 1.5;
    state.camera.position.y = Math.cos(state.clock.elapsedTime * 0.15) * 1.0;
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroScene() {
  const { theme } = useTheme();
  
  return (
    <div className={`absolute inset-0 z-0 h-full w-full transition-opacity duration-1000 ${theme === 'dark' ? 'opacity-80' : 'opacity-40'}`}>
      <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} maxPolarAngle={Math.PI / 2} minPolarAngle={Math.PI / 3} />
        
        <ambientLight intensity={theme === 'dark' ? 0.4 : 0.9} />
        <directionalLight position={[5, 10, 5]} intensity={1.5} castShadow />
        <pointLight position={[-5, -5, -5]} color="#8b5cf6" intensity={2} />
        
        <CameraOscillator />
        <AnimatedSphere theme={theme} />
        <FloatingShapes />
        
        {theme === 'dark' && <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />}
        
        <Environment preset={theme === 'dark' ? 'night' : 'city'} />
      </Canvas>
    </div>
  );
}
