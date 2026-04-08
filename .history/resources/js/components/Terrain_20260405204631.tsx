import React from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

export const Terrain = () => {
    // 1. Cargamos las imágenes desde la nueva carpeta assets
    const textures = useTexture({
        map: '/assets/textures/ground/color.jpg',
        normalMap: '/assets/textures/ground/normal.jpg',
        roughnessMap: '/assets/textures/ground/roughness.jpg',
    });

    // 2. Configuramos la repetición para que las piedras no se vean gigantes
    // El plano mide 4000x4000, así que repetimos la textura 60 veces
    Object.values(textures).forEach((texture) => {
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(60, 60); 
    });

    return (
        <group>
            {/* El suelo con texturas de guerra */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
                <planeGeometry args={[4000, 4000]} />
                <meshStandardMaterial 
                    {...textures}            // Aplica color, relieve y rugosidad
                    roughness={1.2}          // Hace que el suelo sea mate (no brille como espejo)
                    metalness={0.1}          // Toque mínimo de dureza
                />
            </mesh>
            
            {/* Cuadrícula táctica: la hacemos naranja y muy sutil para el estilo militar */}
            <gridHelper 
                args={[2000, 100, "#ff8800", "#222222"]} 
                position={[0, 0.01, 0]} 
                transparent
                opacity={0.1} // Casi invisible para que luzca la textura de tierra
            />
        </group>
    );
};