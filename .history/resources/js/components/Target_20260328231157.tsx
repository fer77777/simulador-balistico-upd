// resources/js/components/Target.tsx
import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { Text } from '@react-three/drei';
import "@react-three/fiber";

interface TargetProps {
    position: [number, number, number];
    radius: number;
    color: string;
    scoreValue: number;
}

export const Target: React.FC<TargetProps> = ({ position, radius, color, scoreValue }) => {
    const meshRef = useRef<THREE.Mesh>(null!);
    const [isHit, setIsHit] = useState(false);

    // Efecto visual cuando le pegas
    const handleHit = () => {
        setIsHit(true);
        setTimeout(() => setIsHit(false), 500);
    };

    return (
        <group position={position}>
            {/* El Aro de puntuación */}
            <mesh 
                ref={meshRef} 
                rotation={[-Math.PI / 2, 0, 0]} 
                position={[0, 0.5, 0]} // Un poco arriba del suelo para evitar Z-fighting
            >
                <circleGeometry args={[radius, 32]} />
                <meshBasicMaterial 
                    color={isHit ? "#ffffff" : color} 
                    transparent 
                    opacity={isHit ? 1 : 0.4} 
                    side={THREE.DoubleSide}
                />
            </mesh>

            {/* Texto flotante con el valor de puntos */}
            <Text
                position={[0, 10, 0]}
                fontSize={radius * 0.4}
                color={color}
                font="https://fonts.gstatic.com/s/robotomono/v22/L0tkDFI8i3GRaSz67vaR_876GTrNeXFE06m269E.woff"
            >
                {scoreValue}
            </Text>
        </group>
    );
};