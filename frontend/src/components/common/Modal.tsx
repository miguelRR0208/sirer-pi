import React from 'react';

interface Props {
  titulo: string;
  onCerrar: () => void;
  children: React.ReactNode;
}

export default function Modal({ titulo, onCerrar, children }: Props) {
  return (
    <div className="modal-backdrop" onClick={onCerrar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{titulo}</h2>
        {children}
      </div>
    </div>
  );
}
