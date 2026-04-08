// resources/js/components/Target.tsx
// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Text, useTexture } from '@react-three/drei';
import * as THREE from 'three';

interface TargetProps {
    type: 'cube' | 'sphere' | 'cylinder' | 'rect' | 'image';
    position: [number, number, number];
    scoreValue: number;
    imageUrl?: string;
    sizeMultiplier?: number;
    imageSizeMultiplier?: number;
}

export const Target: React.FC<TargetProps> = ({ 
    type, 
    position, 
    scoreValue, 
    imageUrl, 
    sizeMultiplier = 1.0, 
    imageSizeMultiplier = 1.0 
}) => {
    const [isHit, setIsHit] = useState(false);
    
    // Solo intentamos cargar la textura si el tipo es 'image' y hay una URL válida.
    // Esto evita que useTexture intente cargar cosas innecesarias.
    const texture = useTexture(
        (type === 'image' && imageUrl) ? imageUrl : "/images/placeholder.png", 
        (tex) => {
            if (Array.isArray(tex)) return;
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.needsUpdate = true;
        }
    );

    useEffect(() => {
        return () => {
            if (texture) texture.dispose();
        };
    }, [texture]);

    const baseColor = type === 'rect' ? "#ff4444" : "#ea580c";

    const getShadowSize = () => {
        if (type === 'image') return 4 * imageSizeMultiplier;
        if (type === 'rect') return 2 * sizeMultiplier;
        return 3 * sizeMultiplier;
    };

    return (
        <group position={position} rotation={[0, -Math.PI / 2, 0]}>
            <mesh castShadow receiveShadow>
                {/* GEOMETRÍAS */}
                {type === 'cube' && <boxGeometry args={[4 * sizeMultiplier, 4 * sizeMultiplier, 4 * sizeMultiplier]} />}
                {type === 'sphere' && <sphereGeometry args={[2.5 * sizeMultiplier, 32, 32]} />}
                {type === 'cylinder' && <cylinderGeometry args={[2 * sizeMultiplier, 2 * sizeMultiplier, 8 * sizeMultiplier, 32]} />}
                {type === 'rect' && <boxGeometry args={[2 * sizeMultiplier, 12 * sizeMultiplier, 2 * sizeMultiplier]} />}
                {type === 'image' && <boxGeometry args={[8 * imageSizeMultiplier, 8 * imageSizeMultiplier, 0.2]} />}

                {/* MATERIALES */}
                {type === 'image' && imageUrl ? (
                    <meshStandardMaterial 
                        map={texture} 
                        transparent={true}
                        emissive={isHit ? "#ffffff" : "#000000"} 
                        emissiveIntensity={isHit ? 1 : 0}
                        side={THREE.DoubleSide}
                        metalness={0.2}
                        roughness={0.8}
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

            {/* ETIQUETA DE PUNTOS */}
            <Text
                position={[0, type === 'rect' ? 8 * sizeMultiplier : 6 * sizeMultiplier, 0]}
                fontSize={1.2 * (type === 'image' ? imageSizeMultiplier : sizeMultiplier)}
                color={isHit ? "#ffffff" : "#f97316"}
                anchorY="bottom"
                font="/fonts/Geist-Bold.ttf" // Opcional: añade una fuente si tienes una
            >
                {scoreValue} PTS
            </Text>

            {/* SOMBRA EN EL SUELO */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -position[1] + 0.1, 0]}>
                <circleGeometry args={[getShadowSize(), 32]} />
                <meshBasicMaterial color="#000000" transparent opacity={0.4} />
            </mesh>
        </group>
    );
};