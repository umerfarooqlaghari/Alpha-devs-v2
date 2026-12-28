import type { Point } from './geometry';

/** A worker in side view picking a crate off the floor. The origin is the feet; up is negative y. */
export interface LiftPose {
    knee: Point;
    hip: Point;
    shoulder: Point;
    head: Point;
    hand: Point;
    /** How far the back leans from upright, in degrees. */
    back: number;
}

/** A back bent further than this is flagged. */
export const BACK_LIMIT = 60;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The pose at a point of the lift: down 0 is upright, 1 is at the floor. Good form bends the knees instead of the back. */
export function liftPose(down: number, good: boolean): LiftPose {
    const back = mix(6, good ? 34 : 88, down);
    const lean = (back * Math.PI) / 180;
    const knee = { x: mix(2, good ? 16 : 1, down), y: mix(-35, good ? -31 : -35, down) };
    const hip = { x: mix(0, good ? -19 : -12, down), y: mix(-70, good ? -36 : -69, down) };
    const shoulder = { x: hip.x + 52 * Math.sin(lean), y: hip.y - 52 * Math.cos(lean) };
    const neck = lean * 0.85;
    const head = { x: shoulder.x + 25 * Math.sin(neck), y: shoulder.y - 25 * Math.cos(neck) };
    const hand = { x: mix(28, 42, down), y: mix(-76, -24, down) };
    return { knee, hip, shoulder, head, hand, back };
}
