// @ts-nocheck
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';

export const Cannon = ({ angle }: { angle: number }) => {
    // 1. Cargamos las texturas
    const textures = useTexture({
        map: '/assets/textures/cannon/color.jpg',
        roughnessMap: '/assets/textures/cannon/roughness.jpg',
        normalMap: '/assets/textures/cannon/normal.jpg',
        metalnessMap: '/assets/textures/cannon/metal.jpg',
    });

    // 2. Ajustamos el tiling para que el patrón no sea gigante
    useMemo(() => {
        Object.values(textures).forEach((tex) => {
            tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(1.5, 3); // Repite para que la textura sea fina
        });
    }, [textures]);

    // 3. Material PBR: Solo textura, color blanco (sin tinte)
    const canonMaterial = (
        <meshStandardMaterial 
            {...textures} 
            color="#ffffff" // 👈 Ponemos blanco puro para no oscurecer la textura
            metalness={1} // Metal puro
        />
    );

    const angleInRadians = (angle * Math.PI) / 180;
    const finalRotationZ = angleInRadians - Math.PI / 2;

    return (
        <group position={[0, 0, 0]}>
            {/* SOPORTE CENTRAL CON TU TEXTURA METALIZADA */}
            <mesh position={[0, 4.2, 0]} castShadow>
                <boxGeometry args={[7, 3.5, 9]} />
                {canonMaterial}
            </mesh>

            {/* TUBO DEL CAÑÓN MÓVIL */}
            <group position={[0, 5, 0]} rotation={[0, 0, finalRotationZ]}>
                
                {/* Cuerpo cilíndrico */}
                <mesh position={[0, 10, 0]} castShadow>
                    <cylinderGeometry args={[3.0, 4.3, 21, 64]} />
                    {canonMaterial}
                </mesh>
                
                {/* Recámara trasera */}
                <mesh castShadow>
                    <sphereGeometry args={[4.8, 32, 16]} />
                    {canonMaterial}
                </mesh>

                {/* Boca del cañón reforzada (Detalle visual oscuro) */}
                <mesh position={[0, 20.5, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                    <torusGeometry args={[3.0, 0.8, 16, 48]} />
                    <meshStandardMaterial color="#1a1a1a" metalness={1} roughness={0.3} />
                </mesh>

                {/* Interior oscuro */}
                <mesh position={[0, 20.6, 0]}>
                    <circleGeometry args={[2.8, 32]} />
                    <meshBasicMaterial color="#000000" />
                </mesh>
            </group>
        </group>
    );
};