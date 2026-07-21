"use client";

import { useState } from "react";
import { X, Mail, Lock, User, MapPin } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLoginMutation, useRegisterMutation } from "../services/queries";
import { useAuthStore } from "../stores/useAuthStore";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zipCode, setZipCode] = useState("");

  const loginMutation = useLoginMutation();
  const registerMutation = useRegisterMutation();
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      if (isLogin) {
        const data = await loginMutation.mutateAsync({ email, password });
        setAuth(data.token, data.refreshToken, data.user);
        onClose();
        resetForm();
      } else {
        const data = await registerMutation.mutateAsync({
          name,
          email,
          password,
          street,
          city,
          state,
          zipCode,
        });
        setAuth(data.token, data.refreshToken, data.user);
        onClose();
        resetForm();
      }
    } catch (err: any) {
      setError(err.message || "Falha na autenticação. Tente novamente.");
    }
  };

  const resetForm = () => {
    setEmail("");
    setPassword("");
    setName("");
    setStreet("");
    setCity("");
    setState("");
    setZipCode("");
    setError(null);
  };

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

          {/* Modal content */}
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-card w-full max-w-md rounded-2xl p-8 shadow-2xl relative"
            >
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1 hover:bg-background-sec rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Title */}
              <div className="text-center mb-6">
                <h2 className="text-2xl font-playfair font-semibold">
                  {isLogin ? "Seja Bem-vinda" : "Criar sua Conta"}
                </h2>
                <p className="text-xs text-brand-grey mt-1">
                  {isLogin
                    ? "Acesse sua conta para conferir seus pedidos e cashback."
                    : "Faça seu cadastro e receba benefícios exclusivos."}
                </p>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="mb-4 bg-red-50 border-l-2 border-red-500 p-3 text-xs text-red-700 rounded-r-md">
                  {error}
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-brand-grey" />
                    <input
                      type="text"
                      placeholder="Nome Completo"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 text-xs bg-background-sec border border-brand-border rounded-full focus:outline-none focus:border-brand-rose"
                    />
                  </div>
                )}

                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-brand-grey" />
                  <input
                    type="email"
                    placeholder="E-mail"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-xs bg-background-sec border border-brand-border rounded-full focus:outline-none focus:border-brand-rose"
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-brand-grey" />
                  <input
                    type="password"
                    placeholder="Senha"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-xs bg-background-sec border border-brand-border rounded-full focus:outline-none focus:border-brand-rose"
                  />
                </div>

                {/* Endereço apenas no Registro */}
                {!isLogin && (
                  <div className="space-y-2 border-t border-brand-border pt-4 mt-2">
                    <span className="text-[10px] text-brand-grey tracking-wider uppercase font-semibold px-2">
                      Endereço de Entrega
                    </span>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 w-4 h-4 text-brand-grey" />
                      <input
                        type="text"
                        placeholder="Rua, número e complemento"
                        required
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 text-xs bg-background-sec border border-brand-border rounded-full focus:outline-none focus:border-brand-rose"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Cidade"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-4 py-2.5 text-xs bg-background-sec border border-brand-border rounded-full focus:outline-none focus:border-brand-rose"
                      />
                      <input
                        type="text"
                        placeholder="Estado (UF)"
                        required
                        maxLength={2}
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="w-full px-4 py-2.5 text-xs bg-background-sec border border-brand-border rounded-full focus:outline-none focus:border-brand-rose"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="CEP"
                      required
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value)}
                      className="w-full px-4 py-2.5 text-xs bg-background-sec border border-brand-border rounded-full focus:outline-none focus:border-brand-rose"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loginMutation.isPending || registerMutation.isPending}
                  className="w-full bg-brand-rose hover:bg-brand-rose-dark text-white py-3 rounded-full font-semibold transition-colors text-xs mt-6"
                >
                  {isLogin
                    ? loginMutation.isPending
                      ? "Acessando..."
                      : "Entrar"
                    : registerMutation.isPending
                    ? "Criando Conta..."
                    : "Cadastrar"}
                </button>
              </form>

              {/* Switch links */}
              <div className="text-center mt-6">
                <button
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setError(null);
                  }}
                  className="text-xs text-brand-grey hover:text-brand-rose transition-colors"
                >
                  {isLogin
                    ? "Ainda não tem conta? Cadastre-se"
                    : "Já possui conta? Faça o Login"}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
