import * as THREE from 'three';
import React from 'react';

export const Obstacle = () => {
    // Definimos los tipos explícitamente para evitar errores de TypeScript
    const position: [number, number, number] = [-100, 15, 0]; 
    const size: [number, number, number] = [10, 30, 10]; 

    return (
        <mesh position={position} castShadow receiveShadow>
            <boxGeometry args={size} />
            <meshStandardMaterial color="#444444" roughness={0.3} metalness={0.8} />
        </mesh>
    );
};