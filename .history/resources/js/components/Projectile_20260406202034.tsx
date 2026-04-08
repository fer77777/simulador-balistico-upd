// resources/js/components/Projectile.tsx
// @ts-nocheck
import React, { useState, forwardRef, useImperativeHandle, useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface ProjectileRef {
    launch: (velocity: number, angle: number) => void;
}

interface ProjectileProps {
    onHit?: () => void;
    // NUEVO: Necesitamos saber dónde está el objetivo para chocar
    targetPosition: [number, number, number]; 
}

export const Projectile = forwardRef<ProjectileRef, ProjectileProps>((props, ref) => {
    const { onHit, targetPosition } = props;
    const meshRef = useRef<THREE.Mesh>(null);
    const [isAnimating, setIsAnimating] = useState(false);
    
    // PRECARGA DE SONIDOS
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

        // --- CORRECCIÓN: DETECCIÓN DE COLISIÓN POR DISTANCIA REAL ---
        // Medimos qué tan cerca está la bala del objetivo
        const dx = p.px - targetPosition[0];
        const dy = p.py - targetPosition[1];
        const dz = p.pz - targetPosition[2];
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

        // Si la distancia es menor a 8 unidades (radio de impacto) y no está bajo tierra
        if (distance < 8 && p.py > 0) {
            setIsAnimating(false);
            p.py = -100; // Escondemos la bala al chocar
            
            soundHit.currentTime = 0;
            soundHit.play().catch(() => {}); 
            
            if (onHit) onHit(); // Avisamos que hubo impacto para sumar puntos
        }

        // Impacto en el suelo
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
            {/* Bola de cañón clásica de 1.5 de radio */}
            <sphereGeometry args={[1.5, 32, 32]} />
            
            {/* Material de Hierro Fundido */}
            <meshStandardMaterial 
                color="#111111" 
                metalness={1} 
                roughness={0.2} // Un poco más liso para que refleje la luz
                emissive="#000000" 
            />
        </mesh>
    );
});