import React from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

export const Terrain = () => {
    // Cargamos las texturas
    const textures = useTexture({
        map: '/assets/textures/ground/color.jpg',
        normalMap: '/assets/textures/ground/normal.jpg',
        roughnessMap: '/assets/textures/ground/roughness.jpg',
    });

    // Configuramos la repetición
    Object.values(textures).forEach((texture) => {
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(60, 60); 
    });

    return (
        <group>
            {/* EL SUELO: Lo bajamos un poquito (-0.1) para que no choque con nada */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
                <planeGeometry args={[4000, 4000]} />
                <meshStandardMaterial 
                    {...textures}
                    roughness={1.5} // Aumentamos rugosidad para que no brille raro
                    metalness={0.05}
                />
            </mesh>
            
            {/* HEMOS ELIMINADO EL GRIDHELPER COMPLETAMENTE */}
        </group>
    );
};