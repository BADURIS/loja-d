"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, User, Heart, ShoppingBag, LogOut, Menu, X } from "lucide-react";
import { useAuthStore } from "../stores/useAuthStore";
import { useCartStore } from "../stores/useCartStore";
import { useWishlistStore } from "../stores/useWishlistStore";
import CartDrawer from "./CartDrawer";
import AuthModal from "./AuthModal";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { isAuthenticated, logout, user } = useAuthStore();
  const cartItems = useCartStore((state) => state.items);
  const wishlistItems = useWishlistStore((state) => state.items);

  const totalCartQty = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const categories = [
    { name: "Vestidos", slug: "vestidos" },
    { name: "Blusas", slug: "blusas" },
    { name: "Calças", slug: "calcas" },
    { name: "Conjuntos", slug: "conjuntos" },
    { name: "Blazers", slug: "blazers" },
    { name: "Casacos", slug: "casacos" },
    { name: "Acessórios", slug: "acessorios" },
    { name: "Semijoias", slug: "semijoias" },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${
          isScrolled ? "bg-card/95 backdrop-blur-md shadow-sm" : "bg-transparent"
        }`}
      >
        {/* Barra Superior Promocional */}
        <div className="bg-brand-black text-white text-[10px] sm:text-xs py-2 px-4 flex justify-between items-center tracking-wider font-medium">
          <div className="flex gap-4">
            <span className="hidden sm:inline">✦ FRETE GRÁTIS ACIMA DE R$1000</span>
            <span>✦ 10% OFF NA PRIMEIRA COMPRA: AURA10</span>
          </div>
          <div className="flex gap-4">
            <a href="https://wa.me/55000000000" target="_blank" className="hover:text-brand-rose transition-colors">
              ATENDIMENTO
            </a>
            {isAuthenticated ? (
              <Link href="/dashboard" className="hover:text-brand-rose transition-colors uppercase">
                MINHA CONTA ({user?.name.split(" ")[0]})
              </Link>
            ) : (
              <button onClick={() => setIsAuthOpen(true)} className="hover:text-brand-rose transition-colors cursor-pointer">
                ENTRAR
              </button>
            )}
          </div>
        </div>

        {/* Navbar Principal */}
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 text-foreground hover:text-brand-rose transition-colors"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Logo */}
          <Link href="/" className="flex-shrink-0">
            <span className="text-xl sm:text-2xl font-cormorant font-bold tracking-widest text-foreground hover:text-brand-rose transition-colors">
              MARIA LIZ
            </span>
            <span className="block text-[8px] tracking-[0.3em] font-medium text-center text-brand-grey uppercase -mt-1 sm:-mt-1.5">
              Collections
            </span>
          </Link>

          {/* Links de Categorias - Desktop */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8 font-inter text-xs tracking-widest uppercase font-semibold text-brand-grey">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/#catalogo?category=${cat.slug}`}
                className="hover:text-brand-rose transition-all relative group py-2"
              >
                {cat.name}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-brand-rose transition-all group-hover:w-full" />
              </Link>
            ))}
          </nav>

          {/* Ações (Icons) */}
          <div className="flex items-center gap-4 text-foreground">
            {/* Conta */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link href="/dashboard" title="Dashboard">
                  <User className="w-5 h-5 hover:text-brand-rose transition-colors cursor-pointer" />
                </Link>
                <button onClick={() => logout()} title="Sair" className="p-1 hover:text-red-500 transition-colors">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button onClick={() => setIsAuthOpen(true)} title="Entrar/Registrar">
                <User className="w-5 h-5 hover:text-brand-rose transition-colors cursor-pointer" />
              </button>
            )}

            {/* Favoritos */}
            <Link href="/dashboard?tab=favoritos" className="relative" title="Favoritos">
              <Heart className="w-5 h-5 hover:text-brand-rose transition-colors" />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-brand-rose text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Sacola / Carrinho */}
            <button onClick={() => setIsCartOpen(true)} className="relative p-1" title="Sacola de Compras">
              <ShoppingBag className="w-5 h-5 hover:text-brand-rose transition-colors cursor-pointer" />
              {totalCartQty > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-brand-rose text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {totalCartQty}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-card border-t border-brand-border py-4 px-6 space-y-3 font-semibold text-xs tracking-wider uppercase text-brand-grey flex flex-col">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/#catalogo?category=${cat.slug}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="hover:text-brand-rose py-2 transition-colors border-b border-brand-border/50 last:border-b-0"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        )}
      </header>

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* Authentication Modal */}
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  );
}
