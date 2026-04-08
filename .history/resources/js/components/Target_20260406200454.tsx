// resources/js/components/Target.tsx
// @ts-nocheck
import React, { useMemo } from 'react';
import { Text, useTexture } from '@react-three/drei';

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
    
    // 1. CARGA SEGURA DE TEXTURA
    // Usamos una imagen de respaldo (fallback) por si la URL falla o está vacía
    const fallbackImage = "https://raw.githubusercontent.com/pmndrs/drei-assets/master/uv_grid_opengl.jpg";
    const texture = useTexture(type === 'image' && imageUrl ? imageUrl : fallbackImage);

    const baseColor = type === 'rect' ? "#ff4444" : "#ea580c";

    const getShadowSize = () => {
        if (type === 'image') return 4 * imageSizeMultiplier;
        if (type === 'rect') return 2 * sizeMultiplier;
        return 3 * sizeMultiplier;
    };

    return (
        <group position={position} rotation={[0, -Math.PI / 2, 0]}>
            <mesh castShadow receiveShadow>
                {/* 2. GEOMETRÍAS DINÁMICAS */}
                {type === 'cube' && <boxGeometry args={[4 * sizeMultiplier, 4 * sizeMultiplier, 4 * sizeMultiplier]} />}
                {type === 'sphere' && <sphereGeometry args={[2.5 * sizeMultiplier, 32, 32]} />}
                {type === 'cylinder' && <cylinderGeometry args={[2 * sizeMultiplier, 2 * sizeMultiplier, 8 * sizeMultiplier, 32]} />}
                {type === 'rect' && <boxGeometry args={[2 * sizeMultiplier, 12 * sizeMultiplier, 2 * sizeMultiplier]} />}
                
                {/* Para imágenes usamos un plano o un box muy delgado */}
                {type === 'image' && <boxGeometry args={[10 * imageSizeMultiplier, 10 * imageSizeMultiplier, 0.5]} />}

                {/* 3. MATERIALES BLINDADOS */}
                <meshStandardMaterial 
                    map={type === 'image' ? texture : null}
                    color={type === 'image' ? "#ffffff" : baseColor} 
                    metalness={0.6}
                    roughness={0.4}
                    transparent={type !== 'image'}
                    opacity={0.95}
                />
            </mesh>

            {/* TEXTO INDICADOR DE PUNTOS */}
            <Text
                position={[0, type === 'rect' ? 7 * sizeMultiplier : 6 * sizeMultiplier, 0]}
                fontSize={1.2 * (type === 'image' ? imageSizeMultiplier : sizeMultiplier)}
                color="#f97316"
                anchorY="bottom"
                font="/assets/fonts/Inter-Bold.woff" // Opcional: añade una fuente si la tienes
            >
                {scoreValue} PTS
            </Text>

            {/* SOMBRA EN EL SUELO */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -position[1] + 0.1, 0]}>
                <circleGeometry args={[getShadowSize(), 32]} />
                <meshBasicMaterial color="#000000" transparent opacity={0.3} />
            </mesh>
        </group>
    );
};