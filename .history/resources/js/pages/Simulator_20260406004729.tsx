import React, { useState, useRef, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera, Sky, Environment } from '@react-three/drei';
import { router } from '@inertiajs/react'; 
import { Cannon } from '../components/cannon';
import { Projectile, ProjectileRef } from '../components/Projectile';
import { Terrain } from '../components/Terrain';
import { Suspense } from 'react'; // <--- Vital para que no se ponga negra la pantalla
import { Target } from '../components/Target'; // <--- Importar el componente que creamos

interface Props {
    historial: any[];
}

export default function Simulator({ historial }: Props) {
    const [targetType, setTargetType] = useState<'cube' | 'sphere' | 'cylinder' | 'rect' | 'image'>('cube');
    const [angle, setAngle] = useState(45);
    const [velocity, setVelocity] = useState(100);
    const [score, setScore] = useState(0); 
    const projectileRef = useRef<ProjectileRef>(null);

    // --- NUEVOS ESTADOS AÑADIDOS ---
    const [userImage, setUserImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [targetSizeMultiplier, setTargetSizeMultiplier] = useState(1.0);
    const [imageSizeMultiplier, setImageSizeMultiplier] = useState(1.0);

    const laserPoints = useMemo(() => {
        const points: [number, number, number][] = [];
        const rad = angle * Math.PI / 180;
        const vx = velocity * Math.cos(rad);
        const vy = velocity * Math.sin(rad);
        let px = 0, py = 5;

        for (let t = 0; t < 6; t += 0.1) { 
            px = vx * t;
            py = 5 + (vy * t) - (0.5 * 9.8 * t * t);
            if (py < 0) break; 
            points.push([px, py, 0]);
        }
        return points;
    }, [angle, velocity]);

    // --- LÓGICA PARA SUBIR IMAGEN ---
    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setUserImage(reader.result as string);
                setTargetType('image');
            };
            reader.readAsDataURL(file);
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
        }, {
            preserveScroll: true,
            onSuccess: () => console.log("¡Tiro guardado!")
        });
    };

return (
        <div className="relative w-full h-screen bg-[#050505] overflow-hidden text-white font-sans">
            
            <style dangerouslySetInnerHTML={{ __html: `
                .custom-scrollbar::-webkit-scrollbar { width: 5px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: rgba(39, 39, 42, 0.2); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #ea580c; border-radius: 10px; }
            `}} />

            {/* IZQUIERDA: PANEL DE PUNTOS Y OBJETIVOS */}
            <div className="absolute top-10 left-10 z-10 space-y-4">
                {/* PANEL DE PUNTOS */}
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl w-64">
                    <span className="text-orange-500 font-black text-xs tracking-widest uppercase">UPDS - Artillería</span>
                    <h1 className="text-4xl font-black mt-1 tracking-tighter text-white">PUNTOS: {score}</h1>
                </div>

                {/* SELECCIÓN DE OBJETIVO (AHORA ABAJO DE PUNTOS) */}
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl w-64">
                    <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-4 block text-center">Tipo de Objetivo</span>
                    <div className="grid grid-cols-5 gap-2">
                        {['cube', 'sphere', 'cylinder', 'rect', 'image'].map((t) => (
                            <button
                                key={t}
                                onClick={() => setTargetType(t as any)}
                                className={`py-2 text-[9px] font-bold rounded-lg transition-all border ${
                                    targetType === t 
                                    ? 'bg-orange-600 border-orange-400 text-white shadow-lg shadow-orange-900/40' 
                                    : 'bg-zinc-800/50 border-white/5 text-zinc-400 hover:bg-zinc-700'
                                }`}
                            >
                                {t.slice(0,3).toUpperCase()}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* DERECHA: PANEL DE CONTROL Y TELEMETRÍA */}
            <div className="absolute top-10 right-10 z-10 w-80 space-y-4 h-[calc(100vh-80px)] flex flex-col">
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/5 p-8 rounded-3xl space-y-8 shadow-2xl flex-shrink-0">
                    <h3 className="text-white font-bold mb-6 flex items-center justify-center gap-2 border-b border-white/10 pb-4 uppercase tracking-widest text-sm">
                        <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                        Control de Fuego
                    </h3>
                    
                    <div className="space-y-6">
                        {/* BOTÓN SUBIR IMAGEN */}
                        <div className="space-y-2">
                            <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                            <button 
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full py-2.5 text-[10px] bg-zinc-800 border border-white/10 rounded-xl hover:bg-zinc-700 transition-colors uppercase font-bold"
                            >
                                {userImage ? "✓ Imagen Cargada" : "↑ Subir Imagen"}
                            </button>
                        </div>

                        {/* AJUSTE DE TAMAÑO */}
                        <div>
                            <div className="flex justify-between text-[10px] text-zinc-400 mb-2 uppercase">
                                <span>Ajuste de Tamaño</span>
                                <span className="text-orange-400 font-bold">
                                    {targetType === 'image' ? imageSizeMultiplier.toFixed(1) : targetSizeMultiplier.toFixed(1)}x
                                </span>
                            </div>
                            <input 
                                type="range" min="0.5" max="3.0" step="0.1" 
                                value={targetType === 'image' ? imageSizeMultiplier : targetSizeMultiplier} 
                                onChange={(e) => targetType === 'image' ? setImageSizeMultiplier(parseFloat(e.target.value)) : setTargetSizeMultiplier(parseFloat(e.target.value))}
                                className="w-full accent-orange-500 cursor-pointer" 
                            />
                        </div>

                        <div>
                            <div className="flex justify-between text-xs text-zinc-400 mb-2 font-mono uppercase">
                                <span>Inclinación</span>
                                <span className="text-orange-400 font-bold">{angle}°</span>
                            </div>
                            <input type="range" min="10" max="85" value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-orange-500 cursor-pointer" />
                        </div>

                        <div>
                            <div className="flex justify-between text-xs text-zinc-400 mb-2 font-mono uppercase">
                                <span>Velocidad</span>
                                <span className="text-orange-400 font-bold">{velocity} m/s</span>
                            </div>
                            <input type="range" min="20" max="250" value={velocity} onChange={(e) => setVelocity(Number(e.target.value))} className="w-full accent-orange-500 cursor-pointer" />
                        </div>

                        <button onClick={handleFire} className="w-full py-5 bg-orange-600 hover:bg-orange-500 text-white font-black rounded-2xl transition-all active:scale-95 shadow-xl shadow-orange-900/30 uppercase tracking-widest">
                            ¡FUEGO!
                        </button>
                    </div>
                </div>

                {/* TABLA DE HISTORIAL CON SCROLLBAR PERSONALIZADO */}
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/5 p-5 rounded-3xl shadow-2xl flex-grow overflow-hidden flex flex-col min-h-0">
                    <h3 className="text-orange-500 font-bold mb-4 text-xs tracking-widest uppercase flex items-center gap-2">
                        <div className="w-1 h-4 bg-orange-500 rounded-full"></div>
                        Registro de Telemetría
                    </h3>
                    
                    <div className="overflow-y-auto pr-3 custom-scrollbar flex-grow">
                        <table className="w-full text-[10px] text-left border-separate border-spacing-y-2">
                            <thead>
                                <tr className="text-zinc-500 uppercase tracking-tighter text-[9px]">
                                    <th className="pb-2 font-medium px-1">Ang.</th>
                                    <th className="pb-2 font-medium px-1">Vel.</th>
                                    <th className="pb-2 font-medium px-1">Dist.</th>
                                    <th className="pb-2 font-medium text-right px-2 font-sans">Timestamp</th>
                                </tr>
                            </thead>
                            <tbody className="text-zinc-300">
                                {historial.map((tiro) => (
                                    <tr key={tiro.id} className="bg-white/5 rounded-lg overflow-hidden group hover:bg-orange-500/10 transition-colors">
                                        <td className="py-3 px-1 rounded-l-lg font-mono">{tiro.inclination}°</td>
                                        <td className="py-3 px-1 font-mono">{tiro.velocity}</td>
                                        <td className="py-3 px-1 text-orange-400 font-bold font-mono">{tiro.distance}m</td>
                                        <td className="py-3 px-2 text-right rounded-r-lg font-mono leading-tight">
                                            <div className="text-zinc-400 text-[9px]">
                                                {new Date(tiro.created_at).toLocaleDateString('es-ES', {
                                                    day: '2-digit', month: '2-digit', year: '2-digit'
                                                })}
                                            </div>
                                            <div className="text-orange-500/80 text-[8px]">
                                                {new Date(tiro.created_at).toLocaleTimeString([], { 
                                                    hour: '2-digit', minute: '2-digit' 
                                                })}
                                            </div>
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
                <PerspectiveCamera makeDefault position={[200, 120, 200]} fov={45} />
                <color attach="background" args={["#87ceeb"]} />
                <Sky sunPosition={[100, 20, 100]} />
                <Stars radius={200} depth={50} count={500} factor={2} saturation={0} fade speed={0.1} />
                <ambientLight intensity={0.8} />
                <directionalLight position={[100, 100, 100]} castShadow intensity={1.5} shadow-mapSize={[2048, 2048]} color="#ffffff" />
                <Environment preset="forest" /> 

                <Suspense fallback={null}>
                    <Cannon angle={angle} />
                    <Projectile ref={projectileRef} onHit={() => setScore(s => s + 50)} />
                    <Terrain />
                    <Target 
                        type={targetType} 
                        position={[150, 5, 0]} 
                        scoreValue={100} 
                        imageUrl={targetType === 'image' && userImage ? userImage : undefined}
                        sizeMultiplier={targetSizeMultiplier}
                        imageSizeMultiplier={imageSizeMultiplier}
                    />
                </Suspense>

                <OrbitControls maxPolarAngle={Math.PI / 2.1} makeDefault enableDamping />
            </Canvas>                
        </div>
    );
}