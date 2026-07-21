"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, MousePointer } from "lucide-react";
import { heroImages } from "@/app/heroImages";

export default function HeroSlider() {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  
  const [hasInteracted, setHasInteracted] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  // Variáveis para a animação física original
  const stateRef = useRef({
    current: 0,
    target: 0,
    n: heroImages.length,
    mouseX: 0,
    mouseY: 0,
    targetMouseX: 0,
    targetMouseY: 0,
    isHovered: false,
  });

  // Nomes dos looks da coleção
  const lookNames = [
    "Vestido Romântico",
    "Conjunto Alfaiataria",
    "Blazer Premium",
    "Look Social Elegante",
    "Look Casual Chic",
  ];

  useEffect(() => {
    let animationFrameId: number;

    const tick = () => {
      const state = stateRef.current;
      
      // 1. Suavização das imagens (Efeito de transição suave baseado no mouse)
      state.current += (state.target - state.current) * 0.006;
      
      const lo = Math.floor(state.current);
      const hi = Math.min(state.n - 1, lo + 1);
      const rawFrac = state.current - lo;
      const frac = rawFrac * rawFrac * (3 - 2 * rawFrac); // Easing suave

      // Atualiza a opacidade dos elementos de imagem diretamente via Ref (alta performance)
      for (let i = 0; i < state.n; i++) {
        const img = imgRefs.current[i];
        if (img) {
          let op = 0;
          if (i === lo) op = 1 - frac;
          else if (i === hi) op = frac;
          img.style.opacity = op.toFixed(3);
        }
      }

      // Atualiza o indicador ativo no estado React para feedback visual sutil
      const currentRoundIdx = Math.round(state.current);
      if (currentRoundIdx !== activeIdx) {
        setActiveIdx(currentRoundIdx);
      }

      // 2. Efeito Parallax e 3D amortecido
      state.mouseX += (state.targetMouseX - state.mouseX) * 0.05;
      state.mouseY += (state.targetMouseY - state.mouseY) * 0.05;

      const imgWrapper = containerRef.current?.querySelector(".img-wrapper") as HTMLDivElement;
      if (imgWrapper) {
        // Rotação 3D e translação Parallax discretas
        const rotateX = state.mouseY * -4; // limite de 4 graus
        const rotateY = state.mouseX * 4;
        const translateX = state.mouseX * 15; // limite de 15px
        const translateY = state.mouseY * 15;

        imgWrapper.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(${translateX}px, ${translateY}px, 0)`;
      }

      animationFrameId = requestAnimationFrame(tick);
    };

    tick();

    // 3. Autoplay: Caso o usuário não interaja, as imagens trocam sozinhas
    const autoplayInterval = setInterval(() => {
      const state = stateRef.current;
      if (!state.isHovered) {
        const nextTarget = (state.target + 1) % state.n;
        state.target = nextTarget;
      }
    }, 5000);

    return () => {
      cancelAnimationFrame(animationFrameId);
      clearInterval(autoplayInterval);
    };
  }, [activeIdx]);

  // Manipulação de eventos do cursor do mouse
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width; // 0 a 1
    const y = (e.clientY - rect.top) / rect.height; // 0 a 1

    const state = stateRef.current;
    
    // Atualiza o target de transição de imagem pelo eixo X
    state.target = x * (state.n - 1);
    
    // Coordenadas normalizadas de -0.5 a 0.5 para o efeito 3D Parallax
    state.targetMouseX = x - 0.5;
    state.targetMouseY = y - 0.5;

    if (!hasInteracted) {
      setHasInteracted(true);
    }
  };

  const handleMouseEnter = () => {
    stateRef.current.isHovered = true;
  };

  const handleMouseLeave = () => {
    const state = stateRef.current;
    state.isHovered = false;
    // Retorna o efeito 3D ao centro ao sair do painel
    state.targetMouseX = 0;
    state.targetMouseY = 0;
  };

  // Funções de clique das setas
  const handlePrev = () => {
    const state = stateRef.current;
    const prevTarget = Math.max(0, Math.floor(state.current - 1));
    state.target = prevTarget;
    setHasInteracted(true);
  };

  const handleNext = () => {
    const state = stateRef.current;
    const nextTarget = Math.min(state.n - 1, Math.ceil(state.current + 1));
    state.target = nextTarget;
    setHasInteracted(true);
  };

  return (
    <section
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden flex flex-col lg:flex-row bg-[#FAF8F5] select-none"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Painel Esquerdo de Textos (Estático / Fixo) */}
      <div className="relative z-10 flex flex-col justify-center w-full lg:w-[40%] px-8 sm:px-16 py-24 bg-[#FAF8F5] lg:shadow-2xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-6 max-w-sm"
        >
          <span className="text-[10px] tracking-[0.3em] font-semibold text-brand-rose uppercase flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-brand-rose animate-pulse" />
            Nova Coleção
          </span>
          <h1 className="text-4xl sm:text-5xl font-playfair font-medium text-brand-black leading-tight">
            Primavera <br />
            <span className="font-cormorant italic text-brand-rose font-semibold block sm:inline">
              Inspiradora
            </span>
          </h1>
          <p className="text-sm font-inter leading-relaxed text-brand-grey">
            Peças exclusivas que traduzem conforto, elegância, leveza e sofisticação em cada detalhe.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <a
              href="#catalogo"
              className="bg-brand-rose hover:bg-brand-rose-dark text-white px-8 py-3.5 rounded-full text-xs font-semibold tracking-widest uppercase transition-all shadow-md text-center"
            >
              Comprar Agora
            </a>
            <a
              href="#colecao"
              className="border border-brand-rose text-brand-rose hover:bg-brand-rose hover:text-white px-8 py-3.5 rounded-full text-xs font-semibold tracking-widest uppercase transition-all text-center"
            >
              Ver Coleção
            </a>
          </div>
        </motion.div>

        {/* Indicador de Visual ativo (Look atual) */}
        <div className="absolute bottom-8 left-8 sm:left-16 flex items-center gap-4 text-[10px] tracking-widest text-brand-grey uppercase font-semibold">
          <span className="text-brand-rose font-bold">0{activeIdx + 1}</span>
          <div className="w-12 h-px bg-brand-beige relative">
            <div
              className="absolute left-0 top-0 h-full bg-brand-rose transition-all duration-300"
              style={{ width: `${((activeIdx + 1) / heroImages.length) * 100}%` }}
            />
          </div>
          <span className="font-playfair text-[11px] italic font-medium tracking-normal text-brand-black lowercase">
            {lookNames[activeIdx]}
          </span>
        </div>
      </div>

      {/* Painel Direito de Imagens (Interativo) */}
      <div className="relative flex-1 h-[50vh] lg:h-full overflow-hidden cursor-crosshair">
        {/* Camada das Partículas de Luz */}
        <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              initial={{
                opacity: Math.random() * 0.4 + 0.1,
                y: "100%",
                x: `${Math.random() * 100}%`,
              }}
              animate={{
                y: "-10%",
                opacity: [0.1, 0.5, 0],
              }}
              transition={{
                duration: Math.random() * 6 + 6,
                repeat: Infinity,
                delay: Math.random() * 5,
                ease: "linear",
              }}
              className="absolute w-1.5 h-1.5 rounded-full bg-white/60 blur-[1px]"
            />
          ))}
        </div>

        {/* Efeito Parallax/3D Wrapper */}
        <div className="img-wrapper absolute inset-0 transition-transform duration-300 ease-out scale-[1.08] will-change-transform">
          {heroImages.map((src, i) => (
            <img
              key={i}
              ref={(el) => {
                imgRefs.current[i] = el;
              }}
              src={src}
              alt={`Look ${i + 1}`}
              className="absolute inset-0 w-full h-full object-cover object-[68%_22%] saturate-[1.03] contrast-[1.02] pointer-events-none transition-opacity duration-100 will-change-opacity"
              style={{ opacity: i === 0 ? 1 : 0 }}
            />
          ))}
        </div>

        {/* Gradiente Overlay Sofisticado */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-r lg:bg-gradient-to-r from-[#FAF8F5] via-[#FAF8F5]/30 to-transparent w-full lg:w-48" />
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#FAF8F5] via-transparent to-transparent h-12 lg:hidden" />

        {/* Controles do Slider (Setas Sutilmente Posicionadas) */}
        <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 z-20 flex justify-between pointer-events-none">
          <button
            onClick={handlePrev}
            className="w-10 h-10 rounded-full bg-white/40 hover:bg-white/80 border border-white/20 flex items-center justify-center pointer-events-auto transition-all hover:scale-105 active:scale-95 shadow-sm"
          >
            <ChevronLeft className="w-5 h-5 text-brand-black" />
          </button>
          <button
            onClick={handleNext}
            className="w-10 h-10 rounded-full bg-white/40 hover:bg-white/80 border border-white/20 flex items-center justify-center pointer-events-auto transition-all hover:scale-105 active:scale-95 shadow-sm"
          >
            <ChevronRight className="w-5 h-5 text-brand-black" />
          </button>
        </div>

        {/* Hint de cursor */}
        {!hasInteracted && (
          <div className="absolute right-6 bottom-6 z-20 flex items-center gap-2 text-[9px] tracking-[0.2em] uppercase font-semibold text-white/90 drop-shadow-md animate-pulse pointer-events-none">
            <MousePointer className="w-3.5 h-3.5" />
            Mova o cursor
          </div>
        )}
      </div>
    </section>
  );
}
