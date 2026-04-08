import React from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

export const Terrain = () => {
    const textures = useTexture({
        map: '/assets/textures/ground/color.jpg',
        normalMap: '/assets/textures/ground/normal.jpg',
        roughnessMap: '/assets/textures/ground/roughness.jpg',
    });

    Object.values(textures).forEach((texture) => {
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(60, 60); 
    });

    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
                <planeGeometry args={[4000, 4000]} />
                <meshStandardMaterial 
                    {...textures}
                    roughness={1.5}
                    metalness={0.05}
                />
            </mesh>
            {/* AQUÍ NO DEBE HABER NADA MÁS */}
        </group>
    );
};