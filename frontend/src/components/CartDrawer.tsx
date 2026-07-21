"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCartStore } from "../stores/useCartStore";
import Link from "next/link";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, couponCode, updateQuantity, removeItem, applyCoupon, getTotals } = useCartStore();
  const { subtotal, shipping, discount, total } = getTotals();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black"
          />

          {/* Drawer Content */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed top-0 right-0 z-50 h-full w-full max-w-md bg-card shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-brand-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-brand-rose" />
                <h2 className="text-xl font-playfair font-semibold">Minha Sacola</h2>
                <span className="text-xs bg-brand-beige px-2 py-0.5 rounded-full font-medium">
                  {items.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-1 hover:bg-background-sec rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-16 h-16 bg-background-sec rounded-full flex items-center justify-center">
                    <ShoppingBag className="w-8 h-8 text-brand-grey" />
                  </div>
                  <h3 className="text-lg font-playfair font-medium">Sua sacola está vazia</h3>
                  <p className="text-sm text-brand-grey max-w-xs">
                    Explore nossos lançamentos e encontre peças exclusivas de alta costura.
                  </p>
                  <button
                    onClick={onClose}
                    className="bg-brand-rose hover:bg-brand-rose-dark text-white px-6 py-2.5 rounded-full font-semibold transition-colors text-sm"
                  >
                    Continuar Comprando
                  </button>
                </div>
              ) : (
                items.map((item, idx) => (
                  <div
                    key={`${item.product.id}-${item.size}-${item.color}-${idx}`}
                    className="flex gap-4 pb-6 border-b border-brand-border last:border-b-0"
                  >
                    <div className="relative w-20 h-24 bg-background-sec rounded-lg overflow-hidden flex-shrink-0">
                      {/* Pegando a primeira imagem se houver */}
                      <img
                        src={item.product.images.split(",")[0]}
                        alt={item.product.name}
                        className="object-cover w-full h-full"
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between">
                          <h4 className="font-playfair text-sm font-medium line-clamp-1">
                            {item.product.name}
                          </h4>
                          <button
                            onClick={() => removeItem(item.product.id, item.size, item.color)}
                            className="text-brand-grey hover:text-red-500 p-0.5 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-brand-grey mt-0.5">
                          Tamanho: {item.size} | Cor: {item.color}
                        </p>
                      </div>

                      <div className="flex items-center justify-between">
                        {/* Quantity controls */}
                        <div className="flex items-center border border-brand-border rounded-full px-2 py-0.5">
                          <button
                            onClick={() => updateQuantity(item.product.id, item.size, item.color, item.quantity - 1)}
                            className="px-2 text-brand-grey hover:text-foreground font-semibold"
                          >
                            -
                          </button>
                          <span className="px-2 text-xs font-semibold">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product.id, item.size, item.color, item.quantity + 1)}
                            className="px-2 text-brand-grey hover:text-foreground font-semibold"
                          >
                            +
                          </button>
                        </div>
                        {/* Price */}
                        <span className="font-semibold text-sm">
                          R$ {((item.product.promotionalPrice ?? item.product.price) * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Summary & Checkout Section */}
            {items.length > 0 && (
              <div className="p-6 bg-background-sec border-t border-brand-border space-y-4">
                {/* Cupom de desconto */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Cupom (AURA10, BEMVINDA)"
                    defaultValue={couponCode || ""}
                    onChange={(e) => {
                      if (!e.target.value) applyCoupon(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        const val = (e.target as HTMLInputElement).value;
                        applyCoupon(val || null);
                      }
                    }}
                    className="flex-1 bg-white border border-brand-border rounded-full px-4 py-2 text-xs focus:outline-none focus:border-brand-rose"
                  />
                  <button
                    onClick={(e) => {
                      const input = (e.currentTarget.previousSibling as HTMLInputElement);
                      applyCoupon(input.value || null);
                    }}
                    className="bg-brand-beige hover:bg-brand-rose hover:text-white text-foreground px-4 py-2 rounded-full text-xs font-semibold transition-all"
                  >
                    Aplicar
                  </button>
                </div>
                {couponCode && (
                  <p className="text-[10px] text-green-600 font-medium px-2">
                    Cupom <strong>{couponCode}</strong> aplicado com sucesso!
                  </p>
                )}

                {/* Subtotal, Frete, Desconto e Total */}
                <div className="space-y-2 text-sm text-brand-grey">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>R$ {subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Frete</span>
                    <span>{shipping === 0 ? "Grátis" : `R$ ${shipping.toFixed(2)}`}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-green-600 font-medium">
                      <span>Desconto</span>
                      <span>- R$ {discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-foreground font-semibold text-base pt-2 border-t border-brand-border">
                    <span>Total</span>
                    <span>R$ {total.toFixed(2)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  onClick={onClose}
                  className="w-full bg-brand-rose hover:bg-brand-rose-dark text-white py-3 rounded-full font-semibold transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  Finalizar Compra <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
