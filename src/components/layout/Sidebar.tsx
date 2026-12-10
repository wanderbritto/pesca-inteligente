import { NavLink } from 'react-router-dom';

const itens = [
  { rota: '/', rotulo: 'Dashboard', icone: '📊' },
  { rota: '/condicoes', rotulo: 'Condições', icone: '🌊' },
  { rota: '/previsao', rotulo: 'Previsão', icone: '📅' },
  { rota: '/mapa', rotulo: 'Mapa', icone: '🗺️' },
  { rota: '/calendario', rotulo: 'Calendário', icone: '🌙' },
  { rota: '/perfil', rotulo: 'Perfil', icone: '👤' },
  { rota: '/creditos', rotulo: 'Créditos', icone: 'ℹ️' },
];

export default function Sidebar() {
  return (
    <aside className="w-56 shrink-0 border-r border-marinho-700 bg-marinho-800 p-4">
      <h2 className="mb-6 text-lg font-bold text-turquesa-400">
        Pesca Inteligente
      </h2>

      <nav className="flex flex-col gap-1">
        {itens.map((item) => (
          <NavLink
            key={item.rota}
            to={item.rota}
            end={item.rota === '/'}
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 text-sm transition ${
                isActive
                  ? 'bg-marinho-700 font-semibold text-turquesa-400'
                  : 'text-slate-300 hover:bg-marinho-700'
              }`
            }
          >
            <span className="mr-2">{item.icone}</span>
            {item.rotulo}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}