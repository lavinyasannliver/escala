import { useEffect, useRef } from 'react';

export default function Modal({ title, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    ref.current.showModal();
  }, []);

  return (
    <dialog ref={ref} className="modal" onClose={onClose}>
      <div className="row between">
        <h2>{title}</h2>
        <button type="button" className="ghost" onClick={onClose} aria-label="Fechar">✕</button>
      </div>
      {children}
    </dialog>
  );
}
