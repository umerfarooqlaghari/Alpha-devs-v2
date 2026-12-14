import { describe, expect, it } from "vitest";
import { canOptimize } from "./image";

describe("canOptimize", () => {
    it("allows local files and allowlisted hosts", () => {
        expect(canOptimize("/cv.jpg")).toBe(true);
        expect(canOptimize("https://images.unsplash.com/photo-1?w=100")).toBe(true);
        expect(canOptimize("https://bucket.s3.us-east-1.amazonaws.com/a.png")).toBe(true);
        expect(canOptimize("https://res.cloudinary.com/demo/image/upload/a.jpg")).toBe(true);
    });

    it("skips unknown hosts, SVG, GIF and empty values", () => {
        expect(canOptimize("https://example.com/a.jpg")).toBe(false);
        expect(canOptimize("//cdn.example.com/a.jpg")).toBe(false);
        expect(canOptimize("http://images.unsplash.com/a.jpg")).toBe(false);
        expect(canOptimize("/logo.svg")).toBe(false);
        expect(canOptimize("https://res.cloudinary.com/x/anim.gif?v=1")).toBe(false);
        expect(canOptimize("")).toBe(false);
        expect(canOptimize(undefined)).toBe(false);
        expect(canOptimize("not a url")).toBe(false);
    });
});
