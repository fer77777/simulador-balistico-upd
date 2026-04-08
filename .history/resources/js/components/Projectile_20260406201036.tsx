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
    targetPosition: [number, number, number]; // <--- Prop vital para la colisión
}

export const Projectile = forwardRef<ProjectileRef, ProjectileProps>((props, ref) => {
    const { onHit, targetPosition } = props;
    const meshRef = useRef<THREE.Mesh>(null);
    const [isAnimating, setIsAnimating] = useState(false);
    
    // Sonidos pre-cargados
    const soundLaunch = useMemo(() => new Audio('/assets/sounds/cannon_blast.mp3'), []);
    const soundHit = useMemo(() => new Audio('/assets/sounds/crash.mp3'), []);

    const physics = useRef({ vx: 0, vy: 0, px: 0, py: -100, pz: 0 });

    useImperativeHandle(ref, () => ({
        launch: (velocity, angle) => {
            soundLaunch.currentTime = 0;
            soundLaunch.play().catch(() => {});

            const rad = angle * (Math.PI / 180);
            physics.current = {
                vx: velocity * Math.cos(rad),
                vy: velocity * Math.sin(rad),
                px: 0,
                py: 6, 
                pz: 0
            };
            setIsAnimating(true);
        }
    }));

    useFrame((_, delta) => {
        if (!isAnimating) return;

        const p = physics.current;
        p.vy -= 9.8 * delta * 1.5; 
        p.px += p.vx * delta;
        p.py += p.vy * delta;

        // --- DETECCIÓN DE COLISIÓN DINÁMICA ---
        // Calculamos la distancia real entre la bala y el objetivo actual
        const dx = p.px - targetPosition[0];
        const dy = p.py - targetPosition[1];
        const dz = p.pz - targetPosition[2];
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

        // Si la distancia es menor a un radio de 8 unidades (ajustable)
        if (distance < 8 && p.py > 0) {
            setIsAnimating(false);
            p.py = -100; // Escondemos la bala
            
            soundHit.currentTime = 0;
            soundHit.play().catch(() => {}); 
            
            if (onHit) onHit(); // Avisamos al Simulator para sumar puntos
        }

        // Si toca el suelo, se desactiva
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
            <sphereGeometry args={[1.5, 32, 32]} />
            <meshStandardMaterial 
                color="#111111" 
                metalness={1} 
                roughness={0.2} 
            />
        </mesh>
    );
});