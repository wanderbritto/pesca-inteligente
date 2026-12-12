// Navegação inferior no celular, no estilo do app Clima do iOS.
// Só aparece abaixo de lg; acima disso a sidebar assume.

import { NavLink } from 'react-router-dom';

interface Item {
  para: string;
  rotulo: string;
  icone: React.ReactNode;
}

const ICONE = 'h-6 w-6';

const ITENS: Item[] = [
  {
    para: '/',
    rotulo: 'Início',
    icone: (
      <svg className={ICONE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 10.5 12 3l9 7.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M5 9.5V21h14V9.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    para: '/previsao',
    rotulo: 'Previsão',
    icone: (
      <svg className={ICONE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 16h4l3-9 4 12 3-7h4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    para: '/mapa',
    rotulo: 'Mapa',
    icone: (
      <svg className={ICONE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M9 3 3 5.5v15L9 18l6 3 6-2.5v-15L15 6 9 3Z" strokeLinejoin="round" />
        <path d="M9 3v15M15 6v15" />
      </svg>
    ),
  },
  {
    para: '/perfil',
    rotulo: 'Perfil',
    icone: (
      <svg className={ICONE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20c0-3.3 3.1-6 7-6s7 2.7 7 6" strokeLinecap="round" />
      </svg>
    ),
  },
];

export default function BottomNav() {
  return (
    <nav
      className="vidro fixed inset-x-0 bottom-0 z-40 border-t border-white/10 lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="flex items-stretch">
        {ITENS.map((item) => (
          <li key={item.para} className="flex-1">
            <NavLink
              to={item.para}
              end={item.para === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition ${
                  isActive
                    ? 'text-turquesa-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              {item.icone}
              {item.rotulo}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}