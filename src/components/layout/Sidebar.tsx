import { NavLink } from 'react-router-dom';

interface Item {
  rota: string;
  rotulo: string;
  icone: React.ReactNode;
}

const ICONE = 'h-5 w-5 shrink-0';

const ITENS: Item[] = [
  {
    rota: '/',
    rotulo: 'Dashboard',
    icone: (
      <svg className={ICONE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
        <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
        <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
        <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
      </svg>
    ),
  },
  {
    rota: '/condicoes',
    rotulo: 'Condições',
    icone: (
      <svg className={ICONE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M2 8c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2" strokeLinecap="round" />
        <path d="M2 14c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2" strokeLinecap="round" />
        <path d="M2 20c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    rota: '/previsao',
    rotulo: 'Previsão',
    icone: (
      <svg className={ICONE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 16h4l3-9 4 12 3-7h4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    rota: '/mapa',
    rotulo: 'Mapa',
    icone: (
      <svg className={ICONE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M9 3 3 5.5v15L9 18l6 3 6-2.5v-15L15 6 9 3Z" strokeLinejoin="round" />
        <path d="M9 3v15M15 6v15" />
      </svg>
    ),
  },
  {
    rota: '/calendario',
    rotulo: 'Calendário',
    icone: (
      <svg className={ICONE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 3v4M16 3v4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    rota: '/perfil',
    rotulo: 'Perfil',
    icone: (
      <svg className={ICONE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20c0-3.3 3.1-6 7-6s7 2.7 7 6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    rota: '/creditos',
    rotulo: 'Créditos',
    icone: (
      <svg className={ICONE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v6" strokeLinecap="round" />
        <circle cx="12" cy="7.75" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
];

export default function Sidebar() {
  return (
    <aside className="vidro flex h-screen w-56 shrink-0 flex-col overflow-y-auto border-r border-white/10 p-4 lg:sticky lg:top-0">
      <h2 className="mb-6 flex items-center gap-2 px-2 text-base font-bold tracking-tight text-slate-100">
        <span className="text-turquesa-400" aria-hidden="true">
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 12c3-1 4-4 6-4s3 3 6 3 4-3 6-3" strokeLinecap="round" />
            <path d="M6 12v6a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-6" strokeLinecap="round" />
          </svg>
        </span>
        Pesca Inteligente
      </h2>

      <nav className="flex flex-col gap-1">
        {ITENS.map((item) => (
          <NavLink
            key={item.rota}
            to={item.rota}
            end={item.rota === '/'}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition ${
                isActive
                  ? 'bg-white/10 font-semibold text-turquesa-300'
                  : 'text-slate-300 hover:bg-white/5 hover:text-slate-100'
              }`
            }
          >
            {item.icone}
            {item.rotulo}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}