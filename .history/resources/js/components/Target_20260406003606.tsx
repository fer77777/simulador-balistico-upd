// resources/js/components/Target.tsx
// @ts-nocheck
import React, { useState, useMemo } from 'react';
import { Text, useTexture } from '@react-three/drei';

interface TargetProps {
    type: 'cube' | 'sphere' | 'cylinder' | 'rect' | 'image';
    position: [number, number, number];
    scoreValue: number;
    imageUrl?: string;
    // --- NUEVAS PROPS DE TAMAÑO ---
    sizeMultiplier?: number;    // Para figuras geométricas (0.5 to 3.0)
    imageSizeMultiplier?: number; // Para el panel de imagen (0.5 to 3.0)
}

export const Target: React.FC<TargetProps> = ({ 
    type, 
    position, 
    scoreValue, 
    imageUrl,
    // --- Valores por defecto ---
    sizeMultiplier = 1.0, 
    imageSizeMultiplier = 1.0 
}) => {
    const [isHit, setIsHit] = useState(false);
    
    // CORRECCIÓN: Usamos una textura de respaldo más confiable
    // La anterior (Wiki) a veces bloqueaba acceso externo.
    const fallbackTexture = "https://raw.githubusercontent.com/pmndrs/drei-assets/master/uv_grid_opengl.jpg";
    const textureToLoad = type === 'image' && imageUrl ? imageUrl : fallbackTexture;
    
    // Intentamos cargar la textura asíncronamente
    // Esto es lo que causaba la pantalla blanca si no había Suspense
    const userPhoto = useTexture(textureToLoad);

    // Colores base alineados con tu UI (Naranja UPDS)
    const baseColor = type === 'rect' ? "#ff4444" : "#ea580c";

    // --- CÁLCULO DE TAMAÑOS DINÁMICOS ---
    // Multiplicamos los tamaños base que tenías por el multiplicador
    const targetGeometryArgs = useMemo(() => {
        switch (type) {
            case 'cube':
                return [4 * sizeMultiplier, 4 * sizeMultiplier, 4 * sizeMultiplier];
            case 'sphere':
                return [2.5 * sizeMultiplier, 32, 32]; // radio, segmentos
            case 'cylinder':
                return [2 * sizeMultiplier, 2 * sizeMultiplier, 8 * sizeMultiplier, 32];
            case 'rect':
                return [2 * sizeMultiplier, 12 * sizeMultiplier, 2 * sizeMultiplier];
            case 'image':
                // Para la imagen, escalamos la base de 8x8 y mantenemos un grosor fino
                return [8 * imageSizeMultiplier, 8 * imageSizeMultiplier, 0.2];
            default:
                return [1, 1, 1];
        }
    }, [type, sizeMultiplier, imageSizeMultiplier]);

    // Determinar el tamaño de la sombra según el tamaño real
    const getShadowSize = () => {
        if (type === 'image') return 4 * imageSizeMultiplier;
        if (type === 'rect') return 2 * sizeMultiplier;
        return 3 * sizeMultiplier;
    };

    return (
        // Rotamos el grupo base 90 grados en Y (Math.PI / 2) 
        // para que la cara frontal de las figuras mire hacia el cañón.
        <group position={position} rotation={[0, -Math.PI / 2, 0]}>
            {/* FIGURA GEOMÉTRICA */}
            <mesh castShadow receiveShadow>
                {/* Geometrías con argumentos dinámicos */}
                {type === 'cube' && <boxGeometry args={targetGeometryArgs} />}
                {type === 'sphere' && <sphereGeometry args={targetGeometryArgs} />}
                {type === 'cylinder' && <cylinderGeometry args={targetGeometryArgs} />}
                {type === 'rect' && <boxGeometry args={targetGeometryArgs} />}
                {type === 'image' && <boxGeometry args={targetGeometryArgs} />}

                {/* Material */}
                {type === 'image' ? (
                    <meshStandardMaterial 
                        map={userPhoto} 
                        emissive={isHit ? "#ffffff" : "#000000"} 
                        emissiveIntensity={isHit ? 0.8 : 0}
                    />
                ) : (
                    <meshStandardMaterial 
                        color={isHit ? "#ffffff" : baseColor} 
                        metalness={0.7}
                        roughness={0.2}
                        transparent
                        opacity={0.95}
                    />
                )}
            </mesh>

            {/* TEXTO DE PUNTUACIÓN */}
            <Text
                // Ajustar altura según figura y escala para que el texto no se superponga
                position={[
                    0, 
                    type === 'rect' ? 8 * sizeMultiplier + 0.5 : 6 * sizeMultiplier + 0.5, 
                    0
                ]}
                fontSize={1.2 * sizeMultiplier} // Escalar el texto también
                color={isHit ? "#ffffff" : "#f97316"}
                anchorY="bottom"
            >
                {scoreValue} PTS
            </Text>

            {/* Sombra proyectada en el suelo (Referencia) */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -position[1] + 0.05, 0]}>
                <circleGeometry args={[getShadowSize(), 32]} />
                <meshBasicMaterial color="#000000" transparent opacity={0.3} />
            </mesh>
        </group>
    );
};