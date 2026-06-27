import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import Avatar from './world/Avatar';
import CameraRig from './world/CameraRig';

function Scene() {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 20, 10]} intensity={1.2} castShadow />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#1a2f2b" roughness={0.9} />
      </mesh>
      <Avatar speed={6} />
      <CameraRig />
    </>
  );
}

function App() {
  return (
    <main className="relative h-screen w-screen overflow-hidden bg-neutral-950">
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
        <h1 className="text-3xl font-light tracking-wide text-white drop-shadow-lg">
          noesismirror
        </h1>
      </div>
      <Canvas
        className="absolute inset-0"
        shadows
        camera={{ position: [0, 5, 7], fov: 55 }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </main>
  );
}

export default App;
