import Link from "next/link";
import { Instagram, Facebook, Mail, Phone, Clock } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-brand-bg-sec border-t border-brand-border text-foreground pt-16 pb-8 font-inter text-xs">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
        {/* Brand Information */}
        <div className="space-y-4">
          <Link href="/">
            <span className="text-xl font-cormorant font-bold tracking-widest">MARIA LIZ</span>
            <span className="block text-[8px] tracking-[0.3em] font-medium text-brand-grey uppercase -mt-1">
              Collections
            </span>
          </Link>
          <p className="text-brand-grey leading-relaxed pr-4">
            Uma plataforma de alta costura e moda feminina premium baseada no conforto, exclusividade, leveza e sofisticação.
          </p>
          <div className="flex gap-4">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-grey hover:text-brand-rose transition-colors"
            >
              <Instagram className="w-5 h-5" />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-grey hover:text-brand-rose transition-colors"
            >
              <Facebook className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Links: Categories */}
        <div className="space-y-4">
          <h4 className="font-playfair text-sm font-semibold tracking-wider text-brand-black uppercase">
            Coleções
          </h4>
          <ul className="space-y-2 text-brand-grey">
            <li>
              <Link href="/#catalogo?category=vestidos" className="hover:text-brand-rose transition-colors">
                Vestidos de Festa
              </Link>
            </li>
            <li>
              <Link href="/#catalogo?category=blazers" className="hover:text-brand-rose transition-colors">
                Alfaiataria Premium
              </Link>
            </li>
            <li>
              <Link href="/#catalogo?category=conjuntos" className="hover:text-brand-rose transition-colors">
                Conjuntos Exclusivos
              </Link>
            </li>
            <li>
              <Link href="/#catalogo?category=acessorios" className="hover:text-brand-rose transition-colors">
                Acessórios de Luxo
              </Link>
            </li>
          </ul>
        </div>

        {/* Links: Institutional */}
        <div className="space-y-4">
          <h4 className="font-playfair text-sm font-semibold tracking-wider text-brand-black uppercase">
            Institucional
          </h4>
          <ul className="space-y-2 text-brand-grey">
            <li>
              <Link href="/sobre" className="hover:text-brand-rose transition-colors">
                Sobre a Marca
              </Link>
            </li>
            <li>
              <Link href="/privacidade" className="hover:text-brand-rose transition-colors">
                Política de Privacidade
              </Link>
            </li>
            <li>
              <Link href="/trocas" className="hover:text-brand-rose transition-colors">
                Trocas e Devoluções
              </Link>
            </li>
            <li>
              <Link href="/faq" className="hover:text-brand-rose transition-colors">
                Dúvidas Frequentes
              </Link>
            </li>
          </ul>
        </div>

        {/* Links: Contact */}
        <div className="space-y-4">
          <h4 className="font-playfair text-sm font-semibold tracking-wider text-brand-black uppercase">
            Fale Conosco
          </h4>
          <ul className="space-y-3 text-brand-grey">
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-brand-rose" />
              <span>(00) 99999-9999</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-brand-rose" />
              <span>contato@marializcollections.com.br</span>
            </li>
            <li className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-rose" />
              <span>Seg. à Sex. das 09h às 18h</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Payment methods & Copyright */}
      <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-brand-border flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="text-brand-grey text-[10px] text-center md:text-left">
          © {new Date().getFullYear()} MARIA LIZ COLLECTIONS. Todos os direitos reservados.
          <br className="sm:hidden" /> CNPJ: 00.000.000/0001-00
        </div>
        {/* Payment logos mock */}
        <div className="flex gap-2 items-center opacity-65 grayscale hover:grayscale-0 hover:opacity-100 transition-all">
          <span className="text-[10px] text-brand-grey uppercase font-bold tracking-wider mr-2">Pagamento Seguro:</span>
          <span className="px-2 py-1 bg-white border border-brand-border rounded font-bold text-[10px]">VISA</span>
          <span className="px-2 py-1 bg-white border border-brand-border rounded font-bold text-[10px]">MASTERCARD</span>
          <span className="px-2 py-1 bg-white border border-brand-border rounded font-bold text-[10px]">PIX</span>
          <span className="px-2 py-1 bg-white border border-brand-border rounded font-bold text-[10px]">BOLETO</span>
        </div>
      </div>
    </footer>
  );
}
