export interface Point {
    x: number;
    y: number;
}

/** Ray casting: is the point inside the polygon? Works for any simple polygon, whichever way it is wound. */
export function inside(p: Point, polygon: Point[]): boolean {
    let hit = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const a = polygon[i];
        const b = polygon[j];
        if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) hit = !hit;
    }
    return hit;
}

/** How large a person appears when standing at height y of the camera view. */
export const scaleAt = (y: number) => 0.52 + ((y - 250) / 370) * 0.72;
