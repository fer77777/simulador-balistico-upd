// @ts-nocheck
import React, { useMemo, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface CannonProps {
    angle: number;
}

export const Cannon = ({ angle }: CannonProps) => {
    // 1. Ruta relativa a la carpeta 'public'. 
    // Si en el explorador de archivos está en public/models/cannon_model.glb, esta es la ruta:
    const modelPath = '/models/cannon_model.glb'; 
    
    const { scene } = useGLTF(modelPath);

    // 2. Clonamos la escena y nos aseguramos de que proyecte sombras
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

    // 3. Ajuste de ángulo (0° horizontal, 90° vertical)
    const angleInRadians = (angle * Math.PI) / 180;

    return (
        <group position={[0, 0, 0]}>
            <primitive 
                object={clonedScene} 
                scale={10} // Lo subí a 10 para que se note el detalle del modelo
                position={[0, 0, 0]} 
                // IMPORTANTE: Si el cañón aparece "acostado", intercambia los ejes aquí
                rotation={[0, Math.PI, angleInRadians]} 
            />
        </group>
    );
};

useGLTF.preload('/models/cannon_model.glb');