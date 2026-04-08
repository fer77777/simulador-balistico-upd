// resources/js/Pages/Simulator.tsx
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera, Sky, Environment } from '@react-three/drei';
import { router } from '@inertiajs/react'; 
import { Cannon } from '../components/cannon';
import { Projectile, ProjectileRef } from '../components/Projectile';
import { Terrain } from '../components/Terrain';
import { Suspense } from 'react'; 
import { Target } from '../components/Target';

interface Props {
    historial: any[];
}

export default function Simulator({ historial }: Props) {
    const [targetType, setTargetType] = useState<'cube' | 'sphere' | 'cylinder' | 'rect' | 'image'>('cube');
    const [angle, setAngle] = useState(45);
    const [velocity, setVelocity] = useState(100);
    const [score, setScore] = useState(0); 
    const projectileRef = useRef<ProjectileRef>(null);

    // Configuración del Objetivo
    const [userImage, setUserImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [targetSizeMultiplier, setTargetSizeMultiplier] = useState(1.0);
    const [imageSizeMultiplier, setImageSizeMultiplier] = useState(1.0);
    
    // Posición fija del objetivo (puedes hacerla dinámica luego)
    const targetPos: [number, number, number] = [150, 5, 0];

    // Limpieza de memoria para URLs de imágenes
    useEffect(() => {
        return () => {
            if (userImage) URL.revokeObjectURL(userImage);
        };
    }, [userImage]);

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

        // Cálculo de distancia teórica para la base de datos
        const rad = angle * (Math.PI / 180);
        const distance = (Math.pow(velocity, 2) * Math.sin(2 * rad)) / 9.8;

        router.post('/shots', {
            inclination: angle,
            velocity: velocity,
            distance: parseFloat(distance.toFixed(2))
        }, {
            preserveScroll: true,
            onSuccess: () => console.log("¡Telemetría guardada!")
        });
    };

    return (
        <div className="relative w-full h-screen bg-[#050505] overflow-hidden text-white font-sans">
            
            <style dangerouslySetInnerHTML={{ __html: `
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0, 0, 0, 0.2); }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #ea580c; border-radius: 10px; }
            `}} />

            {/* PANEL IZQUIERDO: SCORE Y SELECCIÓN */}
            <div className="absolute top-8 left-8 z-10 space-y-4">
                <div className="bg-zinc-900/80 backdrop-blur-md border border-white/10 p-5 rounded-2xl shadow-2xl w-60">
                    <span className="text-orange-500 font-bold text-[10px] tracking-[0.2em] uppercase">Sistema de Tiro</span>
                    <h1 className="text-4xl font-black mt-1 tracking-tighter tabular-nums text-white">
                        {score.toLocaleString()} <span className="text-sm font-normal text-zinc-500">PTS</span>
                    </h1>
                </div>

                <div className="bg-zinc-900/80 backdrop-blur-md border border-white/10 p-4 rounded-2xl shadow-2xl w-60">
                    <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-3 block text-center">Geometría Objetivo</span>
                    <div className="grid grid-cols-5 gap-1.5">
                        {['cube', 'sphere', 'cylinder', 'rect', 'image'].map((t) => (
                            <button
                                key={t}
                                onClick={() => setTargetType(t as any)}
                                className={`py-2 text-[9px] font-bold rounded-lg transition-all border ${targetType === t ? 'bg-orange-600 border-orange-400 text-white' : 'bg-zinc-800/50 border-white/5 text-zinc-500 hover:text-zinc-300'}`}
                            >
                                {t.slice(0,3).toUpperCase()}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* PANEL DERECHO: CONTROLES E HISTORIAL */}
            <div className="absolute top-8 right-8 z-10 w-72 space-y-4 h-[calc(100vh-64px)] flex flex-col">
                <div className="bg-zinc-900/80 backdrop-blur-md border border-white/10 p-6 rounded-2xl shadow-2xl flex-shrink-0">
                    <h3 className="text-white font-bold mb-5 flex items-center justify-center gap-2 border-b border-white/5 pb-3 uppercase tracking-widest text-[11px]">
                        Control de Balística
                    </h3>
                    
                    <div className="space-y-5">
                        <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                        <button onClick={() => fileInputRef.current?.click()} className="w-full py-2.5 text-[10px] bg-zinc-800 border border-white/5 rounded-xl hover:bg-zinc-700 transition-all uppercase font-bold tracking-tighter">
                            {userImage ? "✓ Foto Lista" : "↑ Cargar Retrato"}
                        </button>

                        <div>
                            <div className="flex justify-between text-[10px] text-zinc-400 mb-2 uppercase font-bold">
                                <span>Escala</span>
                                <span className="text-orange-500">{targetType === 'image' ? imageSizeMultiplier : targetSizeMultiplier}x</span>
                            </div>
                            <input type="range" min="0.5" max="3.0" step="0.1" value={targetType === 'image' ? imageSizeMultiplier : targetSizeMultiplier} onChange={(e) => targetType === 'image' ? setImageSizeMultiplier(parseFloat(e.target.value)) : setTargetSizeMultiplier(parseFloat(e.target.value))} className="w-full accent-orange-600 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer" />
                        </div>

                        <div>
                            <div className="flex justify-between text-[10px] text-zinc-400 mb-2 uppercase font-bold">
                                <span>Ángulo: {angle}°</span>
                            </div>
                            <input type="range" min="10" max="85" value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-orange-600 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer" />
                        </div>

                        <div>
                            <div className="flex justify-between text-[10px] text-zinc-400 mb-2 uppercase font-bold">
                                <span>Velocidad: {velocity} m/s</span>
                            </div>
                            <input type="range" min="20" max="250" value={velocity} onChange={(e) => setVelocity(Number(e.target.value))} className="w-full accent-orange-600 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer" />
                        </div>

                        <button onClick={handleFire} className="w-full py-4 bg-orange-600 hover:bg-orange-500 text-white font-black rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-orange-900/20 uppercase tracking-widest text-sm">
                            ¡FUEGO!
                        </button>
                    </div>
                </div>

                {/* TELEMETRÍA */}
                <div className="bg-zinc-900/80 backdrop-blur-md border border-white/10 p-5 rounded-2xl shadow-2xl flex-grow overflow-hidden flex flex-col min-h-0">
                    <h3 className="text-zinc-400 font-bold mb-4 text-[10px] tracking-widest uppercase flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse"></span>
                        Log de Telemetría
                    </h3>
                    
                    <div className="overflow-y-auto pr-2 custom-scrollbar flex-grow">
                        <table className="w-full text-[10px] text-left border-separate border-spacing-y-1.5">
                            <thead>
                                <tr className="text-zinc-600 uppercase text-[8px] tracking-widest">
                                    <th className="pb-1 px-1">INC.</th>
                                    <th className="pb-1 px-1">VEL.</th>
                                    <th className="pb-1 px-1">DIST.</th>
                                    <th className="pb-1 text-right px-1">DATA</th>
                                </tr>
                            </thead>
                            <tbody className="text-zinc-400">
                                {historial.map((tiro) => (
                                    <tr key={tiro.id} className="bg-white/[0.03] group hover:bg-orange-500/10 transition-colors">
                                        <td className="py-2.5 px-2 rounded-l-lg font-mono text-zinc-300">{tiro.inclination}°</td>
                                        <td className="py-2.5 px-1 font-mono">{tiro.velocity}</td>
                                        <td className="py-2.5 px-1 text-orange-500 font-bold font-mono">{tiro.distance}m</td>
                                        <td className="py-2.5 px-2 text-right rounded-r-lg font-mono text-[9px] leading-tight">
                                            <div className="text-zinc-500">
                                                {new Date(tiro.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <Canvas shadows>
                <PerspectiveCamera makeDefault position={[200, 120, 200]} fov={45} />
                <color attach="background" args={["#0a0a0a"]} />
                <Sky sunPosition={[100, 20, 100]} />
                <Stars radius={200} depth={50} count={1000} factor={4} saturation={0} fade speed={0.5} />
                <ambientLight intensity={0.5} />
                <directionalLight position={[100, 100, 100]} castShadow intensity={1.5} shadow-mapSize={[2048, 2048]} />
                <Environment preset="night" /> 

                <Suspense fallback={null}>
                    <Cannon angle={angle} />
                    {/* ENVIAMOS targetPosition PARA LA COLISIÓN 3D */}
                    <Projectile 
                        ref={projectileRef} 
                        targetPosition={targetPos}
                        onHit={() => setScore(s => s + 100)} 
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

                <OrbitControls maxPolarAngle={Math.PI / 2.1} makeDefault enableDamping dampingFactor={0.05} />
            </Canvas>                
        </div>
    );
}