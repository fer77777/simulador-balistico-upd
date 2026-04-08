// @ts-nocheck
import React, { useState, forwardRef, useImperativeHandle, useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface ProjectileRef {
    launch: (velocity: number, angle: number) => void;
}

interface ProjectileProps {
    onHit?: () => void;
    targetPosition: [number, number, number]; // <--- Nueva Prop para saber dónde está el objetivo
}

export const Projectile = forwardRef<ProjectileRef, ProjectileProps>((props, ref) => {
    const { onHit, targetPosition } = props;
    const meshRef = useRef<THREE.Mesh>(null);
    const [isAnimating, setIsAnimating] = useState(false);
    
    const soundLaunch = useRef(new Audio('/assets/sounds/cannon_blast.mp3'));
    const soundHit = useRef(new Audio('/assets/sounds/crash.mp3'));

    // px: 0, py: -100 es para que la bala esté "escondida" bajo el suelo al inicio
    const physics = useRef({ vx: 0, vy: 0, px: 0, py: -100, pz: 0 });

    useImperativeHandle(ref, () => ({
        launch: (velocity, angle) => {
            try { 
                soundLaunch.current.currentTime = 0;
                soundLaunch.current.play().catch(() => {}); 
            } catch(e) {}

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

        // --- 3. DETECCIÓN DE IMPACTO Y MUERTE ---
        // Calculamos la distancia entre la bala y el objetivo
        const dx = p.px - targetPosition[0];
        const dy = p.py - targetPosition[1];
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Si la distancia es menor a 8 (radio de colisión), hay impacto
        if (distance < 8 && p.py > 0) {
            setIsAnimating(false);
            p.py = -100; // La bola "muere" (se esconde)
            
            try { 
                soundHit.current.currentTime = 0;
                soundHit.current.play().catch(() => {}); 
            } catch(e) {}
            
            if (onHit) onHit(); // Avisa al Simulator para subir el punto
        }

        // Impacto en suelo (para que no caiga infinitamente)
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
            <meshStandardMaterial color="#111111" metalness={1} roughness={0.3} />
        </mesh>
    );
});