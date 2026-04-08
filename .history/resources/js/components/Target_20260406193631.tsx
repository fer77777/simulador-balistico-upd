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
    
    // URL de respaldo que siempre existe para evitar errores 404
    const fallbackTexture = "https://raw.githubusercontent.com/pmndrs/drei-assets/master/uv_grid_opengl.jpg";
    
    // Cargamos la textura de forma segura
    const texture = useTexture(imageUrl || fallbackTexture);

    // CONFIGURACIÓN DE COLOR: Forzamos el espacio de color para que la imagen no se vea gris/oscura
    useEffect(() => {
        if (texture) {
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.needsUpdate = true;
        }
    }, [texture, imageUrl]);

    const sM = sizeMultiplier || 1;
    const iM = imageSizeMultiplier || 1;
    const baseColor = type === 'rect' ? "#ff4444" : "#ea580c";

    return (
        <group position={position} rotation={[0, -Math.PI / 2, 0]}>
            <mesh castShadow receiveShadow>
                {/* Geometrías con multiplicadores */}
                {type === 'cube' && <boxGeometry args={[4 * sM, 4 * sM, 4 * sM]} />}
                {type === 'sphere' && <sphereGeometry args={[2.5 * sM, 32, 32]} />}
                {type === 'cylinder' && <cylinderGeometry args={[2 * sM, 2 * sM, 8 * sM, 32]} />}
                {type === 'rect' && <boxGeometry args={[2 * sM, 12 * sM, 2 * sM]} />}
                {type === 'image' && <boxGeometry args={[8 * iM, 8 * iM, 0.2]} />}

                {/* Material inteligente: usa textura si es imagen, si no usa color sólido */}
                {type === 'image' && imageUrl ? (
                    <meshStandardMaterial 
                        map={texture} 
                        transparent={true}
                        side={THREE.DoubleSide} 
                        emissive={isHit ? "#ffffff" : "#000000"} 
                        emissiveIntensity={isHit ? 0.8 : 0}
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
                position={[0, type === 'rect' ? 8 * sM : 6 * sM, 0]}
                fontSize={1.2 * (type === 'image' ? iM : sM)}
                color={isHit ? "#ffffff" : "#f97316"}
                anchorY="bottom"
            >
                {scoreValue} PTS
            </Text>
        </group>
    );
};