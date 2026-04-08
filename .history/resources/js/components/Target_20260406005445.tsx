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
    
    // 1. Cargamos la textura. 
    // Usamos una clave única en el objeto si imageUrl cambia para forzar la recarga
    const texture = useTexture(imageUrl || "https://raw.githubusercontent.com/pmndrs/drei-assets/master/uv_grid_opengl.jpg");

    // 2. EFECTO VITAL: Configurar la textura cuando se carga o cambia
    useEffect(() => {
        if (texture) {
            texture.needsUpdate = true;
            // Ajustamos el espacio de color para que no se vea oscura o lavada
            texture.colorSpace = THREE.SRGBColorSpace; 
        }
    }, [texture, imageUrl]);

    const baseColor = type === 'rect' ? "#ff4444" : "#ea580c";

    const getShadowSize = () => {
        if (type === 'image') return 4 * imageSizeMultiplier;
        if (type === 'rect') return 2 * sizeMultiplier;
        return 3 * sizeMultiplier;
    };

    return (
        <group position={position} rotation={[0, -Math.PI / 2, 0]}>
            <mesh castShadow receiveShadow>
                {type === 'cube' && <boxGeometry args={[4 * sizeMultiplier, 4 * sizeMultiplier, 4 * sizeMultiplier]} />}
                {type === 'sphere' && <sphereGeometry args={[2.5 * sizeMultiplier, 32, 32]} />}
                {type === 'cylinder' && <cylinderGeometry args={[2 * sizeMultiplier, 2 * sizeMultiplier, 8 * sizeMultiplier, 32]} />}
                {type === 'rect' && <boxGeometry args={[2 * sizeMultiplier, 12 * sizeMultiplier, 2 * sizeMultiplier]} />}
                {type === 'image' && <boxGeometry args={[8 * imageSizeMultiplier, 8 * imageSizeMultiplier, 0.5]} />}

                {/* 3. MEJORA EN EL MATERIAL: Solo usamos map si el tipo es image y hay textura */}
                {type === 'image' && texture ? (
                    <meshStandardMaterial 
                        map={texture} 
                        transparent={true}
                        emissive={isHit ? "#ffffff" : "#000000"} 
                        emissiveIntensity={isHit ? 0.8 : 0}
                        side={THREE.DoubleSide} // Para que se vea por ambos lados
                    />
                ) : (
                    <meshStandardMaterial 
                        color={isHit ? "#ffffff" : baseColor} 
                        metalness={0.7}
                        roughness={0.2}
                        transparent
                        opacity={0.95}
                    />
                )}
            </mesh>

            <Text
                position={[0, type === 'rect' ? 8 * sizeMultiplier : 6 * sizeMultiplier, 0]}
                fontSize={1.2 * (type === 'image' ? imageSizeMultiplier : sizeMultiplier)}
                color={isHit ? "#ffffff" : "#f97316"}
                anchorY="bottom"
            >
                {scoreValue} PTS
            </Text>

            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -position[1] + 0.05, 0]}>
                <circleGeometry args={[getShadowSize(), 32]} />
                <meshBasicMaterial color="#000000" transparent opacity={0.3} />
            </mesh>
        </group>
    );
};