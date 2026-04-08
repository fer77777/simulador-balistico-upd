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

// --- COMPONENTE DE TRAYECTORIA (PREVISIÓN) ---
const TrajectoryLine = ({ points }: { points: [number, number, number][] }) => {
    if (points.length < 2) return null;
    return (
        <Line
            points={points}
            color="red"
            lineWidth={2}
            opacity={0.6}
            transparent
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

    // --- CÁLCULO DE LA PARÁBOLA EN TIEMPO REAL ---
    const laserPoints = useMemo(() => {
        const points: [number, number, number][] = [];
        const rad = angle * (Math.PI / 180);
        const vx = velocity * Math.cos(rad);
        const vy = velocity * Math.sin(rad);
        const g = 9.8 * 1.5; // Gravedad sincronizada

        for (let t = 0; t < 15; t += 0.1) {
            const x = vx * t;
            const y = 6 + (vy * t) - (0.5 * g * t * t); // 6 es la altura del cañón

            points.push([x, y, 0]);
            if (y < 0) break; // Detener cuando toca el suelo
        }
        return points;
    }, [angle, velocity]);

    // --- MANEJO DE IMAGEN ---
    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (userImage) URL.revokeObjectURL(userImage);
            const imageUrl = URL.createObjectURL(file);
            setUserImage(imageUrl);
            setTargetType('image');
        }
    };

    // --- LÓGICA DE DISPARO ---
    const handleFire = () => {
        projectileRef.current?.launch(velocity, angle);

        const rad = angle * (Math.PI / 180);
        const distance = (Math.pow(velocity, 2) * Math.sin(2 * rad)) / (9.8 * 1.5);

        // Guardar en base de datos vía Inertia
        router.post('/shots', {
            inclination: angle,
            velocity,
            distance: parseFloat(distance.toFixed(2))
        }, {
            preserveScroll: true
        });
    };

    return (
        <div className="relative w-full h-screen bg-[#0a0a0a] text-white overflow-hidden font-sans">
            
            {/* UI: PUNTUACIÓN */}
            <div className="absolute top-8 left-8 z-10 bg-black/40 backdrop-blur-md p-6 rounded-2xl border border-white/10">
                <p className="text-xs uppercase tracking-widest text-orange-500 font-bold mb-1">Simulador de Proyectiles</p>
                <h1 className="text-4xl font-black">SCORE: {score}</h1>
            </div>

            {/* UI: CONTROLES DERECHA */}
            <div className="absolute top-8 right-8 z-10 w-72 space-y-4 bg-black/40 backdrop-blur-md p-6 rounded-3xl border border-white/10">
                
                <div className="space-y-2">
                    <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-2 text-xs font-bold bg-zinc-800 hover:bg-zinc-700 rounded-xl transition-colors border border-white/5"
                    >
                        {userImage ? "✓ IMAGEN LISTA" : "SUBIR OBJETIVO PERSONAL"}
                    </button>
                </div>

                <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold text-zinc-400 uppercase">
                        <span>Ángulo</span>
                        <span className="text-orange-500">{angle}°</span>
                    </div>
                    <input type="range" min="10" max="85" value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-orange-500" />
                </div>

                <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold text-zinc-400 uppercase">
                        <span>Velocidad</span>
                        <span className="text-orange-500">{velocity} m/s</span>
                    </div>
                    <input type="range" min="20" max="250" value={velocity} onChange={(e) => setVelocity(Number(e.target.value))} className="w-full accent-orange-500" />
                </div>

                <button 
                    onClick={handleFire}
                    className="w-full py-4 bg-orange-600 hover:bg-orange-500 text-white font-black rounded-xl transition-all active:scale-95 shadow-lg shadow-orange-900/20 uppercase tracking-tighter"
                >
                    ¡Fuego!
                </button>
            </div>

            {/* ESCENA 3D */}
            <Canvas shadows>
                {/* Cámara con mejor ángulo de visión */}
                <PerspectiveCamera makeDefault position={[100, 60, 100]} fov={45} />
                <OrbitControls enableDamping maxPolarAngle={Math.PI / 2.1} />

                {/* Iluminación y Ambiente */}
                <color attach="background" args={["#87ceeb"]} />
                <Sky sunPosition={[100, 20, 100]} />
                <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                <ambientLight intensity={0.7} />
                <pointLight position={[100, 100, 100]} intensity={1} castShadow />
                <directionalLight position={[-50, 50, 50]} intensity={1.5} castShadow />

                {/* Componentes del Juego */}
                <Cannon angle={angle} />
                <Projectile ref={projectileRef} onHit={() => setScore(s => s + 50)} />
                <Terrain />
                <TrajectoryLine points={laserPoints} />

                {/* Objetivo con carga segura */}
                <Suspense fallback={<mesh position={[150, 5, 0]}><boxGeometry args={[4,4,4]} /><meshStandardMaterial color="orange" wireframe /></mesh>}>
                    <Target 
                        key={userImage || 'default-target'}
                        type={targetType}
                        position={[150, 5, 0]}
                        scoreValue={100}
                        imageUrl={userImage || undefined}
                        sizeMultiplier={targetSizeMultiplier}
                        imageSizeMultiplier={imageSizeMultiplier}
                    />
                </Suspense>
            </Canvas>
        </div>
    );
}