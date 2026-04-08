// @ts-nocheck
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';

interface CannonProps {
    angle: number;
}

export const Cannon = ({ angle }: CannonProps) => {
    // 1. CARGA DE TEXTURAS SIMPLIFICADAS
    const textures = useTexture({
        map: '/assets/textures/cannon/color.jpg',
        roughnessMap: '/assets/textures/cannon/roughness.jpg',
        normalMap: '/assets/textures/cannon/normal.jpg',
        metalnessMap: '/assets/textures/cannon/metal.jpg',
    });

    // 2. CONFIGURACIÓN DE REPETICIÓN (Para que el óxido se vea natural)
    useMemo(() => {
        Object.values(textures).forEach((tex) => {
            tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(1.5, 3); 
        });
    }, [textures]);

    // Lógica de rotación: 0° horizontal, 90° vertical
    const angleInRadians = (angle * Math.PI) / 180;
    const finalRotationZ = angleInRadians - Math.PI / 2;

    return (
        <group position={[0, 0, 0]}>

            {/* 🔻 BASE PESADA (Acero oscuro) */}
            <mesh castShadow receiveShadow position={[0, 1.5, 0]}>
                <cylinderGeometry args={[10, 12, 3, 64]} />
                <meshStandardMaterial 
                    color="#111111"
                    metalness={0.9}
                    roughness={0.5}
                />
            </mesh>
        
            {/* 🔻 SOPORTE CENTRAL CON TEXTURA REALISTA */}
            <mesh castShadow position={[0, 5, 0]}>
                <boxGeometry args={[8, 5, 10]} />
                <meshStandardMaterial {...textures} metalness={1} />
            </mesh>

            {/* 🔻 EJES LATERALES */}
            <mesh position={[-5, 5, 0]} castShadow>
                <cylinderGeometry args={[1, 1, 10, 32]} />
                <meshStandardMaterial color="#111" metalness={1} />
            </mesh>

            <mesh position={[5, 5, 0]} castShadow>
                <cylinderGeometry args={[1, 1, 10, 32]} />
                <meshStandardMaterial color="#111" metalness={1} />
            </mesh>

            {/* 🔻 CAÑÓN MÓVIL (Lo que se sincroniza con tu física) */}
            <group position={[0, 5, 0]} rotation={[0, 0, finalRotationZ]}>

                {/* 🔸 CUERPO PRINCIPAL CON TEXTURA PBR */}
                <mesh position={[0, 10, 0]} castShadow>
                    <cylinderGeometry args={[3.5, 5, 24, 64]} />
                    <meshStandardMaterial {...textures} metalness={1} />
                </mesh>

                {/* 🔸 RECÁMARA TRASERA */}
                <mesh position={[0, 0, 0]} castShadow>
                    <sphereGeometry args={[5.2, 32, 32]} />
                    <meshStandardMaterial {...textures} metalness={1} />
                </mesh>

                {/* 🔸 ANILLOS DE REFUERZO */}
                <mesh position={[0, 6, 0]} castShadow>
                    <torusGeometry args={[3.8, 0.5, 16, 64]} />
                    <meshStandardMaterial color="#111" metalness={1} />
                </mesh>

                <mesh position={[0, 15, 0]} castShadow>
                    <torusGeometry args={[3.4, 0.4, 16, 64]} />
                    <meshStandardMaterial color="#aaaaaa" metalness={1} />
                </mesh>

                {/* 🔸 BOCA DEL CAÑÓN (Torus grueso para realismo) */}
                <mesh position={[0, 22.5, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                    <torusGeometry args={[3.3, 0.6, 16, 64]} />
                    <meshStandardMaterial color="#908f8f" metalness={1} roughness={0.3} />
                </mesh>

                {/* 🔸 INTERIOR OSCURO */}
                <mesh position={[0, 22.7, 0]}>
                    <circleGeometry args={[3, 32]} />
                    <meshBasicMaterial color="#000000" />
                </mesh>

            </group>

        </group>
    );
};