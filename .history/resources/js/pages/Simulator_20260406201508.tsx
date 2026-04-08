// resources/js/Pages/Simulator.tsx
import React, { useState, useRef, useMemo, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera, Sky, Line } from '@react-three/drei';
import { router } from '@inertiajs/react'; 
import { Cannon } from '../components/cannon';
import { Projectile, ProjectileRef } from '../components/Projectile';
import { Terrain } from '../components/Terrain';
import { Target } from '../components/Target';

// --- NUEVO: COMPONENTE PARA LA GUÍA VISUAL ---
const TrajectoryLine = ({ points }: { points: [number, number, number][] }) => {
    if (points.length < 2) return null;
    return (
        <Line
            points={points}
            color="#ff4444" // Rojo para que resalte
            lineWidth={2}
            dashed
            dashSize={0.5}
            gapSize={0.3}
            opacity={0.6}
            transparent
        />
    );
};

export default function Simulator({ historial }: Props) {
    // ... (Mantengo todos tus estados iguales)
    const [targetType, setTargetType] = useState<'cube' | 'sphere' | 'cylinder' | 'rect' | 'image'>('cube');
    const [angle, setAngle] = useState(45);
    const [velocity, setVelocity] = useState(100);
    const [score, setScore] = useState(0); 
    const projectileRef = useRef<ProjectileRef>(null);
    const [userImage, setUserImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [targetSizeMultiplier, setTargetSizeMultiplier] = useState(1.0);
    const [imageSizeMultiplier, setImageSizeMultiplier] = useState(1.0);

    // Tu lógica matemática (Sin cambios)
    const laserPoints = useMemo(() => {
        const points: [number, number, number][] = [];
        const rad = angle * Math.PI / 180;
        const vx = velocity * Math.cos(rad);
        const vy = velocity * Math.sin(rad);
        let px = 0, py = 6; // Ajustado a altura de cañón

        for (let t = 0; t < 10; t += 0.1) { 
            px = vx * t;
            py = 6 + (vy * t) - (0.5 * 9.8 * t * t);
            if (py < 0) {
                points.push([px, 0, 0]); // Punto final en el suelo
                break;
            }
            points.push([px, py, 0]);
        }
        return points;
    }, [angle, velocity]);

    // ... (Manejadores handleImageUpload y handleFire sin cambios)

    return (
        <div className="relative w-full h-screen bg-[#050505] overflow-hidden text-white">
            {/* ... Tu UI de Puntos, Selección y Controles se mantiene igual ... */}
            
            {/* CANVAS REPARADO */}
            <Canvas shadows>
                <PerspectiveCamera makeDefault position={[200, 120, 200]} fov={45} />
                <color attach="background" args={["#87ceeb"]} />
                <Sky sunPosition={[100, 20, 100]} />
                <Stars radius={200} count={500} factor={2} fade speed={0.1} />
                <ambientLight intensity={0.8} />
                <directionalLight position={[100, 100, 100]} castShadow intensity={1.5} />

                {/* GUI: Línea de trayectoria */}
                <TrajectoryLine points={laserPoints} />

                <Cannon angle={angle} />
                <Projectile ref={projectileRef} onHit={() => setScore(s => s + 50)} />
                <Terrain />

                <Suspense fallback={<mesh position={[150, 5, 0]}><boxGeometry /></mesh>}>
                    <Target 
                        key={userImage || 'default'}
                        type={targetType} 
                        position={[150, 5, 0]} 
                        scoreValue={100} 
                        imageUrl={userImage || undefined}
                        sizeMultiplier={targetSizeMultiplier}
                        imageSizeMultiplier={imageSizeMultiplier}
                    />
                </Suspense>

                <OrbitControls maxPolarAngle={Math.PI / 2.1} makeDefault enableDamping />
            </Canvas>                
        </div>
    );
}