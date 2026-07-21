"use client";

import { useEffect, useState } from "react";
import HeroSlider from "@/components/HeroSlider";
import ProductCard from "@/components/ProductCard";
import { useProducts, useCategories } from "@/services/queries";
import { ShieldCheck, Truck, RotateCcw, CreditCard, Sparkles, Instagram, Star } from "lucide-react";
import Link from "next/link";

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [sortBy, setSortBy] = useState<string>("novidades");

  // React Query para produtos e categorias
  const { data: products, isLoading: productsLoading } = useProducts({
    categorySlug: selectedCategory || undefined,
    minPrice,
    maxPrice,
    sortBy,
  });

  const { data: categories } = useCategories();

  // Escuta alteração de categoria pela URL (hash ou query param do menu)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      const search = window.location.search;
      
      if (search.includes("category=")) {
        const cat = search.split("category=")[1]?.split("&")[0];
        setSelectedCategory(cat || "");
      } else if (hash === "#catalogo") {
        // Rola até o catálogo
        document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    // Executa no load
    handleHashChange();

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // Benefícios
  const benefits = [
    {
      icon: <Truck className="w-6 h-6 text-brand-rose" />,
      title: "Frete Cortesia",
      desc: "Frete grátis para compras acima de R$ 1.000,00",
    },
    {
      icon: <RotateCcw className="w-6 h-6 text-brand-rose" />,
      title: "Troca Sem Burocracia",
      desc: "Primeira troca grátis em até 30 dias após a entrega",
    },
    {
      icon: <CreditCard className="w-6 h-6 text-brand-rose" />,
      title: "Parcelamento Premium",
      desc: "Pague em até 6x sem juros no cartão de crédito",
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-brand-rose" />,
      title: "Compra 100% Segura",
      desc: "Criptografia avançada em todo o fluxo de checkout",
    },
  ];

  // Imagens locais/mockadas de categorias para a grade
  const categoryImages: Record<string, string> = {
    vestidos: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500&auto=format&fit=crop",
    blusas: "https://images.unsplash.com/photo-1548624149-f7b2e650d53f?w=500&auto=format&fit=crop",
    calcas: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=500&auto=format&fit=crop",
    conjuntos: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&auto=format&fit=crop",
    blazers: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500&auto=format&fit=crop",
    casacos: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=500&auto=format&fit=crop",
    acessorios: "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?w=500&auto=format&fit=crop",
    semijoias: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500&auto=format&fit=crop",
  };

  // Depoimentos
  const testimonials = [
    {
      name: "Mariana Silva",
      rating: 5,
      comment: "A qualidade das peças de alfaiataria é inacreditável. O caimento do blazer ficou perfeito, parece sob medida!",
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop",
    },
    {
      name: "Helena Rocha",
      rating: 5,
      comment: "O vestido é simplesmente deslumbrante. Chegou super rápido e embalado de um jeito muito cheiroso e delicado.",
      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop",
    },
    {
      name: "Beatriz M.",
      rating: 5,
      comment: "Fiz minha primeira compra e ganhei cashback ótimo! O suporte no WhatsApp me tirou todas as dúvidas sobre medidas.",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop",
    },
  ];

  return (
    <div className="flex-1 flex flex-col pt-20">
      {/* 1. Hero Section */}
      <HeroSlider />

      {/* 2. Benefícios */}
      <section className="bg-white border-b border-brand-border py-12">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {benefits.map((b, i) => (
            <div key={i} className="flex gap-4 items-start">
              <div className="p-3 bg-background-sec rounded-full">{b.icon}</div>
              <div>
                <h4 className="font-playfair text-sm font-semibold text-brand-black">{b.title}</h4>
                <p className="text-xs text-brand-grey leading-relaxed mt-1">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Categorias Grade */}
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-2">
            <span className="text-[10px] tracking-[0.3em] font-semibold text-brand-rose uppercase">
              Curadoria Exclusiva
            </span>
            <h2 className="text-3xl font-playfair font-semibold text-brand-black">Comprar por Categoria</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories?.map((cat) => (
              <div
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="group relative aspect-[4/5] rounded-[18px] overflow-hidden cursor-pointer shadow-sm hover:shadow-md transition-all duration-300"
              >
                <img
                  src={categoryImages[cat.slug] || "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=500"}
                  alt={cat.name}
                  className="object-cover w-full h-full scale-100 group-hover:scale-105 transition-all duration-500"
                />
                <div className="absolute inset-0 bg-black/25 group-hover:bg-black/35 transition-colors" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-white font-playfair font-semibold text-base sm:text-lg tracking-wider group-hover:underline">
                    {cat.name}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Catálogo / Lançamentos */}
      <section id="catalogo" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-brand-border pb-6">
            <div className="space-y-2">
              <span className="text-[10px] tracking-[0.3em] font-semibold text-brand-rose uppercase">
                Coleção Primavera
              </span>
              <h2 className="text-3xl font-playfair font-semibold text-brand-black">Nossos Lançamentos</h2>
            </div>

            {/* Filtro simples e Ordenação */}
            <div className="flex flex-wrap gap-4 w-full md:w-auto">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-background-sec border border-brand-border rounded-full px-4 py-2 text-xs font-semibold focus:outline-none focus:border-brand-rose"
              >
                <option value="">Todas as Categorias</option>
                {categories?.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-background-sec border border-brand-border rounded-full px-4 py-2 text-xs font-semibold focus:outline-none focus:border-brand-rose"
              >
                <option value="novidades">Lançamentos</option>
                <option value="preco-crescente">Preço: Menor ao Maior</option>
                <option value="preco-decrescente">Preço: Maior ao Menor</option>
              </select>
            </div>
          </div>

          {/* Produtos Loading ou Grid */}
          {productsLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="aspect-[3/4] bg-background-sec animate-pulse rounded-[18px]" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {products && products.length > 0 ? (
                products.map((p) => <ProductCard key={p.id} product={p} />)
              ) : (
                <div className="col-span-full py-12 text-center text-brand-grey font-medium">
                  Nenhum produto encontrado nesta categoria.
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 5. Seção Premium (Banner Editorial) */}
      <section className="relative w-full h-[60vh] bg-black overflow-hidden flex items-center justify-center text-center">
        <img
          src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1600&auto=format&fit=crop"
          alt="Premium Editorial"
          className="absolute inset-0 w-full h-full object-cover opacity-50 saturate-[1.1]"
        />
        <div className="relative z-10 px-6 max-w-xl space-y-6">
          <span className="text-[10px] tracking-[0.3em] font-semibold text-brand-rose uppercase">
            Sartorial Luxo
          </span>
          <h2 className="text-4xl sm:text-5xl font-playfair font-medium text-white leading-tight">
            Elegância em cada detalhe.
          </h2>
          <p className="text-sm text-white/80 leading-relaxed max-w-md mx-auto">
            Design atemporal, matérias-primas nobres e acabamentos manuais criados para a mulher contemporânea.
          </p>
          <a
            href="#catalogo"
            className="inline-block bg-white hover:bg-brand-rose hover:text-white text-brand-black px-8 py-3.5 rounded-full text-xs font-semibold uppercase tracking-widest transition-all shadow-lg"
          >
            Conhecer Coleção
          </a>
        </div>
      </section>

      {/* 6. Programa de Fidelidade */}
      <section className="py-20 bg-background-sec">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-[10px] tracking-[0.3em] font-semibold text-brand-rose uppercase flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-brand-gold" />
              Clube Aura Fidelidade
            </span>
            <h2 className="text-3xl font-playfair font-semibold text-brand-black leading-snug">
              Ganhe Cashback em todas as suas compras
            </h2>
            <p className="text-sm text-brand-grey leading-relaxed">
              Como membro de nossa comunidade premium, cada pedido que você realiza acumula pontos de cashback reais para serem usados como desconto nas próximas coleções.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-xl border border-brand-border">
                <span className="text-xs text-brand-grey uppercase font-bold">Bronze</span>
                <p className="text-2xl font-playfair font-semibold text-brand-black mt-1">1%</p>
                <span className="text-[10px] text-brand-grey mt-0.5 block">Nível Inicial</span>
              </div>
              <div className="bg-white p-4 rounded-xl border border-brand-border">
                <span className="text-xs text-brand-grey uppercase font-bold">Silver</span>
                <p className="text-2xl font-playfair font-semibold text-brand-black mt-1">3%</p>
                <span className="text-[10px] text-brand-grey mt-0.5 block">Acima de R$ 2.000</span>
              </div>
              <div className="bg-white p-4 rounded-xl border border-brand-border">
                <span className="text-xs text-brand-grey uppercase font-bold text-brand-gold">Gold</span>
                <p className="text-2xl font-playfair font-semibold text-brand-black mt-1">5%</p>
                <span className="text-[10px] text-brand-grey mt-0.5 block">Acima de R$ 5.000</span>
              </div>
              <div className="bg-white p-4 rounded-xl border border-brand-border">
                <span className="text-xs text-brand-grey uppercase font-bold text-brand-rose">Platinum</span>
                <p className="text-2xl font-playfair font-semibold text-brand-black mt-1">10%</p>
                <span className="text-[10px] text-brand-grey mt-0.5 block">Acima de R$ 10.000</span>
              </div>
            </div>
          </div>
          <div className="relative aspect-video lg:aspect-square rounded-[18px] overflow-hidden shadow-md">
            <img
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800"
              alt="Fidelidade Premium"
              className="object-cover w-full h-full"
            />
          </div>
        </div>
      </section>

      {/* 7. Depoimentos */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-2">
            <span className="text-[10px] tracking-[0.3em] font-semibold text-brand-rose uppercase">
              Opinião das Clientes
            </span>
            <h2 className="text-3xl font-playfair font-semibold text-brand-black">Depoimentos Reais</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <div key={idx} className="bg-background p-8 rounded-[18px] border border-brand-border space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden">
                    <img src={t.image} alt={t.name} className="object-cover w-full h-full" />
                  </div>
                  <div>
                    <h4 className="font-playfair text-sm font-semibold text-brand-black">{t.name}</h4>
                    <div className="flex text-amber-400 mt-1">
                      {[...Array(t.rating)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-current" />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-brand-grey italic leading-relaxed">
                  &ldquo;{t.comment}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Instagram Feed */}
      <section className="py-20 bg-background border-t border-brand-border">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-2">
            <Instagram className="w-6 h-6 text-brand-rose mx-auto animate-pulse" />
            <span className="text-[10px] tracking-[0.3em] font-semibold text-brand-rose uppercase block">
              Siga no Instagram
            </span>
            <h2 className="text-2xl font-playfair font-semibold text-brand-black">@marializcollections</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[
              "https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?w=400",
              "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400",
              "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=400",
              "https://images.unsplash.com/photo-1496440737103-cd596325d314?w=400",
              "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=400",
              "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400",
            ].map((img, i) => (
              <a
                key={i}
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square overflow-hidden rounded-[18px] border border-brand-border bg-background-sec block"
              >
                <img
                  src={img}
                  alt={`Instagram ${i + 1}`}
                  className="object-cover w-full h-full transition-transform duration-500 scale-100 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100">
                  <Instagram className="w-6 h-6 text-white" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Newsletter */}
      <section className="py-20 bg-brand-beige/50 border-t border-brand-border">
        <div className="max-w-2xl mx-auto px-6 text-center space-y-6">
          <h2 className="text-3xl font-playfair font-semibold text-brand-black">Receba Novidades Exclusivas</h2>
          <p className="text-xs text-brand-grey leading-relaxed max-w-md mx-auto">
            Cadastre seu endereço de e-mail em nossa newsletter e seja notificada em primeira mão sobre novas coleções e ofertas VIP de alta costura.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              alert("Obrigado por assinar nossa Newsletter!");
              (e.target as HTMLFormElement).reset();
            }}
            className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto pt-2"
          >
            <input
              type="email"
              placeholder="Digite seu melhor e-mail"
              required
              className="flex-1 bg-white border border-brand-border rounded-full px-5 py-3 text-xs focus:outline-none focus:border-brand-rose shadow-sm"
            />
            <button
              type="submit"
              className="bg-brand-black hover:bg-brand-rose text-white px-8 py-3 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm"
            >
              Inscrever-se
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
