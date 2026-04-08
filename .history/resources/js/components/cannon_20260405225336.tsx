// @ts-nocheck
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useTexture, Environment } from '@react-three/drei';

interface CannonProps {
    angle: number;
}

export const Cannon = ({ angle }: CannonProps) => {

    // 🔥 CARGA DE TEXTURAS PBR
    const textures = useTexture({
        map: '/assets/textures/cannon/color.jpg',
        roughnessMap: '/assets/textures/cannon/roughness.jpg',
        normalMap: '/assets/textures/cannon/normal.jpg',
        metalnessMap: '/assets/textures/cannon/metal.jpg',
    });

    // 🔧 CONFIGURACIÓN PRO DE TEXTURAS
    useMemo(() => {
        // Color correcto
        textures.map.colorSpace = THREE.SRGBColorSpace;

        Object.values(textures).forEach((tex) => {
            tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(1.2, 2.5); // menos repetición = más realismo
        });
    }, [textures]);

    // 🎯 MATERIAL REALISTA
    const realisticMaterial = useMemo(() => new THREE.MeshStandardMaterial({
        map: textures.map,
        normalMap: textures.normalMap,
        roughnessMap: textures.roughnessMap,
        metalnessMap: textures.metalnessMap,

        metalness: 1,
        roughness: 0.6,

        normalScale: new THREE.Vector2(1.2, 1.2), // relieve real
    }), [textures]);

    // 🔄 ROTACIÓN DEL CAÑÓN
    const angleInRadians = (angle * Math.PI) / 180;
    const finalRotationZ = angleInRadians - Math.PI / 2;

    return (
        <>
            {/* 🌍 REFLEJOS REALISTAS */}
            <Environment preset="city" />

            {/* 💡 ILUMINACIÓN */}
            <ambientLight intensity={0.3} />
            <directionalLight 
                position={[10, 20, 10]} 
                intensity={2} 
                castShadow 
            />

            <group position={[0, 0, 0]}>

                {/* 🔻 BASE PESADA */}
                <mesh castShadow receiveShadow position={[0, 1.5, 0]}>
                    <cylinderGeometry args={[10, 12, 3, 64]} />
                    <meshStandardMaterial 
                        color="#111111"
                        metalness={0.9}
                        roughness={0.5}
                    />
                </mesh>

                {/* 🔻 SOPORTE CENTRAL */}
                <mesh castShadow position={[0, 5, 0]}>
                    <boxGeometry args={[8, 5, 10]} />
                    <primitive object={realisticMaterial} attach="material" />
                </mesh>

                {/* 🔻 EJES LATERALES */}
                <mesh position={[-5, 5, 0]} castShadow>
                    <cylinderGeometry args={[1, 1, 10, 32]} />
                    <meshStandardMaterial color="#111" metalness={1} roughness={0.3} />
                </mesh>

                <mesh position={[5, 5, 0]} castShadow>
                    <cylinderGeometry args={[1, 1, 10, 32]} />
                    <meshStandardMaterial color="#111" metalness={1} roughness={0.3} />
                </mesh>

                {/* 🔻 CAÑÓN */}
                <group position={[0, 5, 0]} rotation={[0, 0, finalRotationZ]}>

                    {/* 🔸 CUERPO PRINCIPAL */}
                    <mesh position={[0, 10, 0]} castShadow>
                        <cylinderGeometry args={[3.5, 5, 24, 64]} />
                        <primitive object={realisticMaterial} attach="material" />
                    </mesh>

                    {/* 🔸 RECÁMARA */}
                    <mesh position={[0, 0, 0]} castShadow>
                        <sphereGeometry args={[5.2, 32, 32]} />
                        <primitive object={realisticMaterial} attach="material" />
                    </mesh>

                    {/* 🔸 ANILLOS DE REFUERZO */}
                    <mesh position={[0, 6, 0]} castShadow>
                        <torusGeometry args={[3.8, 0.5, 16, 64]} />
                        <meshStandardMaterial 
                            color="#111" 
                            metalness={1} 
                            roughness={0.4} 
                        />
                    </mesh>

                    <mesh position={[0, 15, 0]} castShadow>
                        <torusGeometry args={[3.4, 0.4, 16, 64]} />
                        <meshStandardMaterial 
                            color="#888" 
                            metalness={1} 
                            roughness={0.2} 
                        />
                    </mesh>

                    {/* 🔸 BOCA DEL CAÑÓN */}
                    <mesh position={[0, 22.5, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                        <torusGeometry args={[3.3, 0.6, 16, 64]} />
                        <meshStandardMaterial 
                            color="#aaa" 
                            metalness={1} 
                            roughness={0.2} 
                        />
                    </mesh>

                    {/* 🔸 INTERIOR OSCURO */}
                    <mesh position={[0, 22.7, 0]}>
                        <circleGeometry args={[3, 32]} />
                        <meshBasicMaterial color="#000000" />
                    </mesh>

                </group>
            </group>
        </>
    );
};