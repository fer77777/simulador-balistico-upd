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
    targetPosition: [number, number, number];
}

export const Projectile = forwardRef<ProjectileRef, ProjectileProps>((props, ref) => {
    const { onHit, targetPosition } = props;
    const meshRef = useRef<THREE.Mesh>(null);
    const [isAnimating, setIsAnimating] = useState(false);
    
    // Referencias para audios (evita recargas innecesarias)
    const soundLaunch = useRef(new Audio('/assets/sounds/cannon_blast.mp3'));
    const soundHit = useRef(new Audio('/assets/sounds/crash.mp3'));

    // Física interna: px: 0, py: -100 (Bala oculta inicialmente)
    const physics = useRef({ vx: 0, vy: 0, px: 0, py: -100, pz: 0 });

    useImperativeHandle(ref, () => ({
        launch: (velocity, angle) => {
            // Reproducción de sonido de disparo
            soundLaunch.current.currentTime = 0;
            soundLaunch.current.play().catch(() => {}); 

            const rad = angle * (Math.PI / 180);
            
            // Reiniciamos posición y calculamos vectores de velocidad
            physics.current = {
                vx: velocity * Math.cos(rad),
                vy: velocity * Math.sin(rad),
                px: 0,
                py: 6, // Altura de salida del cañón
                pz: 0
            };
            setIsAnimating(true);
        }
    }));

    useFrame((_, delta) => {
        if (!isAnimating) return;

        const p = physics.current;
        
        // Aplicamos gravedad (ajustada para el escalado de la escena)
        p.vy -= 9.8 * delta * 1.5; 
        p.px += p.vx * delta;
        p.py += p.vy * delta;

        // 1. DETECCIÓN DE IMPACTO (Cálculo de distancia 3D)
        const dx = p.px - targetPosition[0];
        const dy = p.py - targetPosition[1];
        const dz = p.pz - targetPosition[2];
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

        // Radio de colisión: 8 unidades (ajustable según tamaño de objetivos)
        if (distance < 8 && p.py > 0.5) {
            setIsAnimating(false);
            p.py = -100; // Desaparecer proyectil
            
            soundHit.current.currentTime = 0;
            soundHit.current.play().catch(() => {}); 
            
            if (onHit) onHit(); 
        }

        // 2. DETECCIÓN DE SUELO
        if (p.py <= 0) {
            setIsAnimating(false);
            p.py = -100; // Ocultar si cae al suelo
        }

        // 3. ACTUALIZACIÓN VISUAL
        if (meshRef.current) {
            meshRef.current.position.set(p.px, p.py, p.pz);
        }
    });

    return (
        <mesh ref={meshRef} castShadow>
            {/* Esfera metálica clásica de bala de cañón */}
            <sphereGeometry args={[1.5, 32, 32]} />
            <meshStandardMaterial 
                color="#1a1a1a" 
                metalness={1} 
                roughness={0.2} 
                emissive="#000000"
            />
        </mesh>
    );
});