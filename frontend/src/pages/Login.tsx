import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      await iniciarSesion(correo, contrasena);
      navigate('/dashboard');
    } catch {
      setError('Credenciales inválidas. Verifica tu usuario y contraseña.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <div style={{
        width: 480, background: 'var(--color-sidebar)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', padding: '60px 40px', gap: 24,
      }}>
        <div style={{
          width: 72, height: 72, borderRadius: '50%',
          background: 'rgba(255,255,255,0.15)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <span className="material-icons" style={{ fontSize: 36, color: '#fff' }}>account_balance</span>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#D1D5DB', fontSize: 12, fontWeight: 500, marginBottom: 4 }}>
            Instituto Nacional de Antropología e Historia
          </div>
          <div style={{ color: '#fff', fontSize: 22, fontWeight: 700 }}>SIRER-PI</div>
          <div style={{ color: '#9CA3AF', fontSize: 12, marginTop: 8, lineHeight: 1.5 }}>
            Sistema de Registro de Rutas,<br />Sitios y Lugares Sagrados
          </div>
        </div>
      </div>

      <div style={{
        flex: 1, background: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 60,
      }}>
        <div style={{ width: '100%', maxWidth: 380 }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Iniciar Sesión</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 13, marginBottom: 28 }}>
            Ingresa tus credenciales para acceder al sistema.
          </p>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: 20 }}>
              <span className="material-icons" style={{ fontSize: 16 }}>error_outline</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="field">
              <label>Usuario<span className="required">*</span></label>
              <input
                className="input"
                type="text"
                placeholder="Ingresa tu usuario"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                required
                autoComplete="username"
              />
            </div>
            <div className="field">
              <label>Contraseña<span className="required">*</span></label>
              <input
                className="input"
                type="password"
                placeholder="••••••••"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={cargando}
              style={{ height: 42, marginTop: 8, fontSize: 14, justifyContent: 'center' }}
            >
              {cargando ? <span className="spinner" style={{ width: 16, height: 16 }} /> : null}
              Iniciar Sesión
            </button>
          </form>

          <p style={{ marginTop: 20, fontSize: 12, color: 'var(--color-text-muted)', textAlign: 'center' }}>
            ¿Olvidaste tu contraseña? Contacta al administrador.
          </p>
        </div>
      </div>
    </div>
  );
}
