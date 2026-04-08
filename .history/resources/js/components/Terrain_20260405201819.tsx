import React from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';

export const Terrain = () => {
    return (
        <group>
            {/* El suelo con reflejos dinámicos */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
                <planeGeometry args={[4000, 4000]} />
                <MeshReflectorMaterial
                    blur={[300, 100]}        // Desenfoque del reflejo (suave)
                    resolution={1024}        // Calidad del reflejo
                    mixBlur={1}              // Mezcla del desenfoque
                    mixStrength={50}         // Intensidad del reflejo
                    roughness={1}            // Rugosidad (para que no sea un espejo perfecto)
                    depthScale={1.2}         // Escala de profundidad
                    minDepthThreshold={0.4}  // Umbral mínimo
                    maxDepthThreshold={1.4}  // Umbral máximo
                    color="#080808"          // Color base casi negro
                    metalness={0.5}          // Toque metálico
                    mirror={0.7}             // Nivel de espejo
                />
            </mesh>
            
            {/* Cuadrícula de referencia táctica (la subimos un poquito para que no parpadee) */}
            <gridHelper 
                args={[2000, 40, "#333333", "#111111"]} 
                position={[0, 0.01, 0]} 
                rotation={[0, 0, 0]}
            />
        </group>
    );
};