// @ts-nocheck
import React, { useState, forwardRef, useImperativeHandle, useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface ProjectileRef {
    // Añadimos rotationY a la firma de la función launch
    launch: (velocity: number, angle: number, startPos: [number, number, number], rotationY: number) => void;
}

interface ProjectileProps {
    onHit?: () => void;
    targetPosition?: [number, number, number];
}

export const Projectile = forwardRef<ProjectileRef, ProjectileProps>((props, ref) => {
    const { onHit, targetPosition = [150, 5, 0] } = props;
    const meshRef = useRef<THREE.Mesh>(null);
    const [isAnimating, setIsAnimating] = useState(false);
    
    const soundLaunch = useMemo(() => new Audio('/assets/sounds/cannon_blast.mp3'), []);
    const soundHit = useMemo(() => new Audio('/assets/assets/sounds/crash.mp3'), []);

    // vx: Velocidad en X, vy: Velocidad en Y (vertical), vz: Velocidad en Z
    const physics = useRef({ vx: 0, vy: 0, vz: 0, px: 0, py: -100, pz: 0 });

    useImperativeHandle(ref, () => ({
        launch: (velocity, angle, startPos, rotationY) => {
            soundLaunch.currentTime = 0;
            soundLaunch.play().catch(() => {});

            const radV = angle * (Math.PI / 180); // Inclinación vertical
            const radH = rotationY;               // Giro horizontal

            // --- CÁLCULO DE VECTOR DE VELOCIDAD 3D ---
            // Usamos la misma lógica que en tus laserPoints
            const vx = velocity * Math.cos(radV) * Math.cos(radH);
            const vz = velocity * Math.cos(radV) * -Math.sin(radH);
            const vy = velocity * Math.sin(radV);

            physics.current = {
                vx,
                vy,
                vz,
                px: startPos[0],
                py: startPos[1] + 6, // Elevamos un poco el origen para que salga del tubo
                pz: startPos[2]
            };
            setIsAnimating(true);
        }
    }));

    useFrame((_, delta) => {
        if (!isAnimating) return;

        const p = physics.current;
        
        // Gravedad y movimiento
        p.vy -= 14.7 * delta; // Ajustado a la gravedad de 14.7 que usas en el láser
        p.px += p.vx * delta;
        p.py += p.vy * delta;
        p.pz += p.vz * delta;

        // --- DETECCIÓN DE COLISIÓN ---
        const dx = p.px - targetPosition[0];
        const dy = p.py - targetPosition[1];
        const dz = p.pz - targetPosition[2];
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (distance < 6) {
            setIsAnimating(false);
            p.py = -100; 
            soundHit.currentTime = 0;
            soundHit.play().catch(() => {}); 
            if (onHit) onHit();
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
            <sphereGeometry args={[1.5, 32, 32]} />
            <meshStandardMaterial 
                color="#111111" 
                metalness={1} 
                roughness={0.3} 
            />
        </mesh>
    );
});