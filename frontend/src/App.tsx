import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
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
import ExportarCatalogo from './pages/expedientes/ExportarCatalogo';
import ListaRutas from './pages/rutas/ListaRutas';
import DetalleRuta from './pages/rutas/DetalleRuta';
import FormRuta from './pages/rutas/FormRuta';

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
  const navigate = useNavigate();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: 12, textAlign: 'center' }}>
      <span className="material-icons" style={{ fontSize: 52, color: 'var(--color-text-muted)' }}>search_off</span>
      <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Página no encontrada</h2>
      <p style={{ fontSize: 13, color: 'var(--color-text-muted)', margin: 0 }}>
        La dirección que escribiste no existe en el sistema.
      </p>
      <button className="btn btn-primary" onClick={() => navigate('/')}>
        <span className="material-icons" style={{ fontSize: 16 }}>home</span>
        Volver al inicio
      </button>
    </div>
  );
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
        <Route path="catalogo-excel" element={<SoloExpedientes><ExportarCatalogo /></SoloExpedientes>} />
        <Route path="rutas" element={<SoloExpedientes><ListaRutas /></SoloExpedientes>} />
        <Route path="rutas/nueva" element={<SoloExpedientes><FormRuta /></SoloExpedientes>} />
        <Route path="rutas/:id" element={<SoloExpedientes><DetalleRuta /></SoloExpedientes>} />
        <Route path="rutas/:id/editar" element={<SoloExpedientes><FormRuta /></SoloExpedientes>} />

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
