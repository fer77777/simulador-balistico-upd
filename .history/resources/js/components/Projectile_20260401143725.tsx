import React, { useState, forwardRef, useImperativeHandle, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface ProjectileRef {
    launch: (velocity: number, angle: number) => void;
}

// DEFINIMOS LAS PROPS PARA QUE TYPESCRIPT NO DE ERROR
interface ProjectileProps {
    onHit?: () => void;
}

export const Projectile = forwardRef<ProjectileRef, ProjectileProps>((props, ref) => {
    const { onHit } = props;
    const meshRef = useRef<THREE.Mesh>(null);
    const [isAnimating, setIsAnimating] = useState(false);
    
    // Estado interno de física
    const physics = useRef({ vx: 0, vy: 0, px: 0, py: -100, pz: 0 });

    useImperativeHandle(ref, () => ({
        launch: (velocity, angle) => {
            const rad = angle * (Math.PI / 180);
            physics.current = {
                vx: velocity * Math.cos(rad),
                vy: velocity * Math.sin(rad),
                px: 0,
                py: 5,
                pz: 0
            };
            setIsAnimating(true);
        }
    }));

    useFrame((_, delta) => {
        if (!isAnimating) return;

        const p = physics.current;
        p.vy -= 9.8 * delta; // Gravedad
        p.px += p.vx * delta;
        p.py += p.vy * delta;

        // --- DETECCIÓN DE COLISIÓN CON EL OBSTÁCULO ---
        // El obstáculo está en X: -100 (según tu código de Obstacle.tsx)
        if (p.px <= -95 && p.px >= -105 && p.py > 0 && p.py < 30) {
            setIsAnimating(false);
            p.py = -100; // Desaparece
            
            // DISPARAMOS EL SONIDO Y LOS PUNTOS
            new Audio('/sounds/crash.mp3').play().catch(() => {}); 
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
        <mesh ref={meshRef}>
            <sphereGeometry args={[2, 16, 16]} />
            <meshStandardMaterial color="#ff4400" emissive="#ff4400" emissiveIntensity={2} />
        </mesh>
    );
});