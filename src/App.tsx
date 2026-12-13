import ErrorBoundary from './components/ui/ErrorBoundary';
import SkyBackground from './components/ui/SkyBackground';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <>
      <SkyBackground />
      <div className="relative z-10">
        {/* Sem esta barreira, qualquer erro de render deixa a tela preta. */}
        <ErrorBoundary rotulo="app">
          <AppRoutes />
        </ErrorBoundary>
      </div>
    </>
  );
}