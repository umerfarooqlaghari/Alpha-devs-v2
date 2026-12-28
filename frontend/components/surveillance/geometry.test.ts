import { describe, expect, it } from 'vitest';
import { inside, scaleAt } from './geometry';

const zone = [
    { x: 430, y: 440 },
    { x: 650, y: 440 },
    { x: 725, y: 585 },
    { x: 385, y: 585 },
];

describe('inside', () => {
    it('flags feet inside the zone and ignores feet outside it', () => {
        expect(inside({ x: 540, y: 520 }, zone)).toBe(true);
        expect(inside({ x: 300, y: 520 }, zone)).toBe(false);
        expect(inside({ x: 540, y: 430 }, zone)).toBe(false);
    });

    it('does not depend on the order the corners were drawn in', () => {
        expect(inside({ x: 540, y: 520 }, [...zone].reverse())).toBe(true);
    });

    it('handles a corner dragged inwards', () => {
        const dented = [zone[0], zone[1], { x: 500, y: 480 }, zone[3]];
        expect(inside({ x: 660, y: 560 }, dented)).toBe(false);
    });
});

describe('scaleAt', () => {
    it('makes people nearer the camera larger', () => {
        expect(scaleAt(560)).toBeGreaterThan(scaleAt(320));
    });
});
