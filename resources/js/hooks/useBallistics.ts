// resources/js/Hooks/useBallistics.ts
import { useState, useCallback } from 'react';
import { PhysicsConfig, SimulationState } from '../types/ballistics';
import * as THREE from 'three';

export const useBallistics = () => {
    const [state, setState] = useState<SimulationState>({
        velocity: 120,
        angle: 45,
        gravity: 9.81,
        drag: 0.01,
        wind: 2.0,
        dt: 0.1,
        isFiring: false,
        score: 0
    });

    const calculateTrajectory = useCallback((): THREE.Vector3[] => {
        const points: THREE.Vector3[] = [];
        let { velocity, angle, gravity, drag, wind, dt } = state;
        
        let vx = velocity * Math.cos(angle * Math.PI / 180);
        let vy = velocity * Math.sin(angle * Math.PI / 180);
        let px = -450; 
        let py = 35;

        for (let i = 0; i < 300; i++) {
            points.push(new THREE.Vector3(px, py, 0));
            vx += wind * dt;
            vy -= gravity * dt;
            vx *= (1 - drag);
            vy *= (1 - drag);
            px += vx;
            py += vy;
            if (py < -5) break;
        }
        return points;
    }, [state]);

    return { state, setState, calculateTrajectory };
};