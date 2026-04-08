// resources/js/Pages/Simulator.tsx
import React, { useState, useRef, useMemo, Suspense, useEffect } from 'react';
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

export default function Simulator({ historial }: Props) {
    // --- ESTADOS EXISTENTES ---
    const [targetType, setTargetType] = useState<'cube' | 'sphere' | 'cylinder' | 'rect' | 'image'>('cube');
    const [angle, setAngle] = useState(45);
    const [velocity, setVelocity] = useState(100);
    const [score, setScore] = useState(0); 
    const projectileRef = useRef<ProjectileRef>(null);

    // --- 2. NUEVOS ESTADOS DE POSICIÓN ---
    const [cannonPos, setCannonPos] = useState<[number, number, number]>([0, 0, 0]);
    const [targetPos, setTargetPos] = useState<[number, number, number]>([150, 5, 0]);

    // Función para mover el objetivo a una posición aleatoria (Norte, Sur, Este, Oeste)
    const randomizeTarget = () => {
        const x = Math.random() * 150 + 50; // Entre 50 y 200 en el eje X
        const z = (Math.random() - 0.5) * 100; // Entre -50 y 50 en el eje Z
        setTargetPos([x, 5, z]);
    };

// --- 3. LÓGICA DE CONTROL POR TECLADO CORREGIDA ---
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const step = 5; // Aumenté el paso para que sea más visible el movimiento

            // Evitar que las flechas muevan el scroll de la página
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.preventDefault();
            }

            setCannonPos(prev => {
                const [x, y, z] = prev;
                switch (e.key) {
                    case 'ArrowUp':    return [x + step, y, z]; // Adelante
                    case 'ArrowDown':  return [x - step, y, z]; // Atrás
                    case 'ArrowLeft':  return [x, y, z - step]; // Izquierda
                    case 'ArrowRight': return [x, y, z + step]; // Derecha
                    default:           return prev;
                }
            });
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);
    // --- 4. TRAYECTORIA LÁSER (Ahora usa cannonPos) ---
    const laserPoints = useMemo(() => {
        const points: [number, number, number][] = [];
        const rad = angle * Math.PI / 180;
        const cannonLength = 12; 
        
        // Sumamos la posición actual del cañón al origen del láser
        const originX = cannonPos[0] + (Math.cos(rad) * cannonLength);
        const originY = 4 + (Math.sin(rad) * cannonLength); 
        const originZ = cannonPos[2]; // Sigue el eje Z del cañón

        const vx = velocity * Math.cos(rad);
        const vy = velocity * Math.sin(rad);
        const gravity = 14.7; 

        for (let t = 0; t < 15; t += 0.05) { 
            const px = originX + (vx * t);
            const py = originY + (vy * t) - (0.5 * gravity * t * t);
            
            if (py < 0) {
                points.push([px, 0, originZ]); 
                break; 
            }
            points.push([px, py, originZ]);
        }
        return points;
    }, [angle, velocity, cannonPos]); // Re-calcula si el cañón se mueve

    const handleFire = () => {
        // 5. IMPORTANTE: El lanzamiento ahora debe considerar la posición inicial del cañón
        projectileRef.current?.launch(velocity, angle, cannonPos);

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

            {/* UI IZQUIERDA: SCORE Y FIGURAS */}
            <div className="absolute top-10 left-10 z-10 space-y-4">
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl w-64">
                    <span className="text-orange-500 font-black text-xs tracking-widest uppercase">UPDS - Artillería</span>
                    <h1 className="text-4xl font-black mt-1 tracking-tighter text-white">PUNTOS: {score}</h1>
                    {/* INDICADOR DE POSICIÓN DINÁMICO */}
                    <div className="mt-2 flex gap-3 text-[10px] font-mono text-zinc-500 border-t border-white/5 pt-2">
                        <span>X: {cannonPos[0].toFixed(0)}</span>
                        <span>Z: {cannonPos[2].toFixed(0)}</span>
                    </div>
                </div>

                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl w-64">
                    <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-4 block text-center">Tipo de Objetivo</span>
                    <div className="grid grid-cols-5 gap-2">
                        {['cube', 'sphere', 'cylinder', 'rect', 'image'].map((t) => (
                            <button
                                key={t}
                                onClick={() => setTargetType(t as any)}
                                className={`py-2 text-[9px] font-bold rounded-lg transition-all border transform active:scale-90 ${targetType === t ? 'bg-orange-600 border-orange-400 text-white shadow-[0_0_15px_rgba(234,88,12,0.4)]' : 'bg-zinc-800/50 border-white/5 text-zinc-400 hover:bg-zinc-700'}`}
                            >
                                {t.slice(0,3).toUpperCase()}
                            </button>
                        ))}
                    </div>
                </div>

                {/* NUEVO: LEYENDA DE CONTROLES */}
                <div className="bg-black/40 backdrop-blur-md border border-white/5 p-4 rounded-2xl w-64">
                    <span className="text-[9px] text-zinc-500 uppercase font-bold block mb-2">Movimiento del Cañón</span>
                    <div className="flex gap-2 items-center justify-center">
                        <kbd className="px-2 py-1 bg-zinc-800 rounded border border-white/10 text-[10px]">↑</kbd>
                        <kbd className="px-2 py-1 bg-zinc-800 rounded border border-white/10 text-[10px]">↓</kbd>
                        <kbd className="px-2 py-1 bg-zinc-800 rounded border border-white/10 text-[10px]">←</kbd>
                        <kbd className="px-2 py-1 bg-zinc-800 rounded border border-white/10 text-[10px]">→</kbd>
                    </div>
                </div>
            </div>

            {/* UI DERECHA: CONTROLES E HISTORIAL */}
            <div className="absolute top-10 right-10 z-10 w-80 space-y-4 h-[calc(100vh-80px)] flex flex-col">
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/5 p-8 rounded-3xl space-y-6 shadow-2xl flex-shrink-0">
                    <h3 className="text-white font-bold mb-2 flex items-center justify-center gap-2 border-b border-white/10 pb-4 uppercase tracking-widest text-sm">
                        Control de Fuego
                    </h3>
                    
                    <div className="space-y-4">
                        <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                        <button onClick={() => fileInputRef.current?.click()} className="w-full py-2 text-[10px] bg-zinc-800 border border-white/10 rounded-xl hover:bg-zinc-700 transition-colors uppercase font-bold">
                            {userImage ? "✓ Imagen Cargada" : "↑ Subir Imagen"}
                        </button>

                        <div>
                            <div className="flex justify-between text-[10px] text-zinc-400 mb-1 uppercase">
                                <span>Escala {targetType === 'image' ? '(Img)' : '(Obj)'}</span>
                                <span className="text-orange-400">{targetType === 'image' ? imageSizeMultiplier : targetSizeMultiplier}x</span>
                            </div>
                            <input type="range" min="0.5" max="3.0" step="0.1" value={targetType === 'image' ? imageSizeMultiplier : targetSizeMultiplier} onChange={(e) => targetType === 'image' ? setImageSizeMultiplier(parseFloat(e.target.value)) : setTargetSizeMultiplier(parseFloat(e.target.value))} className="w-full accent-orange-500 cursor-pointer" />
                        </div>

                        <div>
                            <div className="flex justify-between text-xs text-zinc-400 mb-1 font-mono uppercase">
                                <span>Inclinación: {angle}°</span>
                            </div>
                            <input type="range" min="10" max="85" value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-orange-500" />
                        </div>

                        <div>
                            <div className="flex justify-between text-xs text-zinc-400 mb-1 font-mono uppercase">
                                <span>Velocidad: {velocity} m/s</span>
                            </div>
                            <input type="range" min="20" max="250" value={velocity} onChange={(e) => setVelocity(Number(e.target.value))} className="w-full accent-orange-500" />
                        </div>

                        <button onClick={handleFire} className="w-full py-4 bg-orange-600 hover:bg-orange-500 text-white font-black rounded-2xl transition-all active:scale-95 shadow-xl shadow-orange-900/20 uppercase tracking-widest">
                            ¡FUEGO!
                        </button>
                    </div>
                </div>

                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/5 p-5 rounded-3xl shadow-2xl flex-grow overflow-hidden flex flex-col min-h-0">
                    <h3 className="text-orange-500 font-bold mb-4 text-xs tracking-widest uppercase flex items-center gap-2">
                        <div className="w-1 h-4 bg-orange-500 rounded-full animate-pulse"></div>
                        Telemetría en tiempo real
                    </h3>
                    
                    <div className="overflow-y-auto pr-3 custom-scrollbar flex-grow">
                        <table className="w-full text-[10px] text-left border-separate border-spacing-y-2">
                            <thead>
                                <tr className="text-zinc-500 uppercase tracking-tighter text-[9px]">
                                    <th className="pb-2 px-1">Ang.</th>
                                    <th className="pb-2 px-1">Vel.</th>
                                    <th className="pb-2 px-1">Dist.</th>
                                    <th className="pb-2 text-right px-2">Time</th>
                                </tr>
                            </thead>
                            <tbody className="text-zinc-300">
                                {historial.map((tiro) => (
                                    <tr key={tiro.id} className="bg-white/5 rounded-lg group hover:bg-orange-500/10 transition-all">
                                        <td className="py-3 px-1 rounded-l-lg font-mono">{tiro.inclination}°</td>
                                        <td className="py-3 px-1 font-mono">{tiro.velocity}</td>
                                        <td className="py-3 px-1 text-orange-400 font-bold font-mono">{tiro.distance}m</td>
                                        <td className="py-3 px-2 text-right rounded-r-lg font-mono text-[8px] text-zinc-500">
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
                <PerspectiveCamera makeDefault position={[200, 120, 200]} fov={45} />
                <color attach="background" args={["#050505"]} /> {/* Fondo oscuro para que resalte el láser */}
                <Sky sunPosition={[100, 20, 100]} />
                <Stars radius={200} depth={50} count={1000} factor={4} saturation={0} fade speed={1} />
                <ambientLight intensity={0.8} />
                <directionalLight position={[100, 100, 100]} castShadow intensity={1.5} />
                <Environment preset="forest" /> 

                {/* LÍNEA LÁSER: Se mueve junto con el cañón porque laserPoints ya usa cannonPos */}
                {laserPoints.length > 0 && (
                    <Line 
                        points={laserPoints} 
                        color="#00ff00" 
                        lineWidth={2} 
                        dashed 
                        dashSize={1} 
                        gapSize={0.5} 
                        opacity={0.8} 
                        transparent 
                    />
                )}

                <Suspense fallback={null}>
                    {/* 1. CAÑÓN: Ahora recibe la posición del estado cannonPos */}
                    <Cannon angle={angle} position={cannonPos} />
                    
                    {/* 2. PROYECTIL: Sale desde cannonPos y busca impactar en targetPos */}
                    <Projectile 
                        ref={projectileRef} 
                        startPosition={cannonPos} // Punto de origen dinámico
                        targetPosition={targetPos} // Punto de impacto dinámico
                        onHit={() => {
                            setScore(s => s + 100); // Sube el puntaje
                            randomizeTarget();      // El objetivo salta a otra posición aleatoria
                        }} 
                    />
                    
                    <Terrain />

                    {/* 3. TARGET: Usa la posición aleatoria y se regenera al cambiar targetPos */}
                    <Target 
                        key={targetPos.toString()} // Obliga a React a redibujar el objetivo en el nuevo lugar
                        type={targetType} 
                        position={targetPos} 
                        scoreValue={100} 
                        imageUrl={userImage}
                        sizeMultiplier={targetSizeMultiplier}
                        imageSizeMultiplier={imageSizeMultiplier}
                    />
                </Suspense>

                <OrbitControls 
                    listenToKeyEvents={false} // <--- ESTO ES VITAL para que no te robe las flechas
                    maxPolarAngle={Math.PI / 2.1} 
                    makeDefault 
                    enableDamping 
                    target={[cannonPos[0], 0, cannonPos[2]]} 
                />     
                
            </Canvas>        
            
        </div>
    );
}