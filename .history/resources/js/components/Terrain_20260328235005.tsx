import React from 'react';

export const Terrain = () => {
    return (
        <group>
            {/* El suelo físico con color oscuro táctico */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
                <planeGeometry args={[4000, 4000]} />
                <meshStandardMaterial color="#050801" roughness={1} />
            </mesh>
            
            {/* Cuadrícula de referencia para medir distancias */}
            <gridHelper args={[2000, 40, "#222", "#111"]} position={[0, 0, 0]} />
        </group>
    );
};