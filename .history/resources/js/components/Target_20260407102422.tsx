// resources/js/components/Target.tsx
import React, { Suspense } from 'react';
import * as THREE from 'three';
import { Text, useTexture, Html } from '@react-three/drei';

interface TargetProps {
    type: 'cube' | 'sphere' | 'cylinder' | 'rect' | 'image';
    position: [number, number, number];
    scoreValue: number;
    imageUrl?: string | null; // Aceptamos nulo o indefinido
    sizeMultiplier?: number;
    imageSizeMultiplier?: number;
}

// 1. Componente auxiliar para cargar la textura de forma segura
const ImageMaterial = ({ url }: { url: string }) => {
    try {
        // useTexture suspende el renderizado hasta que la imagen carga
        const texture = useTexture(url);
        
        // Optimizaciones de textura para Three.js
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.anisotropy = 16;

        return (
            <meshStandardMaterial 
                map={texture} 
                side={THREE.DoubleSide} // Para que se vea por detrás
                metalness={0.2}
                roughness={0.8}
            />
        );
    } catch (error) {
        // Fallback si la textura falla estrepitosamente
        console.error("Error cargando textura:", error);
        return <meshStandardMaterial color="red" wireframe />;
    }
};

export const Target: React.FC<TargetProps> = ({ 
    type, 
    position, 
    scoreValue, 
    imageUrl, 
    sizeMultiplier = 1.0, 
    imageSizeMultiplier = 1.0 
}) => {
    
    // Determinar la URL final. Usamos una imagen de respaldo si no hay imageUrl
    const finalImageUrl = (type === 'image' && imageUrl) 
        ? imageUrl 
        : "https://raw.githubusercontent.com/pmndrs/drei-assets/master/uv_grid_opengl.jpg"; // UV Grid para debug

    const baseColor = type === 'rect' ? "#ff4444" : "#ea580c";

    return (
        <group position={position} rotation={[0, -Math.PI / 2, 0]}>
            <mesh castShadow receiveShadow>
                {/* 2. GEOMETRÍAS DINÁMICAS */}
                {type === 'cube' && <boxGeometry args={[4 * sizeMultiplier, 4 * sizeMultiplier, 4 * sizeMultiplier]} />}
                {type === 'sphere' && <sphereGeometry args={[2.5 * sizeMultiplier, 32, 32]} />}
                {type === 'cylinder' && <cylinderGeometry args={[2 * sizeMultiplier, 2 * sizeMultiplier, 8 * sizeMultiplier, 32]} />}
                {type === 'rect' && <boxGeometry args={[2 * sizeMultiplier, 12 * sizeMultiplier, 2 * sizeMultiplier]} />}
                
                {/* Para imágenes usamos un bloque delgado (box) para que reciba sombras */}
                {type === 'image' && <boxGeometry args={[10 * imageSizeMultiplier, 10 * imageSizeMultiplier, 0.5]} />}

                {/* 3. LÓGICA DE MATERIALES BLINDADA CON SUSPENSE */}
                {type === 'image' ? (
                    // Suspense es obligatorio aquí para evitar la pantalla negra
                    <Suspense fallback={
                        <meshStandardMaterial color="#222" wireframe /> // Placeholder mientras carga
                    }>
                        <ImageMaterial url={finalImageUrl} />
                    </Suspense>
                ) : (
                    <meshStandardMaterial 
                        color={baseColor} 
                        metalness={0.7}
                        roughness={0.2}
                        transparent
                        opacity={0.95}
                    />
                )}
            </mesh>

            {/* TEXTO INDICADOR DE PUNTOS */}
            <Text
                position={[0, type === 'rect' ? 8 * sizeMultiplier : 7 * (type === 'image' ? imageSizeMultiplier : sizeMultiplier), 0]}
                fontSize={1.2 * (type === 'image' ? imageSizeMultiplier : sizeMultiplier)}
                color="#f97316"
                anchorY="bottom"
                fontWeight="bold"
            >
                {scoreValue} PTS
            </Text>

            {/* SOMBRA EN EL SUELO */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -position[1] + 0.1, 0]}>
                <circleGeometry args={[type === 'image' ? 5 * imageSizeMultiplier : 3 * sizeMultiplier, 32]} />
                <meshBasicMaterial color="#000000" transparent opacity={0.3} />
            </mesh>
        </group>
    );
};