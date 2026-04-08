// resources/js/components/Target.tsx
import React, { Suspense } from 'react';
import * as THREE from 'three';
import { Text, useTexture } from '@react-three/drei';

interface TargetProps {
    type: 'cube' | 'sphere' | 'cylinder' | 'rect' | 'image';
    position: [number, number, number];
    scoreValue: number;
    imageUrl?: string | null;
    sizeMultiplier?: number;
    imageSizeMultiplier?: number;
}

// 1. Componente auxiliar para cargar la textura de forma segura
const ImageMaterial = ({ url }: { url: string }) => {
    try {
        const texture = useTexture(url);
        
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.anisotropy = 16;
        // Aseguramos que el color sea correcto en el espacio de color de Three.js
        texture.colorSpace = THREE.SRGBColorSpace;

        return (
            <meshStandardMaterial 
                map={texture} 
                side={THREE.DoubleSide} 
                metalness={0.2}
                roughness={0.8}
            />
        );
    } catch (error) {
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
    
    // URL de respaldo si falla la imagen del usuario
    const finalImageUrl = (type === 'image' && imageUrl) 
        ? imageUrl 
        : "https://raw.githubusercontent.com/pmndrs/drei-assets/master/uv_grid_opengl.jpg";

    const baseColor = type === 'rect' ? "#ff4444" : "#ea580c";

    return (
        <group 
            position={position} 
            // 🔥 CLAVE: lookAt(0, position[1], 0) hace que el objetivo gire sobre su eje Y
            // para estar siempre de frente al cañón (ubicado en 0,0,0).
            onUpdate={(self) => self.lookAt(0, position[1], 0)}
        >
            <mesh castShadow receiveShadow>
                {/* 2. GEOMETRÍAS DINÁMICAS */}
                {type === 'cube' && <boxGeometry args={[4 * sizeMultiplier, 4 * sizeMultiplier, 4 * sizeMultiplier]} />}
                {type === 'sphere' && <sphereGeometry args={[2.5 * sizeMultiplier, 32, 32]} />}
                {type === 'cylinder' && <cylinderGeometry args={[2 * sizeMultiplier, 2 * sizeMultiplier, 8 * sizeMultiplier, 32]} />}
                {type === 'rect' && <boxGeometry args={[2 * sizeMultiplier, 12 * sizeMultiplier, 2 * sizeMultiplier]} />}
                
                {/* Para imágenes usamos un panel delgado (espesor 0.1) */}
                {type === 'image' && <boxGeometry args={[10 * imageSizeMultiplier, 10 * imageSizeMultiplier, 0.1]} />}

                {/* 3. LÓGICA DE MATERIALES */}
                {type === 'image' ? (
                    <Suspense fallback={<meshStandardMaterial color="#222" wireframe />}>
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

            {/* TEXTO INDICADOR DE PUNTOS (Se posiciona según la altura de la figura) */}
            <Text
                position={[
                    0, 
                    type === 'rect' 
                        ? 8 * sizeMultiplier 
                        : 7 * (type === 'image' ? imageSizeMultiplier : sizeMultiplier), 
                    0
                ]}
                fontSize={1.2 * (type === 'image' ? imageSizeMultiplier : sizeMultiplier)}
                color="#f97316"
                anchorY="bottom"
                fontWeight="bold"
            >
                {scoreValue} PTS
            </Text>

            {/* SOMBRA EN EL SUELO (Referenciada a la posición absoluta del suelo) */}
            {/* Como el grupo está en 'position', bajamos la sombra hasta Y=0 */}
            <mesh 
                rotation={[-Math.PI / 2, 0, 0]} 
                position={[0, -position[1] + 0.1, 0]}
            >
                <circleGeometry args={[type === 'image' ? 5 * imageSizeMultiplier : 3 * sizeMultiplier, 32]} />
                <meshBasicMaterial color="#000000" transparent opacity={0.3} />
            </mesh>
        </group>
    );
};