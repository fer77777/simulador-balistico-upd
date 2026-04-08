// resources/js/Pages/Simulator.tsx
import React, { useState, useRef, useMemo, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera, Sky, Environment, Line } from '@react-three/drei';
import { router } from '@inertiajs/react'; 
import { Cannon } from '../components/cannon';
import { Projectile, ProjectileRef } from '../components/Projectile';
import { Terrain } from '../components/Terrain';
import { Target } from '../components/Target';

interface Props { historial: any[]; }

const TrajectoryLine = ({ points }: { points: [number, number, number][] }) => {
    if (points.length < 2) return null;
    return <Line points={points} color="#1a1a1a" lineWidth={2} dashed dashSize={0.5} gapSize={0.3} opacity={0.7} transparent />;
};

export default function Simulator({ historial }: Props) {
    const [targetType, setTargetType] = useState<'cube' | 'sphere' | 'cylinder' | 'rect' | 'image'>('cube');
    const [angle, setAngle] = useState(45);
    const [velocity, setVelocity] = useState(100);
    const [score, setScore] = useState(0); 
    const [userName, setUserName] = useState("CADETE"); // Nuevo: Nombre
    const [showInfo, setShowInfo] = useState(false); // Nuevo: Tarjeta de matemáticas
    
    const projectileRef = useRef<ProjectileRef>(null);
    const [userImage, setUserImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [targetSizeMultiplier, setTargetSizeMultiplier] = useState(1.0);
    const [imageSizeMultiplier, setImageSizeMultiplier] = useState(1.0);

    const targetPos: [number, number, number] = [150, 5, 0]; // Posición fija del objetivo

    const laserPoints = useMemo(() => {
        const points: [number, number, number][] = [];
        const rad = angle * Math.PI / 180;
        const vx = velocity * Math.cos(rad);
        const vy = velocity * Math.sin(rad);
        let px = 0, py = 5;
        for (let t = 0; t < 10; t += 0.1) { 
            px = vx * t;
            py = 5 + (vy * t) - (0.5 * 9.8 * t * t);
            points.push([px, py, 0]);
            if (py < 0) break;
        }
        return points;
    }, [angle, velocity]);

    const handleFire = () => {
        projectileRef.current?.launch(velocity, angle);
        const rad = angle * (Math.PI / 180);
        const distance = (Math.pow(velocity, 2) * Math.sin(2 * rad)) / 9.8;
        router.post('/shots', { inclination: angle, velocity: velocity, distance: parseFloat(distance.toFixed(2)) }, { preserveScroll: true });
    };

    return (
        <div className="relative w-full h-screen bg-[#050505] overflow-hidden text-white font-sans">
            
            {/* UI IZQUIERDA: NOMBRE Y PUNTOS */}
            <div className="absolute top-10 left-10 z-10 space-y-4">
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl w-72">
                    <input 
                        type="text" 
                        value={userName} 
                        onChange={(e) => setUserName(e.target.value.toUpperCase())}
                        className="bg-transparent border-none p-0 text-orange-500 font-black text-xs tracking-widest uppercase focus:ring-0 w-full mb-1"
                    />
                    <h1 className="text-4xl font-black mt-1 tracking-tighter italic">PUNTOS: <span className="text-orange-500">{score}</span></h1>
                </div>
                {/* Selector de objetivo igual... */}
            </div>

            {/* BOTÓN INFO MATEMÁTICA */}
            <button 
                onClick={() => setShowInfo(!showInfo)}
                className="absolute bottom-10 left-10 z-10 bg-white/10 hover:bg-white/20 px-6 py-3 rounded-2xl backdrop-blur-md border border-white/10 text-[10px] font-bold uppercase tracking-widest"
            >
                {showInfo ? "✕ CERRAR" : "∑ FÓRMULAS"}
            </button>

            {/* TARJETA DE MATEMÁTICAS */}
            {showInfo && (
                <div className="absolute bottom-28 left-10 z-20 bg-zinc-900/90 backdrop-blur-2xl border border-orange-500/30 p-6 rounded-3xl shadow-2xl w-80 animate-in fade-in slide-in-from-bottom-4">
                    <h4 className="text-orange-500 font-bold mb-2 uppercase text-xs">Física del Tiro Parabólico</h4>
                    <div className="font-mono text-[10px] space-y-2 text-zinc-300">
                        <p className="border-b border-white/5 pb-1">X = v₀ · cos(θ) · t</p>
                        <p className="border-b border-white/5 pb-1">Y = h + v₀ · sin(θ) · t - ½gt²</p>
                        <p className="text-zinc-500 italic mt-2">* El impacto se valida por distancia euclidiana entre proyectil y objetivo.</p>
                    </div>
                </div>
            )}

            {/* Resto de la UI (Controles derecha) se mantiene igual... */}

            <Canvas shadows>
                <PerspectiveCamera makeDefault position={[200, 120, 200]} fov={45} />
                <Sky sunPosition={[100, 20, 100]} />
                <Stars radius={200} count={500} factor={2} fade speed={0.1} />
                <ambientLight intensity={0.8} />
                <directionalLight position={[100, 100, 100]} castShadow intensity={1.5} />
                <Environment preset="forest" /> 

                <TrajectoryLine points={laserPoints} />

                <Suspense fallback={null}>
                    <Cannon angle={angle} />
                    <Projectile 
                        ref={projectileRef} 
                        targetPosition={targetPos} // Le pasamos la posición para el choque
                        onHit={() => setScore(s => s + 1)} // Ahora suma de 1 en 1 solo al chocar
                    />
                    <Terrain />
                    <Target 
                        key={userImage || 'default'}
                        type={targetType} 
                        position={targetPos} 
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