import { Church } from 'lucide-react';

export default function Brand({ subtitle }) {
  return (
    <div className="brand">
      <span className="icon-box"><Church size={26} /></span>
      <span>
        <strong>Escala<em>.</em></strong>
        {subtitle && <small>{subtitle}</small>}
      </span>
    </div>
  );
}
