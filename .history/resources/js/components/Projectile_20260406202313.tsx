// @ts-nocheck
import React, { useState, forwardRef, useImperativeHandle, useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface ProjectileRef {
    launch: (velocity: number, angle: number) => void;
}

interface ProjectileProps {
    onHit?: () => void;
}

export const Projectile = forwardRef<ProjectileRef, ProjectileProps>((props, ref) => {
    const { onHit } = props;
    const meshRef = useRef<THREE.Mesh>(null);
    const [isAnimating, setIsAnimating] = useState(false);
    
    // 1. PRECARGA DE SONIDOS (Para que no haya lag al disparar)
    const soundLaunch = useMemo(() => new Audio('/assets/sounds/cannon_blast.mp3'), []);
    const soundHit = useMemo(() => new Audio('/assets/sounds/crash.mp3'), []);

    const physics = useRef({ vx: 0, vy: 0, px: 0, py: -100, pz: 0 });

    useImperativeHandle(ref, () => ({
        launch: (velocity, angle) => {
            // Sonido de disparo inmediato
            soundLaunch.currentTime = 0;
            soundLaunch.play().catch(() => {});

            const rad = angle * (Math.PI / 180);
            physics.current = {
                vx: velocity * Math.cos(rad),
                vy: velocity * Math.sin(rad),
                px: 0,
                py: 6, // Ajustado a la altura de la boca del nuevo cañón
                pz: 0
            };
            setIsAnimating(true);
        }
    }));

    useFrame((_, delta) => {
        if (!isAnimating) return;

        const p = physics.current;
        p.vy -= 9.8 * delta * 1.5; // Gravedad un poco más pesada para realismo
        p.px += p.vx * delta;
        p.py += p.vy * delta;

        // --- DETECCIÓN DE COLISIÓN (Obstáculo en X: -100) ---
        if (p.px <= -95 && p.px >= -105 && p.py > 0 && p.py < 30) {
            setIsAnimating(false);
            p.py = -100;
            
            soundHit.currentTime = 0;
            soundHit.play().catch(() => {}); 
            onHit?.(); 
        }

        // Impacto en suelo
        if (p.py <= 0) {
            setIsAnimating(false);
            p.py = -100;
        }

        if (meshRef.current) {
            meshRef.current.position.set(p.px, p.py, p.pz);
        }
    });

    return (
        <mesh ref={meshRef} castShadow>
            {/* Bola de cañón clásica de 1.5 de radio (proporcional al cañón) */}
            <sphereGeometry args={[1.5, 32, 32]} />
            
            {/* Material de Hierro Fundido (Cast Iron) */}
            <meshStandardMaterial 
                color="#111111" 
                metalness={1} 
                roughness={0.3} 
                emissive="#000000" // Quitamos el brillo naranja para que parezca una bala real
            />
        </mesh>
    );
});