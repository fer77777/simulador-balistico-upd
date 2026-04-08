// @ts-nocheck
import React, { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface CannonProps {
    angle: number;
}

export const Cannon = ({ angle }: CannonProps) => {
    // 1. Cargamos el modelo profesional de la carpeta public/models/
    const { scene } = useGLTF('/public/models/cannon_model.glb');

    // 2. Clonamos la escena para evitar problemas si hubiera múltiples instancias
    const clonedScene = useMemo(() => scene.clone(), [scene]);

    // 3. Lógica de rotación:
    // El modelo suele venir orientado hacia un eje. Ajustamos para que 0° sea horizontal.
    const angleInRadians = (angle * Math.PI) / 180;

    return (
        <group position={[0, 0, 0]}>
            {/* - scale: Lo ponemos en 8 para que tenga un tamaño imponente en el terreno.
                - rotation: 
                    * El primer valor [0] lo mantiene nivelado.
                    * El segundo [Math.PI] lo gira para que apunte hacia el objetivo.
                    * El tercero [angleInRadians] aplica la inclinación de tiro.
            */}
            <primitive 
                object={clonedScene} 
                scale={8} 
                position={[0, 0, 0]} 
                rotation={[0, Math.PI, angleInRadians]} 
                castShadow 
                receiveShadow
            />
        </group>
    );
};

// Pre-carga el modelo para que no haya parpadeos al iniciar el simulador
useGLTF.preload('/public/models/cannon_model.glb');