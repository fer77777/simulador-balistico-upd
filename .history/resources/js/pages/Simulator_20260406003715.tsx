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
            
            {/* ESTILOS SCROLLBAR (No toques esto) */}
            <style dangerouslySetInnerHTML={{ __html: `
                /* ... tus estilos de custom-scrollbar ... */
            `}} />

            {/* PANEL DE PUNTOS (No toques esto, está perfecto) */}
            <div className="absolute top-10 left-10 z-10">
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl">
                    <span className="text-orange-500 font-black text-xs tracking-widest uppercase">UPDS - Artillería</span>
                    <h1 className="text-4xl font-black mt-1 tracking-tighter text-white">PUNTOS: {score}</h1>
                </div>
            </div>

            {/* COLUMNA DERECHA: CONTROLES + TABLA (Aquí vamos a AÑADIR cosas) */}
            <div className="absolute top-10 right-10 z-10 w-80 space-y-4 h-[calc(100vh-80px)] flex flex-col">
                
                {/* PANEL DE CONTROL (Insertamos la selección de objetivos y tamaño aquí) */}
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/5 p-8 rounded-3xl space-y-8 shadow-2xl flex-shrink-0">
                    <h3 className="text-white font-bold mb-6 flex items-center justify-center gap-2 border-b border-white/10 pb-4 uppercase tracking-widest text-sm">
                        <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                        Control de Fuego
                    </h3>
                    
                    <div className="space-y-6">
                        {/* --- AÑADE ESTA SECCIÓN DE SELECCIÓN DE OBJETIVO AQUÍ --- */}
                        <div>
                            <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-3 block">Tipo de Objetivo</span>
                            <div className="grid grid-cols-5 gap-2">
                                {[
                                    { id: 'cube', label: 'CUB' },
                                    { id: 'sphere', label: 'SPH' },
                                    { id: 'cylinder', label: 'CYL' },
                                    { id: 'rect', label: 'REC' },
                                    { id: 'image', label: 'IMA' }
                                ].map((t) => (
                                    <button
                                        key={t.id}
                                        onClick={() => setTargetType(t.id as any)}
                                        className={`py-2 text-[9px] font-bold rounded-lg transition-all border ${
                                            targetType === t.id 
                                            ? 'bg-orange-600 border-orange-400 text-white shadow-lg shadow-orange-900/40' 
                                            : 'bg-zinc-800/50 border-white/5 text-zinc-400 hover:bg-zinc-700'
                                        }`}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* --- AÑADE ESTA SECCIÓN DE SUBIR IMAGEN AQUÍ (Input oculto y botón) --- */}
                        <div className="space-y-3">
                            {/* Input de tipo file, oculto para que no arruine la UI */}
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                onChange={handleImageUpload} 
                                accept="image/png, image/jpeg, image/jpg" 
                                className="hidden" 
                            />
                            
                            <button 
                                onClick={() => fileInputRef.current?.click()} // Simula clic en el input oculto
                                className={`w-full py-2.5 text-xs font-bold rounded-xl transition-all border ${
                                    targetType === 'image' && userImage
                                    ? 'bg-orange-700/50 border-orange-500 text-orange-200'
                                    : 'bg-zinc-800 border-white/5 text-zinc-300 hover:bg-zinc-700'
                                }`}
                            >
                                {userImage ? "✓ Imagen Personal Subida" : "↑ Subir Imagen Personal"}
                            </button>
                            {userImage && (
                                <p className="text-[9px] text-zinc-500 text-center">La imagen se ajustará automáticamente.</p>
                            )}
                        </div>

                        {/* --- AÑADE ESTA SECCIÓN DE AJUSTE DE TAMAÑO AQUÍ --- */}
                        <div>
                            <div className="flex justify-between text-xs text-zinc-400 mb-2 font-mono uppercase">
                                <span>Ajuste de Tamaño (x{targetType === 'image' ? imageSizeMultiplier.toFixed(1) : targetSizeMultiplier.toFixed(1)})</span>
                                <span className="text-orange-400 font-bold">Base</span>
                            </div>
                            <input 
                                type="range" 
                                min="0.5" 
                                max="3.0" 
                                step="0.1" 
                                // Controlamos el multiplicador correspondiente según el tipo seleccionado
                                value={targetType === 'image' ? imageSizeMultiplier : targetSizeMultiplier} 
                                onChange={(e) => {
                                    if (targetType === 'image') {
                                        setImageSizeMultiplier(parseFloat(e.target.value));
                                    } else {
                                        setTargetSizeMultiplier(parseFloat(e.target.value));
                                    }
                                }} 
                                className="w-full accent-orange-500 cursor-pointer" 
                            />
                            <div className="flex justify-between text-[8px] text-zinc-600 font-mono">
                                <span>Pequeño (0.5x)</span>
                                <span>Grande (3.0x)</span>
                            </div>
                        </div>
                        {/* -------------------------------------------------------------------------- */}

                        {/* INCLINACIÓN (No toques esto) */}
                        <div>
                            <div className="flex justify-between text-xs text-zinc-400 mb-2 font-mono uppercase">
                                <span>Inclinación</span>
                                <span className="text-orange-400 font-bold">{angle}°</span>
                            </div>
                            <input type="range" min="10" max="85" value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-orange-500 cursor-pointer" />
                        </div>

                        {/* VELOCIDAD (No toques esto) */}
                        <div>
                            <div className="flex justify-between text-xs text-zinc-400 mb-2 font-mono uppercase">
                                <span>Velocidad</span>
                                <span className="text-orange-400 font-bold">{velocity} m/s</span>
                            </div>
                            <input type="range" min="20" max="250" value={velocity} onChange={(e) => setVelocity(Number(e.target.value))} className="w-full accent-orange-500 cursor-pointer" />
                        </div>

                        {/* BOTÓN FUEGO (No toques esto) */}
                        <button onClick={handleFire} className="w-full py-5 bg-orange-600 hover:bg-orange-500 text-white font-black rounded-2xl transition-all active:scale-95 shadow-xl shadow-orange-900/30 uppercase tracking-widest">
                            ¡FUEGO!
                        </button>
                    </div>
                </div>

                {/* TABLA DE HISTORIAL (No toques esto) */}
                <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/5 p-5 rounded-3xl shadow-2xl flex-grow overflow-hidden flex flex-col min-h-0">
                    <h3 className="text-orange-500 font-bold mb-4 text-xs tracking-widest uppercase flex items-center gap-2">
                        <div className="w-1 h-4 bg-orange-500 rounded-full"></div>
                        Registro de Telemetría
                    </h3>
                    
                    <div className="overflow-y-auto pr-3 custom-scrollbar flex-grow">
                        <table className="w-full text-[10px] text-left border-separate border-spacing-y-2">
                            {/* ... thead ... */}
                            {/* ... tbody mapped by historial ... */}
                        </table>
                    </div>
                </div>
            </div>

            {/* ESCENA 3D (No toques tu estructura original, solo AÑADE cosas) */}
            <Canvas shadows>
                <PerspectiveCamera makeDefault position={[200, 120, 200]} fov={45} />
                
                {/* Fondo azul cielo claro */}
                <color attach="background" args={["#87ceeb"]} />

                {/* EL CIELO */}
                <Sky distance={450000} sunPosition={[100, 20, 100]} turbidity={0.1} rayleigh={1} mieCoefficient={0.005} mieDirectionalG={0.8} sunPosition={[100, 20, 100]} />

                {/* Estrellas */}
                <Stars radius={200} depth={50} count={500} factor={2} saturation={0} fade speed={0.1} />
                
                {/* LUZ AMBIENTAL */}
                <ambientLight intensity={0.8} />
                
                {/* LUZ SOLAR */}
                <directionalLight position={[100, 100, 100]} castShadow intensity={1.5} shadow-mapSize={[2048, 2048]} color="#ffffff" />

                {/* POINT LIGHT */}
                <pointLight position={[-100, 50, -100]} intensity={0.5} />

                {/* --- AÑADE ESTO: LUZ DE ENTORNO PARA BRILLO METÁLICO --- */}
                {/* Esto hará que el cañón y el metal oxidado no se vean negros. */}
                <Environment preset="forest" /> 

                {/* COMPONENTES PRINCIPALES (No toques tus componentes originales) */}
                <Cannon angle={angle} />
                <Projectile ref={projectileRef} onHit={() => setScore(s => s + 50)} />
                <Terrain />
                
                {/* --- AÑADE TU OBJETIVO MODIFICADO DENTRO DEL SUSPENSE --- */}
                {/* El Suspense es vital porque useTexture es asíncrono. */}
                <Suspense fallback={null}> 
                    <Target 
                        type={targetType} 
                        position={[150, 5, 0]} 
                        scoreValue={type === 'image' ? 500 : 100} // Más puntos por imagen

                        // Usamos la imagen subida por el usuario si existe, 
                        // sino la de respaldo (fallback) que definimos en Target.tsx
                        imageUrl={targetType === 'image' && userImage ? userImage : undefined}
                        
                        // --- PASAMOS LAS NUEVAS PROPS DE ESCALA ---
                        sizeMultiplier={targetSizeMultiplier}
                        imageSizeMultiplier={imageSizeMultiplier}
                    />
                </Suspense>

                <OrbitControls maxPolarAngle={Math.PI / 2.1} makeDefault enableDamping />
            </Canvas>                

        </div>
    );
}