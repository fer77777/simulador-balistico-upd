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
    const [targetType, setTargetType] = useState<'cube' | 'sphere' | 'cylinder' | 'rect' | 'image'>('cube');
    const [angle, setAngle] = useState(45);
    const [velocity, setVelocity] = useState(100);
    const [score, setScore] = useState(0); 
    const projectileRef = useRef<ProjectileRef>(null);

    const [userImage, setUserImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [targetSizeMultiplier, setTargetSizeMultiplier] = useState(1.0);
    const [imageSizeMultiplier, setImageSizeMultiplier] = useState(1.0);

    // --- CAMBIO: ROTACIÓN EN LUGAR DE POSICIÓN ---
    const [cannonRotationY, setCannonRotationY] = useState<number>(0); 
    const cannonPos: [number, number, number] = [0, 0, 0]; // Base fija
    const [targetPos, setTargetPos] = useState<[number, number, number]>([150, 5, 0]);

    const randomizeTarget = () => {
        // 1. Elegimos una distancia aleatoria (entre 60 y 200 metros del cañón)
        const distance = Math.random() * 140 + 60;
        
        // 2. Elegimos un ángulo horizontal aleatorio (0 a 360 grados en radianes)
        const randomAngle = Math.random() * Math.PI * 2;
        
        // 3. Convertimos coordenadas polares (distancia/ángulo) a cartesianas (X/Z)
        const x = Math.cos(randomAngle) * distance;
        const z = Math.sin(randomAngle) * distance;
        
        // 4. Mantenemos la altura fija en 5
        setTargetPos([x, 5, z]);
    };
    useEffect(() => {
    randomizeTarget();
    }, []);
    useEffect(() => {
        randomizeTarget();
    }, [targetType]);
    // --- LÓGICA DE CONTROL: ROTAR DERECHA/IZQUIERDA ---
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const step = (2 * Math.PI) / 180; // Girar 2 grados por pulsación

            if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.preventDefault();
            }

            switch (e.key) {
                case 'ArrowLeft': 
                    setCannonRotationY(prev => prev + step);
                    break;
                case 'ArrowRight': 
                    setCannonRotationY(prev => prev - step);
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // --- TRAYECTORIA LÁSER CON ROTACIÓN 3D ---
    const laserPoints = useMemo(() => {
        const points: [number, number, number][] = [];
        const radH = cannonRotationY; // Rotación horizontal
        const radV = angle * Math.PI / 180; // Inclinación vertical
        
        const cannonLength = 12; 
        
        // Origen de la bala considerando la rotación del cañón
        const originX = Math.cos(radV) * Math.cos(radH) * cannonLength;
        const originZ = Math.cos(radV) * -Math.sin(radH) * cannonLength;
        const originY = 5 + (Math.sin(radV) * cannonLength); 

        // Componentes de velocidad en 3D
        const vx = velocity * Math.cos(radV) * Math.cos(radH);
        const vz = velocity * Math.cos(radV) * -Math.sin(radH);
        const vy = velocity * Math.sin(radV);
        const gravity = 14.7;

        for (let t = 0; t < 15; t += 0.05) { 
            const px = originX + (vx * t);
            const pz = originZ + (vz * t);
            const py = originY + (vy * t) - (0.5 * gravity * t * t);
            
            if (py < 0) {
                points.push([px, 0, pz]); 
                break; 
            }
            points.push([px, py, pz]);
        }
        return points;
    }, [angle, velocity, cannonRotationY]);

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
        // Pasamos la rotación horizontal también al proyectil
        projectileRef.current?.launch(velocity, angle, cannonPos, cannonRotationY);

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
    
    // ... resto del render (asegúrate de pasar cannonRotationY al componente <Cannon />)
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

                {/* LEYENDA DE CONTROLES */}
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
                                <span>Tamaño {targetType === 'image' ? '(Img)' : '(Obj)'}</span>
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

                        <button onClick={handleFire} className="w-full py-4 bg-orange-600 hover:bg-orange-500 text-white font-black rounded-2xl transition-all active:scale-95 shadow-xl uppercase tracking-widest">
                            ¡FUEGO!
                        </button>
                    </div>
                </div>

                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/5 p-5 rounded-3xl shadow-2xl flex-grow overflow-hidden flex flex-col min-h-0">
                    <h3 className="text-orange-500 font-bold mb-4 text-xs tracking-widest uppercase flex items-center gap-2">
                        <div className="w-1 h-4 bg-orange-500 rounded-full"></div>
                        Telemetría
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
                                    <tr key={tiro.id} className="bg-white/5 rounded-lg group hover:bg-orange-500/10 transition-colors">
                                        <td className="py-3 px-1 rounded-l-lg font-mono">{tiro.inclination}°</td>
                                        <td className="py-3 px-1 font-mono">{tiro.velocity}</td>
                                        <td className="py-3 px-1 text-orange-400 font-bold font-mono">{tiro.distance}m</td>
                                        <td className="py-3 px-2 text-right rounded-r-lg font-mono text-[8px]">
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
                <color attach="background" args={["#87ceeb"]} />
                <Sky sunPosition={[100, 20, 100]} />
                <Stars radius={200} depth={50} count={500} factor={2} saturation={0} fade speed={0.1} />
                <ambientLight intensity={0.8} />
                <directionalLight position={[100, 100, 100]} castShadow intensity={1.5} />
                <Environment preset="forest" /> 

                {/* LÍNEA LÁSER VERDE (Usa cannonRotationY automáticamente por el useMemo) */}
                {laserPoints.length > 0 && (
                    <Line 
                        points={laserPoints} 
                        color="#00ff00" 
                        lineWidth={2} 
                        dashed 
                        dashSize={1} 
                        gapSize={0.5} 
                        opacity={0.7} 
                        transparent 
                    />
                )}

                <Suspense fallback={null}>
                    {/* --- AQUÍ EL CAMBIO CLAVE --- */}
                    {/* Pasamos rotationY para que el modelo visual rote */}
                    <Cannon 
                        angle={angle} 
                        position={cannonPos} 
                        rotationY={cannonRotationY} 
                    />
                    
                    {/* Pasamos rotationY al proyectil para que la bala salga hacia donde apuntas */}
                    <Projectile 
                        ref={projectileRef} 
                        startPosition={cannonPos}
                        rotationY={cannonRotationY} 
                        targetPosition={targetPos} 
                        onHit={() => {
                            setScore(s => s + 100);
                            randomizeTarget();
                        }} 
                    />
                    
                    <Terrain />

                    <Target 
                        key={`${targetPos.toString()}-${userImage || 'default'}`}
                        type={targetType} 
                        position={targetPos} 
                        scoreValue={100} 
                        imageUrl={userImage}
                        sizeMultiplier={targetSizeMultiplier}
                        imageSizeMultiplier={imageSizeMultiplier}
                    />
                </Suspense>
                
                <OrbitControls 
                    listenToKeyEvents={false}
                    maxPolarAngle={Math.PI / 2.1} 
                    makeDefault 
                    enableDamping 
                    target={[0, 0, 0]}
                />
            </Canvas>


        </div>

    );
}