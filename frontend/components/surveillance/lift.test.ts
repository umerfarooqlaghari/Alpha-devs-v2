import { describe, expect, it } from 'vitest';
import { BACK_LIMIT, liftPose } from './lift';

describe('liftPose', () => {
    it('flags a lift from the back but not one from the knees', () => {
        expect(liftPose(1, false).back).toBeGreaterThan(BACK_LIMIT);
        expect(liftPose(1, true).back).toBeLessThan(BACK_LIMIT);
    });

    it('stands up straight at the top of either lift', () => {
        expect(liftPose(0, false)).toEqual(liftPose(0, true));
        expect(liftPose(0, true).back).toBeLessThan(10);
    });

    it('reaches the crate on the floor either way', () => {
        expect(liftPose(1, false).hand).toEqual(liftPose(1, true).hand);
    });
});
