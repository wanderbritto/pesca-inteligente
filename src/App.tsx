import SkyBackground from './components/ui/SkyBackground';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <>
      <SkyBackground />
      <div className="relative z-10">
        <AppRoutes />
      </div>
    </>
  );
}