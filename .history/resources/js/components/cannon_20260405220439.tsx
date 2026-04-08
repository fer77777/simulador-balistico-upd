// @ts-nocheck
import React from 'react';
import * as THREE from 'three';

interface CannonProps {
    angle: number;
}

export const Cannon = ({ angle }: CannonProps) => {
    // Convertimos grados a radianes y ajustamos para que 0° sea horizontal y 90° vertical
    const angleInRadians = (angle * Math.PI) / 180;
    const finalRotationZ = angleInRadians - Math.PI / 2;

    return (
        <group position={[0, 0, 0]}>
            
            {/* 1. BASE DE APOYO (Acero Pesado) */}
            <mesh castShadow position={[0, 1.5, 0]}>
                <cylinderGeometry args={[10, 12, 3, 32]} />
                <meshStandardMaterial 
                    color="#1a1a1a" // Gris casi negro
                    metalness={0.8} 
                    roughness={0.4} 
                />
            </mesh>

            {/* 2. SOPORTE DEL EJE (Donde gira el cañón) */}
            <mesh castShadow position={[0, 4.5, 0]}>
                <boxGeometry args={[8, 4, 10]} />
                <meshStandardMaterial color="#222222" metalness={0.7} roughness={0.5} />
            </mesh>

            {/* 3. EL TUBO DEL CAÑÓN (Móvil) */}
            <group position={[0, 5, 0]} rotation={[0, 0, finalRotationZ]}>
                
                {/* Cuerpo principal: Más ancho en la recámara, más fino en la punta */}
                <mesh position={[0, 10, 0]} castShadow>
                    <cylinderGeometry args={[3.2, 4.5, 22, 32]} />
                    <meshStandardMaterial 
                        color="#333333" // Color acero oscuro
                        metalness={1} 
                        roughness={0.15} 
                    />
                </mesh>
                
                {/* Refuerzo de la recámara (la parte de atrás) */}
                <mesh position={[0, 0, 0]} castShadow>
                    <sphereGeometry args={[4.8, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial color="#1a1a1a" metalness={1} roughness={0.2} />
                </mesh>

                {/* Boca del cañón (Anillo de refuerzo) */}
                <mesh position={[0, 21, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                    <torusGeometry args={[3.2, 0.6, 16, 32]} />
                    <meshStandardMaterial color="#111111" metalness={1} />
                </mesh>

                {/* Detalle interno (El hueco oscuro) */}
                <mesh position={[0, 21.1, 0]}>
                    <circleGeometry args={[3, 32]} />
                    <meshBasicMaterial color="#000000" />
                </mesh>
            </group>
        </group>
    );
};