import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { rutasApi } from '../../api/rutas';
import Pagination from '../../components/common/Pagination';
import type { Ruta } from '../../types';

const POR_PAGINA = 20;

export default function ListaRutas() {
  const navigate = useNavigate();
  const [rutas, setRutas] = useState<Ruta[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [cargando, setCargando] = useState(false);

  const cargar = (pag: number) => {
    setCargando(true);
    rutasApi
      .listar(pag, POR_PAGINA)
      .then((res) => {
        setRutas(res.resultados);
        setTotal(res.total);
      })
      .catch(() => null)
      .finally(() => setCargando(false));
  };

  useEffect(() => { cargar(1); }, []);

  const handlePagina = (p: number) => {
    setPagina(p);
    cargar(p);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, flex: 1 }}>Rutas</h1>
        <button className="btn btn-primary" onClick={() => navigate('/rutas/nueva')}>
          <span className="material-icons" style={{ fontSize: 16 }}>add</span>
          Nueva Ruta
        </button>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Origen</th>
                <th>Destino</th>
                <th>Expedientes</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: 32 }}>
                    <span className="spinner" style={{ margin: '0 auto' }} />
                  </td>
                </tr>
              )}
              {!cargando && rutas.map((ruta) => (
                <tr key={ruta.id}>
                  <td style={{ fontWeight: 500 }}>{ruta.nombre}</td>
                  <td style={{ color: 'var(--color-text-secondary)' }}>{ruta.origen}</td>
                  <td style={{ color: 'var(--color-text-secondary)' }}>{ruta.destino}</td>
                  <td style={{ color: 'var(--color-text-secondary)', fontSize: 13 }}>
                    {ruta.expedienteIds?.length ?? 0}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        className="btn-icon"
                        title="Ver detalle"
                        onClick={() => navigate(`/rutas/${ruta.id}`)}
                      >
                        <span className="material-icons" style={{ fontSize: 16, color: 'var(--color-text-secondary)' }}>
                          visibility
                        </span>
                      </button>
                      <button
                        className="btn-icon"
                        title="Editar"
                        onClick={() => navigate(`/rutas/${ruta.id}/editar`)}
                      >
                        <span className="material-icons" style={{ fontSize: 16, color: 'var(--color-text-secondary)' }}>
                          edit
                        </span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!cargando && rutas.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 32 }}>
                    No hay rutas registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination pagina={pagina} total={total} porPagina={POR_PAGINA} onCambiar={handlePagina} />
    </div>
  );
}
