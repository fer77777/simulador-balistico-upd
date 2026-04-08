// @ts-nocheck
import React from 'react';
import * as THREE from 'three';

interface CannonProps {
    angle: number;
}

export const Cannon = ({ angle }: CannonProps) => {

    const angleInRadians = (angle * Math.PI) / 180;
    const finalRotationZ = angleInRadians - Math.PI / 2;

    // Material metálico realista
    const metalMaterial = new THREE.MeshStandardMaterial({
        color: "#2b2b2b",
        metalness: 1,
        roughness: 0.25,
    });

    return (
        <group position={[0, 0, 0]}>

            {/* 🔻 BASE PESADA con borde */}
            <mesh castShadow receiveShadow position={[0, 1.5, 0]}>
                <cylinderGeometry args={[10, 12, 3, 64]} />
                <meshStandardMaterial 
                    color="#111111"
                    metalness={0.9}
                    roughness={0.5}
                />
            </mesh>

            {/* 🔻 PLACA SUPERIOR */}
            <mesh castShadow position={[0, 3.2, 0]}>
                <cylinderGeometry args={[9, 9, 0.5, 32]} />
                <meshStandardMaterial color="#222" metalness={0.8} />
            </mesh>

            {/* 🔻 SOPORTE CENTRAL */}
            <mesh castShadow position={[0, 5, 0]}>
                <boxGeometry args={[8, 5, 10]} />
                <meshStandardMaterial 
                    color="#2a2a2a" 
                    metalness={0.8} 
                    roughness={0.4} 
                />
            </mesh>

            {/* 🔻 EJES LATERALES (más realismo mecánico) */}
            <mesh position={[-5, 5, 0]} castShadow>
                <cylinderGeometry args={[1, 1, 10, 32]} />
                <meshStandardMaterial color="#111" metalness={1} />
            </mesh>

            <mesh position={[5, 5, 0]} castShadow>
                <cylinderGeometry args={[1, 1, 10, 32]} />
                <meshStandardMaterial color="#111" metalness={1} />
            </mesh>

            {/* 🔻 CAÑÓN */}
            <group position={[0, 5, 0]} rotation={[0, 0, finalRotationZ]}>

                {/* 🔸 CUERPO PRINCIPAL */}
                <mesh position={[0, 10, 0]} castShadow>
                    <cylinderGeometry args={[3.5, 5, 24, 64]} />
                    <primitive object={metalMaterial} attach="material" />
                </mesh>

                {/* 🔸 RECÁMARA TRASERA */}
                <mesh position={[0, 0, 0]} castShadow>
                    <sphereGeometry args={[5.2, 32, 32]} />
                    <meshStandardMaterial 
                        color="#1a1a1a" 
                        metalness={1} 
                        roughness={0.3} 
                    />
                </mesh>

                {/* 🔸 ANILLOS DE REFUERZO */}
                <mesh position={[0, 6, 0]} castShadow>
                    <torusGeometry args={[3.8, 0.5, 16, 64]} />
                    <meshStandardMaterial color="#111" metalness={1} />
                </mesh>

                <mesh position={[0, 15, 0]} castShadow>
                    <torusGeometry args={[3.4, 0.4, 16, 64]} />
                    <meshStandardMaterial color="#111" metalness={1} />
                </mesh>

                {/* 🔸 BOCA DEL CAÑÓN */}
                <mesh position={[0, 22.5, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                    <torusGeometry args={[3.3, 0.6, 16, 64]} />
                    <meshStandardMaterial color="#000" metalness={1} />
                </mesh>

                {/* 🔸 INTERIOR OSCURO PROFUNDO */}
                <mesh position={[0, 22.7, 0]}>
                    <circleGeometry args={[3, 32]} />
                    <meshBasicMaterial color="#000000" />
                </mesh>

            </group>

        </group>
    );
};