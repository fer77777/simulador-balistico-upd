// @ts-nocheck
import React, { useMemo, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface CannonProps {
    angle: number;
}

export const Cannon = ({ angle }: CannonProps) => {
    // 1. Ruta correcta a tu carpeta public/models/
    const modelPath = '/models/cannon_model.glb'; 
    const { scene } = useGLTF(modelPath);

    // 2. Clonamos y configuramos sombras.
    const clonedScene = useMemo(() => {
        const clone = scene.clone();
        clone.traverse((node) => {
            if (node instanceof THREE.Mesh) {
                // Importante: castShadow para que el cañón proyecte sombra en la tierra
                node.castShadow = true;
                node.receiveShadow = true;
                
                // Opcional: Si el modelo brilla demasiado con el sol de mañana, 
                // podemos ajustar su material aquí:
                // node.material.roughness = Math.max(0.5, node.material.roughness);
            }
        });
        return clone;
    }, [scene]);

    // 3. Ajuste de ángulo (0° horizontal, 90° vertical)
    const angleInRadians = (angle * Math.PI) / 180;

    return (
        <group position={[0, 0, 0]}>
            {/* === AJUSTE DE TAMAÑO Y POSICIÓN === */}
            <primitive 
                object={clonedScene} 
                
                {/* Lo hemos reducido drásticamente. Escala 2 o 3 debería 
                    ser suficiente para el tamaño de tu terreno. */}
                scale={2.5} 
                
                {/* Bajamos el modelo en Y (-3 o -4) para que las ruedas 
                    toquen el suelo y no flote. */}
                position={[0, -3.5, 0]} 
                
                {/* Mantenemos la rotación para apuntar y el ángulo de tiro.
                    Recuerda: Si el cañón aparece "acostado", intercambia los ejes aquí. */}
                rotation={[0, Math.PI, angleInRadians]} 
            />
        </group>
    );
};

useGLTF.preload('/models/cannon_model.glb');