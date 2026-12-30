
import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  Center,
  OrbitControls,
  useGLTF,
} from '@react-three/drei';

function HunterModel() {
  const { scene } = useGLTF('/models/man-average.glb');

  return (
<Center>
  <primitive object={scene} scale={0.65} />
</Center>
  );
}

function SceneContent() {
  return (
    <>
      <color attach="background" args={['#101116']} />

      <ambientLight intensity={1.5} />

      <directionalLight
        position={[4, 6, 5]}
        intensity={2}
      />

      <Suspense fallback={null}>
        <HunterModel />
      </Suspense>

      <OrbitControls
  makeDefault
  enablePan={false}
  enableDamping={false}
  enableZoom={true}
  zoomSpeed={0.5}
  minDistance={3}
  maxDistance={7}
  minPolarAngle={Math.PI / 2}
  maxPolarAngle={Math.PI / 2}
  target={[0, 0, 0]}
/>
    </>
  );
}

export function CharacterScene() {
  return (
    <div className="criador-cena">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <SceneContent />
      </Canvas>
    </div>
  );
}

useGLTF.preload('/models/man-average.glb');
