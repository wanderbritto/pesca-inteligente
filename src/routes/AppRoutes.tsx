import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';

import Layout from '../components/layout/Layout';
import Dashboard from '../pages/Dashboard/Dashboard';
import Conditions from '../pages/Conditions/Conditions';
import Forecast from '../pages/Forecast/Forecast';
import FishingMap from '../pages/FishingMap/FishingMap';
import Calendar from '../pages/Calendar/Calendar';
import Profile from '../pages/Profile/Profile';
import Credits from '../pages/Credits/Credits';

export default function AppRoutes() {
  return (
    // HashRouter: o GitHub Pages é hospedagem estática e não devolve o
    // index.html em rotas profundas. Com BrowserRouter, recarregar
    // /condicoes dava 404. Com hash, a rota nunca chega ao servidor.
    <HashRouter>
      <Routes>
        {/* Layout é a casca: envolve todas as páginas e desenha a navegação. */}
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/condicoes" element={<Conditions />} />
          <Route path="/previsao" element={<Forecast />} />
          <Route path="/mapa" element={<FishingMap />} />
          <Route path="/calendario" element={<Calendar />} />
          <Route path="/perfil" element={<Profile />} />
          <Route path="/creditos" element={<Credits />} />
        </Route>

        {/* Endereço desconhecido volta para o início. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}