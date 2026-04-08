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

    // Opcional: Si logramos separar el tubo en Blender más adelante, usaremos este ángulo.
    // Por ahora, para evitar que el carrito se rompa, mantendremos la base estable.
    // const angleInRadians = (angle * Math.PI) / 180;

    return (
        <group position={[0, 0, 0]}>
            
            {/* 1. PLATAFORMA DE MADERA (Inspirada en tu diseño de la UPDS) */}
            <mesh position={[0, -0.2, 0]} receiveShadow castShadow>
                <boxGeometry args={[10, 0.4, 8]} />
                <meshStandardMaterial color="#4a3b32" roughness={0.9} />
            </mesh>

            {/* 2. MODELO DEL CAÑÓN */}
            <primitive 
                object={clonedScene} 
                
                // Escala aumentada ligeramente para que destaque sobre la plataforma
                scale={0.8} 
                
                // Posición ajustada para que las ruedas y las balas descansen 
                // exactamente sobre la tabla de madera
                position={[0, 0, 0]} 
                
                // ROTACIÓN: Quitamos el ángulo Z para que el carrito no se entierre.
                // Si el cañón apunta hacia atrás, cambia (Math.PI / 2) por (-Math.PI / 2)
                rotation={[0, Math.PI / 2, 0]} 
            />
        </group>
    );
};

useGLTF.preload('/models/cannon_model.glb');