"use client";

import { useState } from "react";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { Product } from "../services/queries";
import { useCartStore } from "../stores/useCartStore";
import { useWishlistStore } from "../stores/useWishlistStore";
import Link from "next/link";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const addItem = useCartStore((state) => state.addItem);
  const { toggleItem, hasItem } = useWishlistStore();

  const isFavorite = hasItem(product.id);

  // Divide as imagens
  const images = product.images.split(",");
  const mainImage = images[0];
  const hoverImage = images[1] || images[0]; // Segunda imagem como fallback para a primeira

  const activePrice = product.promotionalPrice ?? product.price;
  const originalPrice = product.promotionalPrice ? product.price : null;
  
  // Parcelamento em 6x
  const installmentPrice = activePrice / 6;

  // Tamanhos e cores disponíveis
  const availableSizes = product.sizes.split(",")[0] || "U";
  const availableColors = product.colors.split(",")[0] || "Única";

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product, 1, availableSizes, availableColors);
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleItem(product);
  };

  // Formata o slug a partir do nome
  const slug = product.name.toLowerCase().replace(/\s+/g, "-");

  return (
    <div
      className="group relative flex flex-col bg-card rounded-[18px] border border-brand-border overflow-hidden transition-all duration-300 hover:shadow-lg"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image & Hover Action */}
      <Link href={`/product/${slug}`} className="relative aspect-[3/4] overflow-hidden bg-background-sec block">
        <img
          src={isHovered ? hoverImage : mainImage}
          alt={product.name}
          className="object-cover w-full h-full transition-all duration-700 scale-100 group-hover:scale-105"
        />

        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-1 z-10">
          {originalPrice && (
            <span className="bg-brand-rose text-white text-[9px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-sm">
              Promoção
            </span>
          )}
          {product.stock <= 5 && product.stock > 0 && (
            <span className="bg-brand-gold text-white text-[9px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-sm">
              Últimas Peças
            </span>
          )}
          {product.stock === 0 && (
            <span className="bg-brand-grey text-white text-[9px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-sm">
              Esgotado
            </span>
          )}
        </div>

        {/* Wishlist Trigger */}
        <button
          onClick={handleToggleFavorite}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white/70 hover:bg-white text-foreground flex items-center justify-center transition-all hover:scale-110 active:scale-95 shadow-sm"
        >
          <Heart className={`w-4 h-4 transition-colors ${isFavorite ? "fill-brand-rose text-brand-rose" : "text-brand-black"}`} />
        </button>

        {/* Add to Cart Button (Hover overlay) */}
        <div className="absolute inset-x-4 bottom-4 transition-all duration-300 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 z-10">
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="w-full bg-white/95 hover:bg-brand-rose hover:text-white text-brand-black py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Adicionar Sacola
          </button>
        </div>
      </Link>

      {/* Info Section */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-2">
        <div className="space-y-1">
          <span className="text-[10px] text-brand-grey tracking-wider uppercase font-semibold">
            {product.categoryName}
          </span>
          <Link href={`/product/${slug}`} className="block">
            <h3 className="font-playfair text-sm font-medium text-brand-black hover:text-brand-rose transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>

          {/* Rating */}
          <div className="flex items-center gap-1">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-current stroke-current" />
              ))}
            </div>
            <span className="text-[10px] text-brand-grey font-medium">(5.0)</span>
          </div>
        </div>

        {/* Price & Installments */}
        <div className="pt-2 border-t border-brand-border/40 flex justify-between items-baseline">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-brand-black">
                R$ {activePrice.toFixed(2)}
              </span>
              {originalPrice && (
                <span className="text-xs text-brand-grey line-through">
                  R$ {originalPrice.toFixed(2)}
                </span>
              )}
            </div>
            <p className="text-[10px] text-brand-grey">
              6x de R$ {installmentPrice.toFixed(2)} sem juros
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
