import { useState } from 'react';
import { IconClose, IconMenu } from './FlatIcons';

interface NavbarProps {
  activeSection: string;
  isCasePage: boolean;
  onNavigateHome: (sectionHash?: string) => void;
}

export function Navbar({ activeSection, isCasePage, onNavigateHome }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { id: 'inicio', label: 'Inicio', hash: '#inicio' },
    { id: 'proyectos', label: 'Proyectos', hash: '#proyectos' },
    { id: 'sobre-mi', label: 'Sobre mí', hash: '#sobre-mi' },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    setMenuOpen(false);
    if (isCasePage) {
      e.preventDefault();
      onNavigateHome(hash);
    }
  };

  return (
    <header className="site-header">
      <div className="container nav-inner">
        <a
          href="/#inicio"
          className="brand-link"
          onClick={(e) => handleLinkClick(e, '#inicio')}
        >
          <span className="brand-dot" aria-hidden="true" />
          <span>Matías Rodríguez</span>
        </a>

        <nav className="nav-links" aria-label="Navegación principal">
          {navItems.map((item) => {
            const isCurrent = isCasePage ? item.id === 'proyectos' : activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`/${item.hash}`}
                className={`nav-link${isCurrent ? ' is-active' : ''}`}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={(e) => handleLinkClick(e, item.hash)}
              >
                {item.label}
              </a>
            );
          })}
          <a href="#contacto" className="btn btn-secondary btn-md">
            Contacto
          </a>
        </nav>

        <button
          type="button"
          className="btn btn-ghost btn-icon nav-mobile-toggle"
          aria-label={menuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <IconClose size={20} /> : <IconMenu size={20} />}
        </button>
      </div>

      {menuOpen && (
        <nav className="mobile-drawer" aria-label="Navegación móvil">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`/${item.hash}`}
              className={`nav-link${activeSection === item.id && !isCasePage ? ' is-active' : ''}`}
              onClick={(e) => handleLinkClick(e, item.hash)}
            >
              {item.label}
            </a>
          ))}
          <a
            href="#contacto"
            className="btn btn-primary btn-md"
            onClick={() => setMenuOpen(false)}
          >
            Contacto
          </a>
        </nav>
      )}
    </header>
  );
}
