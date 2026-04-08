// resources/js/components/Target.tsx
// @ts-nocheck
import React, { useState, useMemo } from 'react';
import { Text, useTexture } from '@react-three/drei';
import * as THREE from 'three';

interface TargetProps {
    type: 'cube' | 'sphere' | 'cylinder' | 'rect' | 'image';
    position: [number, number, number];
    scoreValue: number;
    imageUrl?: string;
}

export const Target: React.FC<TargetProps> = ({ type, position, scoreValue, imageUrl }) => {
    const [isHit, setIsHit] = useState(false);

    // 🧠 Textura segura (sin errores)
    const texture = useTexture(
        type === 'image' && imageUrl 
            ? imageUrl 
            : '/assets/textures/default.jpg'
    );

    // 🔧 Configuración PRO de textura
    useMemo(() => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
    }, [texture]);

    // 🎨 Color base
    const baseColor = "#ea580c";

    // 📏 Tamaño dinámico (más control)
    const size = type === 'image' ? [8, 8, 0.5] : [4, 4, 4];

    // 🎯 Material realista
    const standardMaterial = (
        <meshStandardMaterial 
            color={isHit ? "#ffffff" : baseColor}
            metalness={0.6}
            roughness={0.3}
        />
    );

    return (
        <group position={position}>

            {/* 🔻 OBJETO */}
            <mesh 
                castShadow 
                receiveShadow
                onClick={() => setIsHit(true)} // 👈 simula impacto por ahora
            >
                {/* GEOMETRÍAS */}
                {type === 'cube' && <boxGeometry args={[4, 4, 4]} />}
                {type === 'sphere' && <sphereGeometry args={[2.5, 32, 32]} />}
                {type === 'cylinder' && <cylinderGeometry args={[2, 2, 8, 32]} />}
                {type === 'rect' && <boxGeometry args={[2, 12, 2]} />}
                {type === 'image' && <boxGeometry args={size} />}

                {/* MATERIAL */}
                {type === 'image' ? (
                    <meshStandardMaterial 
                        map={texture}
                        metalness={0.3}
                        roughness={0.6}
                        emissive={isHit ? "#ffffff" : "#000000"}
                        emissiveIntensity={isHit ? 1 : 0}
                    />
                ) : standardMaterial}
            </mesh>

            {/* 🔢 TEXTO */}
            <Text
                position={[0, type === 'rect' ? 8 : 6, 0]}
                fontSize={1.2}
                color={isHit ? "#ffffff" : "#f97316"}
                anchorY="bottom"
            >
                {scoreValue} PTS
            </Text>

            {/* 🌑 SOMBRA MÁS SUAVE */}
            <mesh 
                rotation={[-Math.PI / 2, 0, 0]} 
                position={[0, -position[1] + 0.05, 0]}
            >
                <circleGeometry args={[3, 32]} />
                <meshBasicMaterial 
                    color="#000000" 
                    transparent 
                    opacity={0.2} 
                />
            </mesh>

        </group>
    );
};