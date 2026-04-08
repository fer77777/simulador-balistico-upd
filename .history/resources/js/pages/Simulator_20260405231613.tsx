import React, { useState, useRef, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera, Sky } from '@react-three/drei';
import { router } from '@inertiajs/react'; 
import { Cannon } from '../components/cannon';
import { Projectile, ProjectileRef } from '../components/Projectile';
import { Terrain } from '../components/Terrain';
import { Target } from '../components/Target'; // <--- IMPORTANTE: Asegúrate de tener este componente

interface Props {
    historial: any[];
}

// Tipos de objetivos disponibles
type TargetShape = 'cube' | 'sphere' | 'cylinder' | 'rect' | 'image';

export default function Simulator({ historial }: Props) {
    const [angle, setAngle] = useState(45);
    const [velocity, setVelocity] = useState(100);
    const [score, setScore] = useState(0); 
    const [targetType, setTargetType] = useState<TargetShape>('cube'); // <--- ESTADO NUEVO
    const projectileRef = useRef<ProjectileRef>(null);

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
            
            {/* ESTILOS DE LA BARRA DE DESPLAZAMIENTO (SCROLLBAR) */}
            <style dangerouslySetInnerHTML={{ __html: `
                .custom-scrollbar::-webkit-scrollbar { width: 5px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: rgba(39, 39, 42, 0.2); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #ea580c; border-radius: 10px; box-shadow: 0 0 15px rgba(234, 88, 12, 0.4); }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #f97316; }
            `}} />

            {/* PANEL DE PUNTOS */}
            <div className="absolute top-10 left-10 z-10">
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl">
                    <span className="text-orange-500 font-black text-xs tracking-widest uppercase">UPDS - Artillería</span>
                    <h1 className="text-4xl font-black mt-1 tracking-tighter text-white">PUNTOS: {score}</h1>
                </div>
            </div>

            {/* COLUMNA DERECHA: CONTROLES + TABLA */}
            <div className="absolute top-10 right-10 z-10 w-80 space-y-4 h-[calc(100vh-80px)] flex flex-col">
                
                {/* PANEL DE CONTROL */}
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/5 p-8 rounded-3xl space-y-6 shadow-2xl flex-shrink-0">
                    <h3 className="text-white font-bold mb-2 flex items-center justify-center gap-2 border-b border-white/10 pb-4 uppercase tracking-widest text-sm">
                        <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                        Control de Fuego
                    </h3>
                    
                    <div className="space-y-5">
                        {/* SELECTOR DE OBJETIVO (NUEVO) */}
                        <div>
                            <span className="text-[10px] text-zinc-400 uppercase font-mono mb-2 block">Objetivo</span>
                            <div className="grid grid-cols-5 gap-1">
                                {(['cube', 'sphere', 'cylinder', 'rect', 'image'] as TargetShape[]).map((t) => (
                                    <button
                                        key={t}
                                        onClick={() => setTargetType(t)}
                                        className={`py-2 rounded-lg text-[9px] font-bold uppercase transition-all ${
                                            targetType === t 
                                            ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/40' 
                                            : 'bg-zinc-800 text-zinc-500 hover:bg-zinc-700'
                                        }`}
                                    >
                                        {t.substring(0, 3)}
                                    </button>
                                ))}
                            </div>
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

                {/* TABLA DE HISTORIAL */}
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
                                    <th className="pb-2 font-medium text-right px-2">Timestamp</th>
                                </tr>
                            </thead>
                            <tbody className="text-zinc-300">
                                {historial.map((tiro) => (
                                    <tr key={tiro.id} className="bg-white/5 rounded-lg group hover:bg-orange-500/10 transition-colors">
                                        <td className="py-3 px-1 rounded-l-lg font-mono">{tiro.inclination}°</td>
                                        <td className="py-3 px-1 font-mono">{tiro.velocity}</td>
                                        <td className="py-3 px-1 text-orange-400 font-bold font-mono">{tiro.distance}m</td>
                                        <td className="py-3 px-2 text-right rounded-r-lg font-mono leading-tight">
                                            <div className="text-zinc-400 text-[9px]">
                                                {new Date(tiro.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: '2-digit' })}
                                            </div>
                                            <div className="text-orange-500/80 text-[8px]">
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

            {/* ESCENA 3D */}
            <Canvas shadows>
                <PerspectiveCamera makeDefault position={[200, 120, 200]} fov={45} />
                <color attach="background" args={["#87ceeb"]} />

                <Sky 
                    distance={450000} 
                    sunPosition={[100, 20, 100]} 
                    turbidity={0.1} 
                    rayleigh={1} 
                    mieCoefficient={0.005} 
                    mieDirectionalG={0.8} 
                />

                <Stars radius={200} depth={50} count={500} factor={2} saturation={0} fade speed={0.1} />
                
                <ambientLight intensity={0.8} />
                <directionalLight 
                    position={[100, 100, 100]} 
                    castShadow 
                    intensity={1.5} 
                    shadow-mapSize={[2048, 2048]} 
                    color="#ffffff" 
                />
                <pointLight position={[-100, 50, -100]} intensity={0.5} />

                {/* COMPONENTES PRINCIPALES */}
                <Cannon angle={angle} />
                
                {/* PROYECTIL CON PUNTAJE DINÁMICO */}
                <Projectile 
                    ref={projectileRef} 
                    onHit={() => setScore(s => s + (targetType === 'image' ? 1000 : 100))} 
                />
                
                <Terrain />

                {/* OBJETIVO DINÁMICO (MODIFICACIÓN) */}
                <Target 
                    type={targetType} 
                    position={[150, 2, 0]} // Ajustado a 150m de distancia inicial
                    scoreValue={targetType === 'image' ? 1000 : 100}
                    imageUrl="/assets/textures/targets/mifoto.jpg"
                />
                
                <OrbitControls maxPolarAngle={Math.PI / 2.1} makeDefault enableDamping />
            </Canvas>                
        </div>
    );
}