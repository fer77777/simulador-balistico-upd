// resources/js/Pages/Simulator.tsx
import React, { useState, useRef, useMemo, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera, Sky, Environment, Line } from '@react-three/drei';
import { router } from '@inertiajs/react'; 
import { Cannon } from '../components/cannon';
import { Projectile, ProjectileRef } from '../components/Projectile';
import { Terrain } from '../components/Terrain';
import { Target } from '../components/Target';

interface Props {
    historial: any[];
}

// Sub-componente para la guía visual de la trayectoria
const TrajectoryLine = ({ points }: { points: [number, number, number][] }) => {
    if (points.length < 2) return null;
    return (
        <Line
            points={points}
            color="#ff4444" // Rojo brillante
            lineWidth={2}
            dashed
            dashSize={0.5}
            gapSize={0.3}
            opacity={0.7}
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

    // Cálculo de la trayectoria láser (Guía visual)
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
            if (py < 0) break; // Detenerse al tocar el suelo
        }
        return points;
    }, [angle, velocity]);

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (userImage) URL.revokeObjectURL(userImage);
            const imageUrl = URL.createObjectURL(file);
            setUserImage(imageUrl);
            setTargetType('image');
        }
    };

    const handleFire = () => {
        projectileRef.current?.launch(velocity, angle);
        const rad = angle * (Math.PI / 180);
        const distance = (Math.pow(velocity, 2) * Math.sin(2 * rad)) / 9.8;

        router.post('/shots', {
            inclination: angle,
            velocity: velocity,
            distance: parseFloat(distance.toFixed(2))
        }, { preserveScroll: true });
    };

    return (
        <div className="relative w-full h-screen bg-[#050505] overflow-hidden text-white font-sans">
            <style dangerouslySetInnerHTML={{ __html: `
                .custom-scrollbar::-webkit-scrollbar { width: 5px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: rgba(39, 39, 42, 0.2); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #ea580c; border-radius: 10px; }
            `}} />

            {/* UI IZQUIERDA: PUNTOS */}
            <div className="absolute top-10 left-10 z-10 space-y-4">
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl w-64">
                    <span className="text-orange-500 font-black text-xs tracking-widest uppercase">UPDS - Artillería</span>
                    <h1 className="text-4xl font-black mt-1 tracking-tighter">PUNTOS: {score}</h1>
                </div>

                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl w-64">
                    <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-4 block text-center">Objetivo</span>
                    <div className="grid grid-cols-5 gap-2">
                        {['cube', 'sphere', 'cylinder', 'rect', 'image'].map((t) => (
                            <button
                                key={t}
                                onClick={() => setTargetType(t as any)}
                                className={`py-2 text-[9px] font-bold rounded-lg transition-all border ${targetType === t ? 'bg-orange-600 border-orange-400' : 'bg-zinc-800/50 border-white/5 text-zinc-400'}`}
                            >
                                {t.slice(0,3).toUpperCase()}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* UI DERECHA: CONTROLES */}
            <div className="absolute top-10 right-10 z-10 w-80 space-y-4 h-[calc(100vh-80px)] flex flex-col">
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/5 p-8 rounded-3xl space-y-6 flex-shrink-0">
                    <h3 className="text-white font-bold text-center border-b border-white/10 pb-4 uppercase tracking-widest text-sm">Control de Fuego</h3>
                    
                    <div className="space-y-4">
                        <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                        <button onClick={() => fileInputRef.current?.click()} className="w-full py-2 text-[10px] bg-zinc-800 border border-white/10 rounded-xl uppercase font-bold">
                            {userImage ? "✓ Imagen Cargada" : "↑ Subir Imagen"}
                        </button>

                        <div>
                            <div className="flex justify-between text-[10px] text-zinc-400 mb-1 uppercase">
                                <span>Tamaño</span>
                                <span className="text-orange-400">{targetType === 'image' ? imageSizeMultiplier : targetSizeMultiplier}x</span>
                            </div>
                            <input type="range" min="0.5" max="3.0" step="0.1" value={targetType === 'image' ? imageSizeMultiplier : targetSizeMultiplier} onChange={(e) => targetType === 'image' ? setImageSizeMultiplier(parseFloat(e.target.value)) : setTargetSizeMultiplier(parseFloat(e.target.value))} className="w-full accent-orange-500" />
                        </div>

                        <div>
                            <div className="flex justify-between text-xs text-zinc-400 mb-1 uppercase"><span>Inclinación: {angle}°</span></div>
                            <input type="range" min="10" max="85" value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-orange-500" />
                        </div>

                        <div>
                            <div className="flex justify-between text-xs text-zinc-400 mb-1 uppercase"><span>Velocidad: {velocity} m/s</span></div>
                            <input type="range" min="20" max="250" value={velocity} onChange={(e) => setVelocity(Number(e.target.value))} className="w-full accent-orange-500" />
                        </div>

                        <button onClick={handleFire} className="w-full py-4 bg-orange-600 hover:bg-orange-500 font-black rounded-2xl active:scale-95 uppercase tracking-widest transition-all shadow-xl">
                            ¡FUEGO!
                        </button>
                    </div>
                </div>

                {/* HISTORIAL */}
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/5 p-5 rounded-3xl flex-grow overflow-hidden flex flex-col">
                    <h3 className="text-orange-500 font-bold mb-4 text-xs tracking-widest uppercase">Registro de Telemetría</h3>
                    <div className="overflow-y-auto pr-3 custom-scrollbar flex-grow">
                        <table className="w-full text-[10px] border-separate border-spacing-y-2">
                            <tbody className="text-zinc-300">
                                {historial.map((tiro) => (
                                    <tr key={tiro.id} className="bg-white/5 rounded-lg">
                                        <td className="py-3 px-2 font-mono">{tiro.inclination}°</td>
                                        <td className="py-3 px-2 font-mono">{tiro.velocity}m/s</td>
                                        <td className="py-3 px-2 text-orange-400 font-bold font-mono">{tiro.distance}m</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* ESCENA 3D */}
            <Canvas shadows>
                <PerspectiveCamera makeDefault position={[200, 120, 200]} fov={45} />
                <Sky sunPosition={[100, 20, 100]} />
                <Stars radius={200} count={500} factor={2} fade speed={0.1} />
                <ambientLight intensity={0.8} />
                <directionalLight position={[100, 100, 100]} castShadow intensity={1.5} />
                <Environment preset="forest" /> 

                {/* La guía visual del cañón */}
                <TrajectoryLine points={laserPoints} />

                <Suspense fallback={null}>
                    <Cannon angle={angle} />
                    <Projectile ref={projectileRef} onHit={() => setScore(s => s + 50)} />
                    <Terrain />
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