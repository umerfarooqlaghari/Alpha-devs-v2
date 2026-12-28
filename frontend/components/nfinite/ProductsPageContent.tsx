"use client";

import { useState } from "react";
import ProductHero from "./ProductHero";
import ProductStats from "./ProductStats";
import WhyAlphaDevs from "./WhyAlphaDevs";
import ProductExplorer, { type Product } from "./ProductExplorer";

export default function ProductsPageContent({ products }: { products: Product[] }) {
    const [activeCategory, setActiveCategory] = useState("All");

    return (
        <div className="bg-white">
            <ProductHero onCategorySelect={setActiveCategory} />
            <div className="bg-white">
                <ProductStats />
                <WhyAlphaDevs />
                <ProductExplorer products={products} activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
            </div>
        </div>
    );
}
