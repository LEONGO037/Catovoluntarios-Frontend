import { useEffect, useState, type FC } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, LogIn } from 'lucide-react';
import { Button } from '../ui/Button';

export const PublicNavbar: FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 12);
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, []);

  return (
    <header
      className={`public-liquid-navbar ${isScrolled ? 'public-liquid-navbar--scrolled' : ''}`}
    >
      <div className="max-w-7xl mx-auto px-2.5 sm:px-5 h-[68px] sm:h-[76px] flex items-center justify-between gap-2 sm:gap-3">
        {/* Logo Institucional */}
        <Link to="/" aria-label="Catovoluntarios, inicio" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
          <img
            src="/images/brand/logo_catovoluntarios.png"
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-8 w-8 shrink-0 object-contain transition-transform duration-200 group-hover:scale-105 sm:h-10 sm:w-10"
          />
          <img
            src="/images/brand/catovoluntarios.png"
            alt="Catovoluntarios"
            draggable={false}
            className="h-[44px] w-[88px] shrink-0 object-contain object-left sm:h-[62px] sm:w-[132px]"
          />
        </Link>

        {/* Acciones Directas del Header: Únicamente Soy Catovoluntario y Postúlate Ahora */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/login')}
            className="public-liquid-navbar__login text-blue-100 hover:text-white hover:bg-white/10 text-[10px] sm:text-sm font-semibold px-2 sm:px-4"
            leftIcon={<LogIn className="w-4 h-4 text-cato-gold" />}
          >
            <span className="sm:hidden">Ingresar</span>
            <span className="hidden sm:inline">Soy Catovoluntario</span>
          </Button>

          <Button
            variant="cta"
            size="sm"
            onClick={() => navigate('/postulacion')}
            className="text-[10px] sm:text-sm font-extrabold px-2.5 sm:px-5 shadow-sm hover:scale-105 transition-all"
            rightIcon={<Sparkles className="w-4 h-4 text-cato-navy" />}
          >
            <span className="sm:hidden">Postúlate</span>
            <span className="hidden sm:inline">¡Postúlate Ahora!</span>
          </Button>
        </div>
      </div>
    </header>
  );
};
