import React, { useState, useRef, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera, Line, Sky } from '@react-three/drei';
import { router } from '@inertiajs/react'; 
import { Cannon } from '../components/cannon';
import { Projectile, ProjectileRef } from '../components/Projectile';
import { Terrain } from '../components/Terrain';
import { Obstacle } from '../components/Obstacle';
import { Target } from '../components/Target'; // ✅ AÑADIDO

interface Props {
    historial: any[];
}

export default function Simulator({ historial }: Props) {
    const [angle, setAngle] = useState(45);
    const [velocity, setVelocity] = useState(100);
    const [score, setScore] = useState(0); 
    const projectileRef = useRef<ProjectileRef>(null);

    // 🆕 IMAGEN DE USUARIO (puedes cambiarla luego dinámicamente)
    const [userImage, setUserImage] = useState("/assets/textures/cannon/color.jpg");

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

    // 🆕 FUNCIÓN PARA SUMAR PUNTOS
    const handleTargetHit = (points: number) => {
        setScore((prev) => prev + points);
    };

    return (
        <div className="relative w-full h-screen bg-[#050505] overflow-hidden text-white font-sans">
            
            <style dangerouslySetInnerHTML={{ __html: `
                .custom-scrollbar::-webkit-scrollbar { width: 5px; }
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

            {/* CONTROLES (NO TOCADOS) */}
            <div className="absolute top-10 right-10 z-10 w-80 space-y-4 h-[calc(100vh-80px)] flex flex-col">
                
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
            </div>

            {/* ESCENA */}
            <Canvas shadows>
                <PerspectiveCamera makeDefault position={[200, 120, 200]} fov={45} />
                <color attach="background" args={["#87ceeb"]} />

                <Sky distance={450000} sunPosition={[100, 20, 100]} />
                <ambientLight intensity={0.8} />
                <directionalLight position={[100, 100, 100]} castShadow intensity={1.5} />
                <pointLight position={[-100, 50, -100]} intensity={0.5} />

                {/* 🔥 CAÑÓN */}
                <Cannon angle={angle} />

                {/* 🔥 PROYECTIL */}
                <Projectile 
                    ref={projectileRef} 
                    onHit={() => setScore(s => s + 50)} 
                />

                {/* 🌍 TERRENO */}
                <Terrain />

                {/* 🎯 TARGETS */}
                <Target type="cube" position={[-20, 5, -50]} scoreValue={50} />
                <Target type="sphere" position={[0, 5, -60]} scoreValue={75} />
                <Target type="cylinder" position={[20, 5, -50]} scoreValue={100} />
                <Target type="rect" position={[10, 6, -70]} scoreValue={150} />

                {/* 🖼️ TARGET CON IMAGEN */}
                <Target 
                    type="image" 
                    position={[-10, 6, -70]} 
                    scoreValue={200}
                    imageUrl={userImage}
                />

                <OrbitControls maxPolarAngle={Math.PI / 2.1} makeDefault enableDamping />
            </Canvas>                

        </div>
    );
}