import React, { useState, useRef, useMemo, Suspense } from 'react'; // <--- Suspense aquí está perfecto
import { Canvas } from '@react-three/fiber';
import { 
    OrbitControls, 
    Stars, 
    PerspectiveCamera, 
    Line, 
    Sky, 
    Environment // <--- AÑADE ESTO AQUÍ para el brillo del metal
} from '@react-three/drei';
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
            <div className="space-y-6">
        {/* SELECCIÓN DE OBJETIVO (Añade esto aquí) */}
        <div>
            <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-3 block">Objetivo</span>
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

            {/* ESCENA 3D: MODO MAÑANA DESPEJADA */}
            <Canvas shadows>
                <PerspectiveCamera makeDefault position={[200, 120, 200]} fov={45} />
                
                {/* Fondo azul cielo claro */}
                <color attach="background" args={["#87ceeb"]} />

                {/* EL CIELO: Configurado para una mañana brillante */}
                <Sky 
                    distance={450000} 
                    sunPosition={[100, 20, 100]} 
                    turbidity={0.1}               
                    rayleigh={1}                 
                    mieCoefficient={0.005} 
                    mieDirectionalG={0.8} 
                />

                {/* Estrellas tenues */}
                <Stars radius={200} depth={50} count={500} factor={2} saturation={0} fade speed={0.1} />
                
                {/* 1. LUZ AMBIENTAL */}
                <ambientLight intensity={0.7} />
                
                {/* 2. LUZ SOLAR: Blanca y potente para sombras definidas */}
                <directionalLight 
                    position={[100, 100, 100]} 
                    castShadow 
                    intensity={1.5} 
                    shadow-mapSize={[2048, 2048]} 
                    color="#ffffff" 
                />

                {/* 3. LUZ DE RELLENO */}
                <pointLight position={[-100, 50, -100]} intensity={0.5} />

                {/* 4. ENTORNO: Crucial para que el metal oxidado tenga reflejos y no se vea negro */}
                <import { Environment } from '@react-three/drei'; /> // Asegúrate de importar esto arriba
                <Environment preset="forest" /> 

                {/* COMPONENTES PRINCIPALES envueltos en Suspense para evitar la pantalla negra */}
                <Suspense fallback={null}> 
                    <Cannon angle={angle} />
                    <Projectile ref={projectileRef} onHit={() => setScore(s => s + 50)} />
                    <Terrain />
                    
                    {/* EL OBJETIVO: Aparecerá a 150 metros del cañón */}
                    <Target 
                        type="cube" // Puedes cambiar esto a 'image', 'sphere', etc.
                        position={[150, 5, 0]} 
                        scoreValue={100}
                        imageUrl="/assets/textures/targets/mifoto.jpg"
                    />
                </Suspense>

                <OrbitControls maxPolarAngle={Math.PI / 2.1} makeDefault enableDamping />
            </Canvas>
        </div>
    );
}