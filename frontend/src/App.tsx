import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import AppLayout from './components/layout/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ListaExpedientes from './pages/expedientes/ListaExpedientes';
import DetalleExpediente from './pages/expedientes/DetalleExpediente';
import NuevoRegistro from './pages/expedientes/NuevoRegistro';
import EditarExpediente from './pages/expedientes/EditarExpediente';
import PortalPublico from './pages/portal/PortalPublico';
import DetallePublico from './pages/portal/DetallePublico';
import CatalogoPublico from './pages/portal/CatalogoPublico';
import GestionUsuarios from './pages/admin/GestionUsuarios';
import EditarUsuario from './pages/admin/EditarUsuario';
import ClasificarVisibilidad from './pages/admin/ClasificarVisibilidad';

function RutaProtegida({ children }: { children: React.ReactNode }) {
  const { usuario, cargando } = useAuth();
  if (cargando) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }
  if (!usuario) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function SoloAdmin({ children }: { children: React.ReactNode }) {
  const { usuario } = useAuth();
  if (usuario?.rol !== 'Administrador') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function SoloExpedientes({ children }: { children: React.ReactNode }) {
  const { usuario } = useAuth();
  if (usuario?.rol === 'Administrador') return <Navigate to="/usuarios" replace />;
  return <>{children}</>;
}

function RutaInicial() {
  const { usuario } = useAuth();
  if (usuario?.rol === 'Administrador') return <Navigate to="/usuarios" replace />;
  return <Navigate to="/dashboard" replace />;
}

function CatchAll() {
  const { usuario } = useAuth();
  if (usuario?.rol === 'Administrador') return <Navigate to="/usuarios" replace />;
  return <Navigate to="/dashboard" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/portal" element={<PortalPublico />} />
      <Route path="/portal/registro/:id" element={<DetallePublico />} />
      <Route path="/portal/catalogo" element={<CatalogoPublico />} />
      <Route path="/catalogo" element={<CatalogoPublico />} />

      <Route
        path="/"
        element={
          <RutaProtegida>
            <AppLayout />
          </RutaProtegida>
        }
      >
        <Route index element={<RutaInicial />} />

        {/* Solo Investigador y AutoridadIndigena */}
        <Route path="dashboard" element={<SoloExpedientes><Dashboard /></SoloExpedientes>} />
        <Route path="expedientes" element={<SoloExpedientes><ListaExpedientes /></SoloExpedientes>} />
        <Route path="expedientes/nuevo" element={<SoloExpedientes><NuevoRegistro /></SoloExpedientes>} />
        <Route path="expedientes/:id" element={<SoloExpedientes><DetalleExpediente /></SoloExpedientes>} />
        <Route path="expedientes/:id/editar" element={<SoloExpedientes><EditarExpediente /></SoloExpedientes>} />
        <Route path="expedientes/:id/visibilidad" element={<SoloAdmin><ClasificarVisibilidad /></SoloAdmin>} />

        {/* Solo Administrador */}
        <Route path="usuarios" element={<SoloAdmin><GestionUsuarios /></SoloAdmin>} />
        <Route path="usuarios/nuevo" element={<SoloAdmin><EditarUsuario /></SoloAdmin>} />
        <Route path="usuarios/:id/editar" element={<SoloAdmin><EditarUsuario /></SoloAdmin>} />
      </Route>

      <Route path="*" element={<RutaProtegida><CatchAll /></RutaProtegida>} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
