export default function Avatar({ name }) {
  const parts = name.trim().split(/\s+/);
  const initials = parts[0][0] + (parts.length > 1 ? parts.at(-1)[0] : '');
  return <span className="avatar" aria-hidden="true">{initials.toUpperCase()}</span>;
}
