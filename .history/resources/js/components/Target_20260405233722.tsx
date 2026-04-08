// resources/js/components/Target.tsx
// @ts-nocheck
import React, { useState } from 'react';
import { Text, useTexture } from '@react-three/drei';

interface TargetProps {
    type: 'cube' | 'sphere' | 'cylinder' | 'rect' | 'image';
    position: [number, number, number];
    scoreValue: number;
    imageUrl?: string;
}

export const Target: React.FC<TargetProps> = ({ type, position, scoreValue, imageUrl }) => {
    const [isHit, setIsHit] = useState(false);
    
    // CORRECCIÓN: Los hooks no pueden ser condicionales. 
    // Usamos una imagen transparente o de respaldo si no hay imageUrl.
    const fallbackTexture = "https://vignette.wikia.nocookie.net/animas/images/d/d3/Invisible.png";
    const userPhoto = useTexture(type === 'image' && imageUrl ? imageUrl : fallbackTexture);

    // Colores base alineados con tu UI (Naranja UPDS)
    const baseColor = type === 'rect' ? "#ff4444" : "#ea580c";

    // Determinar el tamaño de la sombra según el tipo
    const getShadowSize = () => {
        if (type === 'image') return 4;
        if (type === 'rect') return 2;
        return 3;
    };

    return (
        <group position={position}>
            {/* FIGURA GEOMÉTRICA */}
            <mesh castShadow receiveShadow>
                {/* Geometrías */}
                {type === 'cube' && <boxGeometry args={[4, 4, 4]} />}
                {type === 'sphere' && <sphereGeometry args={[2.5, 32, 32]} />}
                {type === 'cylinder' && <cylinderGeometry args={[2, 2, 8, 32]} />}
                {type === 'rect' && <boxGeometry args={[2, 12, 2]} />}
                {type === 'image' && <boxGeometry args={[8, 8, 0.5]} />}

                {/* Material */}
                {type === 'image' ? (
                    <meshStandardMaterial 
                        map={userPhoto} 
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

            {/* TEXTO DE PUNTUACIÓN */}
            <Text
                position={[0, type === 'rect' ? 8 : 6, 0]} // Ajustar altura según figura
                fontSize={1.2}
                color={isHit ? "#ffffff" : "#f97316"}
                font="https://fonts.gstatic.com/s/robotomono/v22/L0tkDFI8i3GRaSz67vaR_876GTrNeXFE06m269E.woff"
                anchorY="bottom"
            >
                {scoreValue} PTS
            </Text>

            {/* Sombra proyectada en el suelo (Referencia) */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -position[1] + 0.05, 0]}>
                <circleGeometry args={[getShadowSize(), 32]} />
                <meshBasicMaterial color="#000000" transparent opacity={0.3} />
            </mesh>
        </group>
    );
};