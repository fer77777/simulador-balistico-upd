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
    
    // Intentamos cargar la textura solo si el tipo es 'image'
    // Si la URL falla, esto podría seguir dando pantalla blanca, 
    // por eso es VITAL el <Suspense> en el Simulator.tsx
    let userPhoto;
    try {
        userPhoto = useTexture(imageUrl || "https://raw.githubusercontent.com/pmndrs/drei-assets/master/uv_grid_opengl.jpg");
    } catch (e) {
        console.error("Error cargando la textura del objetivo");
    }

    const baseColor = type === 'rect' ? "#ff4444" : "#ea580c";

    const getShadowSize = () => {
        if (type === 'image') return 4;
        if (type === 'rect') return 2;
        return 3;
    };

    return (
        <group position={position}>
            <mesh castShadow receiveShadow>
                {type === 'cube' && <boxGeometry args={[4, 4, 4]} />}
                {type === 'sphere' && <sphereGeometry args={[2.5, 32, 32]} />}
                {type === 'cylinder' && <cylinderGeometry args={[2, 2, 8, 32]} />}
                {type === 'rect' && <boxGeometry args={[2, 12, 2]} />}
                {type === 'image' && <boxGeometry args={[8, 8, 0.5]} />}

                {type === 'image' && userPhoto ? (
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

            <Text
                position={[0, type === 'rect' ? 8 : 6, 0]}
                fontSize={1.2}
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