// @ts-nocheck
import React, { useRef } from 'react';
import * as THREE from 'three';

interface CannonProps {
    angle: number;
}

export const Cannon = ({ angle }: CannonProps) => {
    // 1. Calculamos la rotación fuera del return para evitar errores de lógica
    // Convertimos grados a radianes y restamos 90 grados (PI/2) para que el cañón apunte hacia arriba
    const angleInRadians = (angle * Math.PI) / 180;
    const finalRotationZ = angleInRadians - Math.PI / 2;

    return (
        <group position={[0, 0, 0]}>
            {/* BASE ESTÁTICA */}
            <mesh castShadow position={[0, 2, 0]}>
                <cylinderGeometry args={[12, 15, 4, 32]} />
                <meshStandardMaterial color="#17d1ff" metalness={0.9} roughness={0.1} />
            </mesh>

            {/* TUBO MÓVIL (Aquí aplicamos la rotación corregida) */}
            <group position={[0, 5, 0]} rotation={[0, 0, finalRotationZ]}>
                <mesh position={[0, 12, 0]} castShadow>
                    <cylinderGeometry args={[4, 5, 25, 32]} />
                    <meshStandardMaterial color="#17d1ff" metalness={1} roughness={0.2} />
                </mesh>
                
                {/* Boca del cañón */}
                <mesh position={[0, 24.5, 0]}>
                    <torusGeometry args={[4.5, 0.8, 16, 32]} />
                    <meshStandardMaterial color="#333" rotation={[Math.PI / 2, 0, 0]} />
                </mesh>
            </group>
        </group>
    );
};