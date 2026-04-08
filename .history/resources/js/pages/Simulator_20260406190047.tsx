// resources/js/Pages/Simulator.tsx
import React, { useState, useRef, useMemo, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera, Sky, Line } from '@react-three/drei';
import { router } from '@inertiajs/react'; 
import { Cannon } from '../components/cannon';
import { Projectile, ProjectileRef } from '../components/Projectile';
import { Terrain } from '../components/Terrain';
import { Target } from '../components/Target';

interface Props {
    historial: any[];
}

// --- TRAYECTORIA ---
const TrajectoryLine = ({ points }: { points: [number, number, number][] }) => {
    if (points.length < 2) return null;
    return (
        <Line
            points={points}
            color="red"
            lineWidth={2}
        />
    );
};

export default function Simulator({ historial }: Props) {
    const [targetType, setTargetType] = useState<'cube' | 'sphere' | 'cylinder' | 'rect' | 'image'>('cube');
    const [angle, setAngle] = useState(45);
    const [velocity, setVelocity] = useState(100);
    const [score, setScore] = useState(0);

    const projectileRef = useRef<ProjectileRef>(null);

    const [userImage, setUserImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [targetSizeMultiplier, setTargetSizeMultiplier] = useState(1.0);
    const [imageSizeMultiplier, setImageSizeMultiplier] = useState(1.0);

    // --- TRAYECTORIA ---
    const laserPoints = useMemo(() => {
        const points: [number, number, number][] = [];
        const rad = angle * (Math.PI / 180);
        const vx = velocity * Math.cos(rad);
        const vy = velocity * Math.sin(rad);
        const g = 9.8 * 1.5;

        for (let t = 0; t < 15; t += 0.1) {
            const x = vx * t;
            const y = 6 + (vy * t) - (0.5 * g * t * t);

            points.push([x, y, 0]);
            if (y < 0) break;
        }

        return points;
    }, [angle, velocity]);

    // --- IMAGEN ---
    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (userImage) URL.revokeObjectURL(userImage);

            const imageUrl = URL.createObjectURL(file);
            setUserImage(imageUrl);
            setTargetType('image');
        }
    };

    // --- DISPARO ---
    const handleFire = () => {
        projectileRef.current?.launch(velocity, angle);

        const rad = angle * (Math.PI / 180);
        const distance = (Math.pow(velocity, 2) * Math.sin(2 * rad)) / (9.8 * 1.5);

        router.post('/shots', {
            inclination: angle,
            velocity,
            distance: parseFloat(distance.toFixed(2))
        }, {
            preserveScroll: true
        });
    };

    return (
        <div className="relative w-full h-screen bg-black text-white">
            
            {/* UI IZQUIERDA */}
            <div className="absolute top-10 left-10 z-10">
                <h1 className="text-3xl font-bold">PUNTOS: {score}</h1>
            </div>

            {/* UI DERECHA */}
            <div className="absolute top-10 right-10 z-10 w-64 space-y-3">

                <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />

                <button onClick={() => fileInputRef.current?.click()}>
                    Subir Imagen
                </button>

                <input type="range" min="10" max="85"
                    value={angle}
                    onChange={(e) => setAngle(Number(e.target.value))}
                />

                <input type="range" min="20" max="250"
                    value={velocity}
                    onChange={(e) => setVelocity(Number(e.target.value))}
                />

                <button onClick={handleFire}>
                    FUEGO
                </button>
            </div>

            {/* ESCENA */}
            <Canvas shadows>

                {/* CÁMARA ARREGLADA */}
                <PerspectiveCamera makeDefault position={[50, 30, 50]} fov={50} />

                {/* FONDO */}
                <color attach="background" args={["#87ceeb"]} />

                {/* CIELO */}
                <Sky sunPosition={[100, 20, 100]} />

                {/* ESTRELLAS */}
                <Stars />

                {/* LUCES MEJORADAS */}
                <ambientLight intensity={1.2} />
                <directionalLight position={[50, 50, 50]} intensity={2} castShadow />

                {/* ESCENA BASE */}
                <Cannon angle={angle} />
                <Projectile ref={projectileRef} onHit={() => setScore(s => s + 50)} />
                <Terrain />
                <TrajectoryLine points={laserPoints} />

                {/* TARGET SEGURO */}
                <Suspense fallback={null}>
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

                {/* CONTROLES */}
                <OrbitControls enableDamping />
            </Canvas>
        </div>
    );
}