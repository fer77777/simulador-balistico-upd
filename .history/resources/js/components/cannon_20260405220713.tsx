// @ts-nocheck
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';

interface CannonProps {
    angle: number;
}

export const Cannon = ({ angle }: CannonProps) => {
    // 1. CARGA DE TEXTURAS (Forged Iron / Metal Forjado)
    const [colorMap, roughnessMap, normalMap] = useTexture([
        '/assets/textures/cannon/iron_color.jpg',
        '/assets/textures/cannon/iron_roughness.jpg',
        '/assets/textures/cannon/iron_normal.jpg',
    ]);

    // Configuración para que la textura no se vea estirada y se repita bien
    useMemo(() => {
        [colorMap, roughnessMap, normalMap].forEach((map) => {
            map.wrapS = map.wrapT = THREE.RepeatWrapping;
            map.repeat.set(2, 4); // Ajusta según el tamaño de tu textura
        });
    }, [colorMap, roughnessMap, normalMap]);

    // Convertimos grados a radianes y ajustamos para que 0° sea horizontal y 90° vertical
    const angleInRadians = (angle * Math.PI) / 180;
    const finalRotationZ = angleInRadians - Math.PI / 2;

    // Material Metálico Forjado
    const forgedIronMaterial = (
        <meshStandardMaterial 
            map={colorMap}
            roughnessMap={roughnessMap}
            normalMap={normalMap}
            metalness={1} // Metal puro
            roughness={0.7} // Pero rugoso y viejo
            color="#444444" // Tono gris base
        />
    );

    return (
        <group position={[0, 0, 0]}>
            
            {/* 1. BASE DE APOYO (Acero Pesado, más rústico) */}
            <mesh castShadow receiveShadow position={[0, 1.2, 0]}>
                <cylinderGeometry args={[9, 11, 2.5, 32]} />
                <meshStandardMaterial color="#2a2a2a" metalness={0.9} roughness={0.5} />
            </mesh>

            {/* 2. SOPORTE DEL EJE (Integrado con el material metálico) */}
            <mesh castShadow position={[0, 4.2, 0]}>
                <boxGeometry args={[7, 3.5, 9]} />
                {forgedIronMaterial}
            </mesh>

            {/* Eje físico real (El pasador de lado a lado) */}
            <mesh position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[1, 1, 11, 16]} />
                <meshStandardMaterial color="#1a1a1a" metalness={1} roughness={0.2} />
            </mesh>

            {/* 3. EL TUBO DEL CAÑÓN (Móvil) */}
            <group position={[0, 5, 0]} rotation={[0, 0, finalRotationZ]}>
                
                {/* Cuerpo principal: Más ancho en la recámara, más fino en la punta */}
                <mesh position={[0, 10, 0]} castShadow receiveShadow>
                    <cylinderGeometry args={[3.0, 4.3, 21, 64]} />
                    {forgedIronMaterial}
                </mesh>
                
                {/* Refuerzo de la recámara (Semisfera trasera más pesada) */}
                <mesh position={[0, 0, 0]} castShadow>
                    <sphereGeometry args={[4.8, 32, 16]} />
                    {forgedIronMaterial}
                </mesh>

                {/* Anillo de refuerzo central 1 (Cerca del eje) */}
                <mesh position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                    <torusGeometry args={[4.2, 0.4, 16, 32]} />
                    {forgedIronMaterial}
                </mesh>
                
                {/* Anillo de refuerzo central 2 (Más adelante) */}
                <mesh position={[0, 13, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                    <torusGeometry args={[3.6, 0.4, 16, 32]} />
                    {forgedIronMaterial}
                </mesh>

                {/* Boca del cañón (Borde reforzado en Torus) */}
                <mesh position={[0, 20.5, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                    <torusGeometry args={[3.0, 0.8, 16, 48]} />
                    {forgedIronMaterial}
                </mesh>

                {/* Hueco oscuro profundo (Lejos de la boca para simular el cañón vacío) */}
                <mesh position={[0, 20.6, 0]}>
                    <circleGeometry args={[2.8, 32]} />
                    <meshBasicMaterial color="#000000" />
                </mesh>
            </group>
        </group>
    );
};