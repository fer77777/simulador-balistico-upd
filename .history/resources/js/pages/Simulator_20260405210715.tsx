import React, { useState, useRef, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera, Line, Sky } from '@react-three/drei';
import { router } from '@inertiajs/react'; 
import { Cannon } from '../components/cannon';
import { Projectile, ProjectileRef } from '../components/Projectile';
import { Terrain } from '../components/Terrain';
import { Obstacle } from '../components/Obstacle';

interface Props {
    historial: any[];
}

export default function Simulator({ historial }: Props) {
    const [angle, setAngle] = useState(45);
    const [velocity, setVelocity] = useState(100);
    const [score, setScore] = useState(0); 
    const projectileRef = useRef<ProjectileRef>(null);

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
                .custom-scrollbar::-webkit-scrollbar {
                    width: 5px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: rgba(39, 39, 42, 0.2);
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #ea580c;
                    border-radius: 10px;
                    box-shadow: 0 0 15px rgba(234, 88, 12, 0.4);
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #f97316;
                }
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
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/5 p-8 rounded-3xl space-y-8 shadow-2xl flex-shrink-0">
                    <h3 className="text-white font-bold mb-6 flex items-center justify-center gap-2 border-b border-white/10 pb-4 uppercase tracking-widest text-sm">
                        <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                        Control de Fuego
                    </h3>
                    
                    <div className="space-y-6">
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
                {/* ESCENA 3D */}
                <Canvas shadows>
                    <PerspectiveCamera makeDefault position={[200, 120, 200]} fov={45} />
                    
                    {/* Fondo oscuro para que resalte el horizonte */}
                    <color attach="background" args={["#050508"]} />

                    {/* EL CIELO: Ajustamos sunPosition para que parezca atardecer (valor Y bajo o negativo) */}
                    <Sky 
                        sunPosition={[100, -5, 100]} // El -5 pone el sol en el horizonte creando el naranja
                        turbidity={10} 
                        rayleigh={3} 
                        mieCoefficient={0.005} 
                        mieDirectionalG={0.7} 
                    />

                    <Stars radius={150} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                    
                    {/* LUCES: Una luz ambiental suave y una direccional naranja para el efecto de sol */}
                    <ambientLight intensity={0.3} />
                    <directionalLight 
                        position={[100, 20, 100]} 
                        castShadow 
                        intensity={2.5} 
                        color="#ff7700" // Luz naranja de atardecer
                    />

                    <Line points={laserPoints} color="#00ff88" lineWidth={1} transparent opacity={0.3} dashed dashSize={1} />
                    
                    <Cannon angle={angle} />
                    <Projectile ref={projectileRef} onHit={() => setScore(s => s + 50)} />
                    <Obstacle />
                    <Terrain />

                    {/* YA NO HAY GRIDHELPER AQUÍ */}
                    
                    <OrbitControls maxPolarAngle={Math.PI / 2.1} makeDefault enableDamping />
                </Canvas>
        </div>
    );
}