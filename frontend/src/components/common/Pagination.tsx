interface Props {
  pagina: number;
  total: number;
  porPagina: number;
  onCambiar: (pagina: number) => void;
}

export default function Pagination({ pagina, total, porPagina, onCambiar }: Props) {
  const totalPaginas = Math.ceil(total / porPagina);
  if (totalPaginas <= 1) return null;

  const paginas = Array.from({ length: totalPaginas }, (_, i) => i + 1);

  return (
    <div className="pagination" style={{ justifyContent: 'flex-end' }}>
      <span style={{ fontSize: 12, color: 'var(--color-text-muted)', marginRight: 8 }}>
        Mostrando {Math.min((pagina - 1) * porPagina + 1, total)}–{Math.min(pagina * porPagina, total)} de {total}
      </span>
      {paginas.map((p) => (
        <button
          key={p}
          className={`page-btn${p === pagina ? ' active' : ''}`}
          onClick={() => onCambiar(p)}
        >
          {p}
        </button>
      ))}
    </div>
  );
}
