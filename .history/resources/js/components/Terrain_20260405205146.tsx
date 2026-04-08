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
            {/* Solo dejamos el suelo con texturas */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
                <planeGeometry args={[4000, 4000]} />
                <meshStandardMaterial 
                    {...textures}
                    roughness={1.2}
                    metalness={0.1}
                />
            </mesh>
            
            {/* Las líneas gridHelper han sido eliminadas para mayor realismo */}
        </group>
    );
};