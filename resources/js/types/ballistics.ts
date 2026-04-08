
export interface PhysicsConfig {
    velocity: number;
    angle: number;
    gravity: number;
    drag: number;
    wind: number;
    dt: number;
}

export interface SimulationState extends PhysicsConfig {
    isFiring: boolean;
    score: number;
}