"use client";

import React, { useState } from "react";
import { useProduct, useProducts } from "@/services/queries";
import { useCartStore } from "@/stores/useCartStore";
import { useWishlistStore } from "@/stores/useWishlistStore";
import { Heart, ShoppingBag, Ruler, Star, Check, ChevronRight } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function ProductPage({ params }: PageProps) {
  const { slug } = React.use(params);
  const router = useRouter();

  const { data: product, isLoading: productLoading, error: productError } = useProduct(slug);
  
  // Busca relacionados usando a mesma categoria se disponível
  const { data: relatedProducts } = useProducts({
    categorySlug: product?.categoryName.toLowerCase(),
  });

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  const addItem = useCartStore((state) => state.addItem);
  const { toggleItem, hasItem } = useWishlistStore();

  if (productLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[70vh]">
        <div className="w-10 h-10 border-4 border-brand-rose border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (productError || !product) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-4 min-h-[70vh]">
        <h2 className="text-2xl font-playfair font-semibold text-brand-black">Produto não encontrado</h2>
        <p className="text-sm text-brand-grey max-w-sm">
          Desculpe, o produto que você está procurando não existe ou foi removido.
        </p>
        <Link href="/" className="bg-brand-rose text-white px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider">
          Voltar para Home
        </Link>
      </div>
    );
  }

  const isFavorite = hasItem(product.id);
  const images = product.images.split(",");
  const colors = product.colors.split(",");
  const sizes = product.sizes.split(",");

  const activePrice = product.promotionalPrice ?? product.price;
  const originalPrice = product.promotionalPrice ? product.price : null;

  // Auto seletores padrão se não houver clique
  const defaultSize = selectedSize || sizes[0];
  const defaultColor = selectedColor || colors[0];

  const handleAddToCart = () => {
    addItem(product, quantity, defaultSize, defaultColor);
    alert("Produto adicionado à sua sacola!");
  };

  const handleBuyNow = () => {
    addItem(product, quantity, defaultSize, defaultColor);
    router.push("/checkout");
  };

  const filteredRelated = relatedProducts?.filter((p) => p.id !== product.id).slice(0, 4) || [];

  return (
    <div className="flex-1 bg-background pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6 space-y-16">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-brand-grey font-medium uppercase tracking-wider">
          <Link href="/" className="hover:text-brand-rose">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 text-brand-beige" />
          <span className="hover:text-brand-rose cursor-pointer">{product.categoryName}</span>
          <ChevronRight className="w-3.5 h-3.5 text-brand-beige" />
          <span className="text-brand-black font-semibold truncate max-w-xs">{product.name}</span>
        </div>

        {/* Zara-Style Layout */}
        <div className="flex flex-col lg:flex-row gap-12 items-start">
          {/* Left Column: Huge Images Vertical List */}
          <div className="w-full lg:w-[60%] flex flex-col gap-6">
            {images.map((imgSrc, idx) => (
              <div
                key={idx}
                className="relative aspect-[3/4] w-full rounded-[18px] overflow-hidden bg-background-sec border border-brand-border"
              >
                <img
                  src={imgSrc}
                  alt={`${product.name} - Imagem ${idx + 1}`}
                  className="object-cover w-full h-full hover:scale-105 transition-transform duration-700"
                />
              </div>
            ))}
          </div>

          {/* Right Column: Fixed/Sticky Details Panel */}
          <div className="w-full lg:w-[40%] lg:sticky lg:top-24 space-y-8 p-6 bg-card rounded-[18px] border border-brand-border shadow-sm">
            {/* Header info */}
            <div className="space-y-3">
              <span className="text-xs text-brand-rose tracking-[0.2em] uppercase font-bold">
                {product.categoryName}
              </span>
              <h1 className="text-3xl font-playfair font-semibold text-brand-black leading-tight">
                {product.name}
              </h1>
              <div className="flex items-center gap-1.5">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <span className="text-xs text-brand-grey font-medium">(5.0 baseado em avaliações)</span>
              </div>
            </div>

            {/* Price */}
            <div className="pt-4 border-t border-brand-border flex items-baseline gap-3">
              <span className="text-2xl font-bold text-brand-black">
                R$ {activePrice.toFixed(2)}
              </span>
              {originalPrice && (
                <span className="text-sm text-brand-grey line-through">
                  R$ {originalPrice.toFixed(2)}
                </span>
              )}
            </div>

            {/* Seletores de Cores */}
            <div className="space-y-3">
              <span className="text-xs font-semibold tracking-wider text-brand-black uppercase">
                Cor: {defaultColor}
              </span>
              <div className="flex gap-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`relative w-8 h-8 rounded-full border flex items-center justify-center transition-all ${
                      defaultColor === color
                        ? "border-brand-rose bg-brand-rose/10 scale-105"
                        : "border-brand-border hover:border-brand-grey"
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full border border-brand-border"
                      style={{
                        backgroundColor:
                          color.toLowerCase() === "bege"
                            ? "#E8DCCF"
                            : color.toLowerCase() === "rosa" || color.toLowerCase() === "rosé"
                            ? "#D79AA5"
                            : color.toLowerCase() === "preto"
                            ? "#111111"
                            : "#FAF8F5",
                      }}
                    />
                    {defaultColor === color && (
                      <Check className="absolute w-3 h-3 text-white mix-blend-difference" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Seletores de Tamanhos */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold tracking-wider text-brand-black uppercase">
                  Tamanho: {defaultSize}
                </span>
                <button
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="text-xs text-brand-grey hover:text-brand-rose transition-colors flex items-center gap-1"
                >
                  <Ruler className="w-4 h-4" /> Tabela de Medidas
                </button>
              </div>
              <div className="flex gap-3">
                {sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`w-12 h-12 rounded-full border flex items-center justify-center font-semibold text-xs tracking-wider uppercase transition-all ${
                      defaultSize === size
                        ? "bg-brand-rose text-white border-brand-rose shadow-md scale-105"
                        : "bg-white text-brand-grey border-brand-border hover:border-brand-grey"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantidade */}
            <div className="space-y-3 pt-2">
              <span className="text-xs font-semibold tracking-wider text-brand-black uppercase">
                Quantidade
              </span>
              <div className="flex items-center border border-brand-border rounded-full w-28 px-3 py-1.5 bg-white">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-2 text-brand-grey hover:text-brand-black font-semibold text-sm"
                >
                  -
                </button>
                <span className="flex-1 text-center text-xs font-bold">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-2 text-brand-grey hover:text-brand-black font-semibold text-sm"
                >
                  +
                </button>
              </div>
            </div>

            {/* Ações principais de Compra */}
            <div className="pt-6 border-t border-brand-border space-y-3">
              <div className="flex gap-4">
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                  className="flex-1 bg-white hover:bg-brand-beige border border-brand-rose text-brand-rose py-4 rounded-full font-semibold transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
                >
                  <ShoppingBag className="w-4 h-4" /> Sacola de Compras
                </button>
                <button
                  onClick={() => toggleItem(product)}
                  className="w-14 h-14 rounded-full border border-brand-border bg-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-sm"
                >
                  <Heart className={`w-5 h-5 ${isFavorite ? "fill-brand-rose text-brand-rose" : "text-brand-black"}`} />
                </button>
              </div>
              <button
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                className="w-full bg-brand-rose hover:bg-brand-rose-dark text-white py-4 rounded-full font-semibold transition-colors uppercase tracking-widest text-xs shadow-md"
              >
                Comprar Agora
              </button>
            </div>

            {/* Detalhes de Acabamento & Detalhes */}
            <div className="space-y-4 pt-6 border-t border-brand-border">
              <div className="space-y-2">
                <h4 className="font-playfair text-sm font-semibold text-brand-black">Sobre a Peça</h4>
                <p className="text-xs text-brand-grey leading-relaxed">
                  {product.description || "Esta peça exclusiva é manufaturada com matérias-primas nobres, trazendo conforto impecável e o caimento característico da alta costura."}
                </p>
              </div>
              <div className="text-[10px] text-brand-grey space-y-1 font-medium tracking-wide">
                <div>✦ Referência SKU: {product.sku}</div>
                <div>✦ Disponibilidade: Em estoque (Envio imediato)</div>
                <div>✦ Composição: 100% Fibra Premium</div>
              </div>
            </div>
          </div>
        </div>

        {/* Recomendações Relacionados */}
        {filteredRelated.length > 0 && (
          <div className="space-y-8 pt-12 border-t border-brand-border">
            <h3 className="font-playfair text-2xl font-semibold text-brand-black text-center lg:text-left">
              Quem comprou também gostou
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredRelated.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal Tabela de Medidas */}
      {isSizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40" onClick={() => setIsSizeGuideOpen(false)} />
          <div className="bg-card w-full max-w-lg rounded-2xl p-8 shadow-2xl relative z-10 space-y-6">
            <button
              onClick={() => setIsSizeGuideOpen(false)}
              className="absolute top-4 right-4 p-1 hover:bg-background-sec rounded-full"
            >
              <Check className="w-5 h-5 text-brand-grey" />
            </button>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-playfair font-semibold">Tabela de Medidas Corporais</h3>
              <p className="text-xs text-brand-grey">Compare suas medidas para encontrar o caimento perfeito.</p>
            </div>
            <table className="w-full text-xs text-left border-collapse border border-brand-border">
              <thead>
                <tr className="bg-background-sec text-brand-black uppercase font-bold tracking-wider">
                  <th className="p-3 border border-brand-border">Tamanho</th>
                  <th className="p-3 border border-brand-border">Busto (cm)</th>
                  <th className="p-3 border border-brand-border">Cintura (cm)</th>
                  <th className="p-3 border border-brand-border">Quadril (cm)</th>
                </tr>
              </thead>
              <tbody className="text-brand-grey">
                <tr className="border-b border-brand-border">
                  <td className="p-3 border border-brand-border font-semibold text-brand-black">P (38)</td>
                  <td className="p-3 border border-brand-border">86 - 90</td>
                  <td className="p-3 border border-brand-border">68 - 72</td>
                  <td className="p-3 border border-brand-border">96 - 100</td>
                </tr>
                <tr className="border-b border-brand-border">
                  <td className="p-3 border border-brand-border font-semibold text-brand-black">M (40)</td>
                  <td className="p-3 border border-brand-border">91 - 95</td>
                  <td className="p-3 border border-brand-border">73 - 77</td>
                  <td className="p-3 border border-brand-border">101 - 105</td>
                </tr>
                <tr className="border-b border-brand-border">
                  <td className="p-3 border border-brand-border font-semibold text-brand-black">G (42)</td>
                  <td className="p-3 border border-brand-border">96 - 100</td>
                  <td className="p-3 border border-brand-border">78 - 82</td>
                  <td className="p-3 border border-brand-border">106 - 110</td>
                </tr>
                <tr className="border-b border-brand-border">
                  <td className="p-3 border border-brand-border font-semibold text-brand-black">GG (44)</td>
                  <td className="p-3 border border-brand-border">101 - 106</td>
                  <td className="p-3 border border-brand-border">83 - 88</td>
                  <td className="p-3 border border-brand-border">111 - 116</td>
                </tr>
              </tbody>
            </table>
            <div className="text-[10px] text-brand-grey text-center">
              * As medidas podem variar levemente de acordo com a modelagem do tecido.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
