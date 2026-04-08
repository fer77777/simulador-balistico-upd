// resources/js/components/Target.tsx
// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Text } from '@react-three/drei';
import { useLoader } from '@react-three/fiber';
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
    const [isHit] = useState(false);

    const fallbackTexture = "https://raw.githubusercontent.com/pmndrs/drei-assets/master/uv_grid_opengl.jpg";

    // ✅ SOLO cargar textura si es necesario
    let texture = null;

    try {
        if (type === 'image' && imageUrl) {
            texture = useLoader(THREE.TextureLoader, imageUrl);
        }
    } catch (e) {
        console.warn("Error cargando imagen, usando fallback");
        try {
            texture = useLoader(THREE.TextureLoader, fallbackTexture);
        } catch {}
    }

    // ✅ CONFIGURACIÓN SEGURA
    useEffect(() => {
        if (texture) {
            texture.encoding = THREE.sRGBEncoding;
            texture.needsUpdate = true;
        }
    }, [texture]);

    const sM = sizeMultiplier || 1;
    const iM = imageSizeMultiplier || 1;

    const baseColor = type === 'rect' ? "#ff4444" : "#ea580c";

    const getShadowSize = () => {
        if (type === 'image') return 4 * iM;
        if (type === 'rect') return 2 * sM;
        return 3 * sM;
    };

    return (
        <group position={position} rotation={[0, -Math.PI / 2, 0]}>

            {/* OBJETO */}
            <mesh castShadow receiveShadow>

                {type === 'cube' && <boxGeometry args={[4 * sM, 4 * sM, 4 * sM]} />}
                {type === 'sphere' && <sphereGeometry args={[2.5 * sM, 32, 32]} />}
                {type === 'cylinder' && <cylinderGeometry args={[2 * sM, 2 * sM, 8 * sM, 32]} />}
                {type === 'rect' && <boxGeometry args={[2 * sM, 12 * sM, 2 * sM]} />}
                {type === 'image' && <boxGeometry args={[8 * iM, 8 * iM, 0.2]} />}

                {/* MATERIAL */}
                {type === 'image' && texture ? (
                    <meshStandardMaterial
                        map={texture}
                        side={THREE.DoubleSide}
                    />
                ) : (
                    <meshStandardMaterial
                        color={baseColor}
                        metalness={0.5}
                        roughness={0.4}
                    />
                )}
            </mesh>

            {/* TEXTO (OPCIONAL PERO SEGURO) */}
            <Text
                position={[0, type === 'rect' ? 8 * sM : 6 * sM, 0]}
                fontSize={1.2 * (type === 'image' ? iM : sM)}
                color="#f97316"
                anchorY="bottom"
            >
                {scoreValue} PTS
            </Text>

            {/* SOMBRA SIMPLE */}
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, -position[1] + 0.1, 0]}
            >
                <circleGeometry args={[getShadowSize(), 32]} />
                <meshBasicMaterial transparent opacity={0.3} />
            </mesh>

        </group>
    );
};