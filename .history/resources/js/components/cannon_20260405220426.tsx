// @ts-nocheck
import React from 'react';
import * as THREE from 'three';

interface CannonProps {
    angle: number;
}

export const Cannon = ({ angle }: CannonProps) => {
    // Convertimos el ángulo para la rotación de Three.js
    const angleInRadians = (angle * Math.PI) / 180;

    return (
        <group position={[0, 0, 0]}>
            {/* 1. PLATAFORMA DE MADERA (La base del suelo) */}
            <mesh position={[0, -0.2, 0]} receiveShadow castShadow>
                <boxGeometry args={[8, 0.4, 6]} />
                <meshStandardMaterial color="#4a3b32" roughness={0.9} />
            </mesh>

            {/* 2. SOPORTE Y RUEDAS (Base del cañón) */}
            <group position={[0, 0.5, 0]}>
                {/* Cuerpo de madera del carro */}
                <mesh castShadow receiveShadow>
                    <boxGeometry args={[4, 1.2, 2.5]} />
                    <meshStandardMaterial color="#5d4037" />
                </mesh>
                
                {/* Ruedas representativas */}
                {[ -1.5, 1.5 ].map((x, i) => (
                    <mesh key={i} position={[x, -0.4, 1.4]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                        <cylinderGeometry args={[0.8, 0.8, 0.4, 16]} />
                        <meshStandardMaterial color="#3e2723" />
                    </mesh>
                ))}
                {[ -1.5, 1.5 ].map((x, i) => (
                    <mesh key={i + 2} position={[x, -0.4, -1.4]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                        <cylinderGeometry args={[0.8, 0.8, 0.4, 16]} />
                        <meshStandardMaterial color="#3e2723" />
                    </mesh>
                ))}
            </group>

            {/* 3. EL TUBO MÓVIL (Lo que importa para la física) */}
            <group position={[-1, 1.5, 0]} rotation={[0, 0, angleInRadians]}>
                {/* Este cilindro es el cañón que SÍ se mueve */}
                <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.4, 0.6, 4, 32]} />
                    <meshStandardMaterial 
                        color="#212121" 
                        metalness={0.8} 
                        roughness={0.2} 
                    />
                </mesh>
                
                {/* Boca del cañón (detalle visual) */}
                <mesh position={[2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <torusGeometry args={[0.45, 0.05, 16, 32]} />
                    <meshStandardMaterial color="#111" metalness={1} />
                </mesh>
            </group>
        </group>
    );
};