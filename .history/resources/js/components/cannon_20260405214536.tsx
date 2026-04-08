// @ts-nocheck
import React, { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface CannonProps {
    angle: number;
}

export const Cannon = ({ angle }: CannonProps) => {
    const modelPath = '/models/cannon_model.glb'; 
    const { scene } = useGLTF(modelPath);

    const clonedScene = useMemo(() => {
        const clone = scene.clone();
        clone.traverse((node) => {
            if (node instanceof THREE.Mesh) {
                node.castShadow = true;
                node.receiveShadow = true;
            }
        });
        return clone;
    }, [scene]);

    // Convertimos a radianes. 
    // NOTA: Dependiendo de hacia dónde mire la cámara, si el cañón apunta
    // al lado contrario del objetivo, quítale el negativo a la variable.
    const angleInRadians = (angle * Math.PI) / 180;

    return (
        <group position={[0, 0, 0]}>
            <primitive 
                object={clonedScene} 
                
                scale={1.5} 
                
                position={[0, -1.2, 0]} 
                
                rotation={[0, Math.PI / 2, -angleInRadians]} 
            />
        </group>
    );
};

useGLTF.preload('/models/cannon_model.glb');