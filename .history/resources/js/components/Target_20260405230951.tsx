// resources/js/components/Target.tsx
// @ts-nocheck
import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { Text, useTexture } from '@react-three/drei';

interface TargetProps {
    type: 'cube' | 'sphere' | 'cylinder' | 'rect' | 'image';
    position: [number, number, number];
    scoreValue: number;
    imageUrl?: string; // Para la opción 5
}

export const Target: React.FC<TargetProps> = ({ type, position, scoreValue, imageUrl }) => {
    const [isHit, setIsHit] = useState(false);
    
    // Carga de textura solo si es tipo imagen
    const userPhoto = imageUrl ? useTexture(imageUrl) : null;

    // Colores base para las figuras simples
    const baseColor = type === 'rect' ? "#ff4444" : "#44ccff";

    return (
        <group position={position}>
            {/* FIGURA GEOMÉTRICA */}
            <mesh castShadow receiveShadow>
                {/* Definición de Geometrías */}
                {type === 'cube' && <boxGeometry args={[4, 4, 4]} />}
                {type === 'sphere' && <sphereGeometry args={[2.5, 32, 32]} />}
                {type === 'cylinder' && <cylinderGeometry args={[2, 2, 8, 32]} />}
                {type === 'rect' && <boxGeometry args={[2, 12, 2]} />}
                {type === 'image' && <boxGeometry args={[6, 6, 0.5]} />}

                {/* Lógica de Material: Imagen vs Color */}
                {type === 'image' && userPhoto ? (
                    <meshStandardMaterial 
                        map={userPhoto} 
                        emissive={isHit ? "#ffffff" : "#000000"} 
                        emissiveIntensity={isHit ? 0.5 : 0}
                    />
                ) : (
                    <meshStandardMaterial 
                        color={isHit ? "#ffffff" : baseColor} 
                        metalness={0.6}
                        roughness={0.3}
                        transparent
                        opacity={0.9}
                    />
                )}
            </mesh>

            {/* TU TEXTO DE PUNTUACIÓN FLOTANTE */}
            <Text
                position={[0, 10, 0]}
                fontSize={1.5}
                color={isHit ? "#ffffff" : "#ff8800"}
                font="https://fonts.gstatic.com/s/robotomono/v22/L0tkDFI8i3GRaSz67vaR_876GTrNeXFE06m269E.woff"
            >
                {scoreValue} pts
            </Text>

            {/* Sombra proyectada en el suelo para referencia de posición */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -position[1] + 0.1, 0]}>
                <circleGeometry args={[radius * 0.8 || 2, 32]} />
                <meshBasicMaterial color="black" transparent opacity={0.2} />
            </mesh>
        </group>
    );
};