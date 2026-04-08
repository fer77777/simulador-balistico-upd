import React, { useState, useRef, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera, Line, Sky } from '@react-three/drei';
import axios from 'axios'; 
import { Cannon } from '../components/cannon';
import { Projectile, ProjectileRef } from '../components/Projectile';
import { Terrain } from '../components/Terrain';
import { Obstacle } from '../components/Obstacle';

export default function Simulator() {
    const [angle, setAngle] = useState(45);
    const [velocity, setVelocity] = useState(100);
    const [score, setScore] = useState(0); 
    const projectileRef = useRef<ProjectileRef>(null);

    // Predicción de trayectoria para el láser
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

    const handleFire = async () => {
        // Lanzamiento visual
        projectileRef.current?.launch(velocity, angle);

        // Guardado en BD (Laravel API)
        try {
            await axios.post('/api/save-shot', {
                angle: angle,
                velocity: velocity
            });
            console.log("Disparo registrado en MySQL");
        } catch (error) {
            console.error("Error al guardar en BD", error);
        }
    };

    return (
        <div className="relative w-full h-screen bg-[#050505] overflow-hidden text-white">
            
            {/* PANEL DE PUNTOS */}
            <div className="absolute top-10 left-10 z-10">
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl">
                    <span className="text-orange-500 font-black text-xs tracking-widest uppercase">UPDS - Artillería</span>
                    <h1 className="text-4xl font-black mt-1">PUNTOS: {score}</h1>
                </div>
            </div>

            {/* PANEL DE CONTROL */}
            <div className="absolute top-10 right-10 z-10 w-80">
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/5 p-8 rounded-3xl space-y-8 shadow-2xl">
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

                        <button onClick={handleFire} className="w-full py-5 bg-orange-600 hover:bg-orange-500 text-white font-black rounded-2xl transition-all active:scale-95 shadow-xl shadow-orange-900/30">
                            ¡FUEGO!
                        </button>
                    </div>
                </div>
            </div>

            {/* ESCENA 3D */}
            <Canvas shadows>
                <PerspectiveCamera makeDefault position={[200, 120, 200]} fov={45} />
                <color attach="background" args={["#030305"]} />
                
                <Sky sunPosition={[100, 20, 100]} />
                <Stars radius={150} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                
                <ambientLight intensity={0.6} />
                <directionalLight position={[100, 200, 100]} castShadow intensity={2} />

                {/* LÁSER DE GUÍA */}
                <Line points={laserPoints} color="#00ff88" lineWidth={1} transparent opacity={0.3} dashed dashSize={1} />

                {/* COMPONENTES PRINCIPALES */}
                <Cannon angle={angle} />
                
                {/* Pasamos onHit para que el proyectil sume puntos al chocar */}
                <Projectile 
                    ref={projectileRef} 
                    onHit={() => setScore(s => s + 50)} 
                />
                
                <Obstacle />
                
                <Terrain />
                <gridHelper args={[2000, 40, "#222", "#111"]} position={[0, -0.1, 0]} />
                <OrbitControls maxPolarAngle={Math.PI / 2.1} makeDefault enableDamping />
            </Canvas>
        </div>
    );
}