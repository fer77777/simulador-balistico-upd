// resources/js/Pages/Simulator.tsx
import React, { useState, useRef, useEffect } from 'react';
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

    // Estado para la imagen y multiplicadores
    const [userImage, setUserImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [targetSizeMultiplier, setTargetSizeMultiplier] = useState(1.0);
    const [imageSizeMultiplier, setImageSizeMultiplier] = useState(1.0);

    // Posición del objetivo (Fijada para que la bala sepa a dónde ir)
    const targetPos: [number, number, number] = [150, 5, 0];

    // Limpieza de URLs para evitar fugas de memoria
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
        // 1. Lanzar proyectil físicamente
        projectileRef.current?.launch(velocity, angle);

        // 2. Registrar telemetría en BD
        const rad = angle * (Math.PI / 180);
        const distance = (Math.pow(velocity, 2) * Math.sin(2 * rad)) / 9.8;

        router.post('/shots', {
            inclination: angle,
            velocity: velocity,
            distance: parseFloat(distance.toFixed(2))
        }, {
            preserveScroll: true,
        });
    };

    return (
        <div className="relative w-full h-screen bg-[#020202] overflow-hidden text-white font-sans">
            
            <style dangerouslySetInnerHTML={{ __html: `
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #ea580c; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255,255,255,0.05); }
            `}} />

            {/* UI: IZQUIERDA - SCORE */}
            <div className="absolute top-6 left-6 z-10 space-y-4">
                <div className="bg-zinc-900/90 backdrop-blur-md border border-white/10 p-5 rounded-2xl shadow-2xl w-56">
                    <p className="text-orange-500 font-bold text-[10px] tracking-widest uppercase">Puntuación Total</p>
                    <h1 className="text-4xl font-black tabular-nums">{score}</h1>
                </div>
                
                <div className="bg-zinc-900/90 backdrop-blur-md border border-white/10 p-4 rounded-2xl w-56">
                    <p className="text-zinc-500 text-[9px] uppercase font-bold mb-3">Geometría del Blanco</p>
                    <div className="grid grid-cols-3 gap-2">
                        {['cube', 'sphere', 'rect', 'cylinder', 'image'].map((t) => (
                            <button
                                key={t}
                                onClick={() => setTargetType(t as any)}
                                className={`py-2 text-[10px] font-bold rounded-lg border transition-all ${targetType === t ? 'bg-orange-600 border-orange-400' : 'bg-zinc-800 border-transparent text-zinc-500'}`}
                            >
                                {t.toUpperCase().slice(0, 4)}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* UI: DERECHA - CONTROLES */}
            <div className="absolute top-6 right-6 z-10 w-72 space-y-4 h-[calc(100vh-48px)] flex flex-col">
                <div className="bg-zinc-900/90 backdrop-blur-md border border-white/10 p-6 rounded-2xl shadow-2xl">
                    <div className="space-y-5">
                        <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                        <button onClick={() => fileInputRef.current?.click()} className="w-full py-2 text-[10px] bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors uppercase font-bold">
                            {userImage ? "✓ Imagen Cargada" : "Subir Foto Objetivo"}
                        </button>

                        <div>
                            <div className="flex justify-between text-[10px] text-zinc-400 mb-2 uppercase">
                                <span>Escala</span>
                                <span className="text-orange-500">{targetType === 'image' ? imageSizeMultiplier : targetSizeMultiplier}x</span>
                            </div>
                            <input type="range" min="0.5" max="3.0" step="0.1" value={targetType === 'image' ? imageSizeMultiplier : targetSizeMultiplier} onChange={(e) => targetType === 'image' ? setImageSizeMultiplier(parseFloat(e.target.value)) : setTargetSizeMultiplier(parseFloat(e.target.value))} className="w-full accent-orange-500" />
                        </div>

                        <div>
                            <div className="flex justify-between text-[10px] text-zinc-400 mb-2 uppercase">
                                <span>Ángulo: {angle}°</span>
                            </div>
                            <input type="range" min="10" max="85" value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-orange-500" />
                        </div>

                        <div>
                            <div className="flex justify-between text-[10px] text-zinc-400 mb-2 uppercase">
                                <span>Velocidad: {velocity} m/s</span>
                            </div>
                            <input type="range" min="20" max="250" value={velocity} onChange={(e) => setVelocity(Number(e.target.value))} className="w-full accent-orange-500" />
                        </div>

                        <button onClick={handleFire} className="w-full py-4 bg-orange-600 hover:bg-orange-500 text-white font-black rounded-xl transition-transform active:scale-95 shadow-lg uppercase tracking-widest text-sm">
                            ¡FUEGO!
                        </button>
                    </div>
                </div>

                {/* HISTORIAL */}
                <div className="bg-zinc-900/90 backdrop-blur-md border border-white/10 p-5 rounded-2xl shadow-2xl flex-grow overflow-hidden flex flex-col">
                    <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-4">Telemetría Reciente</p>
                    <div className="overflow-y-auto custom-scrollbar flex-grow pr-2">
                        <table className="w-full text-[10px] border-separate border-spacing-y-1">
                            <tbody className="text-zinc-400">
                                {historial.map((tiro) => (
                                    <tr key={tiro.id} className="bg-white/5 rounded-lg">
                                        <td className="p-2 rounded-l-lg font-mono">{tiro.inclination}°</td>
                                        <td className="p-2 font-mono text-orange-500 font-bold">{tiro.distance}m</td>
                                        <td className="p-2 rounded-r-lg text-right text-[8px] text-zinc-600">
                                            {new Date(tiro.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* ESCENA 3D */}
            <Canvas shadows>
                <PerspectiveCamera makeDefault position={[200, 100, 200]} fov={45} />
                <Sky sunPosition={[100, 20, 100]} />
                <Stars radius={200} count={1000} factor={4} fade speed={1} />
                <ambientLight intensity={0.4} />
                <directionalLight position={[100, 100, 100]} castShadow intensity={1.5} shadow-mapSize={[1024, 1024]} />
                <Environment preset="night" />

                <Suspense fallback={null}>
                    <Cannon angle={angle} />
                    
                    <Projectile 
                        ref={projectileRef} 
                        targetPosition={targetPos}
                        onHit={() => setScore(s => s + 100)} 
                    />
                    
                    <Target 
                        key={userImage || 'target'} // Forzar reset al cambiar imagen
                        type={targetType} 
                        position={targetPos} 
                        scoreValue={100} 
                        imageUrl={userImage || undefined}
                        sizeMultiplier={targetSizeMultiplier}
                        imageSizeMultiplier={imageSizeMultiplier}
                    />

                    <Terrain />
                </Suspense>

                <OrbitControls maxPolarAngle={Math.PI / 2.1} makeDefault enableDamping />
            </Canvas>
        </div>
    );
}