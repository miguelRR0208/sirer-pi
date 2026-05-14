interface Step {
  label: string;
}

interface Props {
  pasos: Step[];
  actual: number;
  onCambiar?: (indice: number) => void;
}

export default function Stepper({ pasos, actual, onCambiar }: Props) {
  return (
    <div className="stepper">
      {pasos.map((paso, i) => {
        const estado = i < actual ? 'done' : i === actual ? 'active' : '';
        const clickable = !!onCambiar;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < pasos.length - 1 ? 1 : undefined }}>
            <div
              className={`stepper-step ${estado}`}
              onClick={clickable ? () => onCambiar(i) : undefined}
              style={clickable ? { cursor: 'pointer' } : undefined}
            >
              <div className="stepper-dot">
                {i < actual
                  ? <span className="material-icons" style={{ fontSize: 12 }}>check</span>
                  : i + 1}
              </div>
              <span style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{paso.label}</span>
            </div>
            {i < pasos.length - 1 && (
              <div className={`stepper-line${i < actual ? ' done' : ''}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
