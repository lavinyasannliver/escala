import { Link } from 'react-router-dom';

export default function ConflictAlert({ conflicts, linkToEvent = false }) {
  if (!conflicts.length) return null;
  return (
    <div className="alert warning" role="alert">
      <strong>⚠️ {conflicts.length} conflito(s)</strong>
      <ul>
        {conflicts.map((c, i) => (
          <li key={i}>
            {c.message} {linkToEvent && <Link to={`/culto/${c.eventId}`}>Resolver</Link>}
          </li>
        ))}
      </ul>
    </div>
  );
}
