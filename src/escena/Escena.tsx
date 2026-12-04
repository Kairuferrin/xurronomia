import { Canvas } from '@react-three/fiber';

export default function Escena() {
  return (
    <Canvas className="escena" camera={{ position: [6, 5, 8], fov: 45 }}>
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 8, 4]} intensity={1.2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#c9c3b6" />
      </mesh>
    </Canvas>
  );
}
