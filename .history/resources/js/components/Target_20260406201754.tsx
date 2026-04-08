// resources/js/components/Target.tsx
// @ts-nocheck
import React from 'react';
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
    
    // 1. CARGA DE TEXTURA SEGURA
    // El fallback evita que el componente explote si la URL es inválida temporalmente
    const fallback = "https://raw.githubusercontent.com/pmndrs/drei-assets/master/uv_grid_opengl.jpg";
    const texture = useTexture(imageUrl || fallback);

    const baseColor = type === 'rect' ? "#ff4444" : "#ea580c";

    // Cálculo dinámico del radio de la sombra en el suelo
    const getShadowSize = () => {
        if (type === 'image') return 5 * imageSizeMultiplier;
        if (type === 'rect') return 2 * sizeMultiplier;
        if (type === 'sphere') return 2.5 * sizeMultiplier;
        return 3 * sizeMultiplier;
    };

    return (
        <group position={position} rotation={[0, -Math.PI / 2, 0]}>
            <mesh castShadow receiveShadow>
                {/* 2. GEOMETRÍAS CON ESCALADO INTEGRADO */}
                {type === 'cube' && <boxGeometry args={[4 * sizeMultiplier, 4 * sizeMultiplier, 4 * sizeMultiplier]} />}
                {type === 'sphere' && <sphereGeometry args={[2.5 * sizeMultiplier, 32, 32]} />}
                {type === 'cylinder' && <cylinderGeometry args={[2 * sizeMultiplier, 2 * sizeMultiplier, 8 * sizeMultiplier, 32]} />}
                {type === 'rect' && <boxGeometry args={[2 * sizeMultiplier, 12 * sizeMultiplier, 2 * sizeMultiplier]} />}
                {type === 'image' && <boxGeometry args={[10 * imageSizeMultiplier, 10 * imageSizeMultiplier, 0.5]} />}

                {/* 3. LÓGICA DE MATERIALES SEPARADA PARA EVITAR GLITCHES */}
                {type === 'image' ? (
                    <meshStandardMaterial 
                        map={texture} 
                        roughness={0.6}
                        metalness={0.1}
                        envMapIntensity={0.5}
                    />
                ) : (
                    <meshStandardMaterial 
                        color={baseColor} 
                        metalness={0.8}
                        roughness={0.2}
                        transparent
                        opacity={0.9}
                    />
                )}
            </mesh>

            {/* INDICADOR DE PUNTOS DINÁMICO */}
            <Text
                position={[0, type === 'rect' ? 8 * sizeMultiplier : 6.5 * (type === 'image' ? imageSizeMultiplier : sizeMultiplier), 0]}
                fontSize={1.2 * (type === 'image' ? imageSizeMultiplier : sizeMultiplier)}
                color="#f97316"
                anchorY="bottom"
                outlineWidth={0.05}
                outlineColor="#000000"
            >
                {scoreValue} PTS
            </Text>

            {/* SOMBRA PROYECTADA (DECAL VISUAL) */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -position[1] + 0.1, 0]}>
                <circleGeometry args={[getShadowSize(), 32]} />
                <meshBasicMaterial color="#000000" transparent opacity={0.4} />
            </mesh>
        </group>
    );
};