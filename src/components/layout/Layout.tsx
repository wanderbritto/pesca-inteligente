import { Outlet } from 'react-router-dom';

import BottomNav from './BottomNav';
import Sidebar from './Sidebar';

export default function Layout() {
  return (
    <div className="flex min-h-screen">
      {/* Sidebar só no desktop; no celular quem navega é a barra inferior. */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* pb-24 abre espaço para a barra inferior não cobrir o conteúdo. */}
      <main className="flex-1 overflow-y-auto pb-24 lg:pb-0">
        <div className="mx-auto w-full max-w-4xl">
          <Outlet />
        </div>
      </main>

      <BottomNav />
    </div>
  );
}