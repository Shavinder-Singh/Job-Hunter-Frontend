const P = [['#2447e0', '#6f8bff'], ['#d97706', '#fbbf24'], ['#0f766e', '#2dd4bf'], ['#be185d', '#f472b6'], ['#6d28d9', '#a78bfa'], ['#b91c1c', '#f87171']];
export default function Logo({ name = '?', size = 48 }) {
  const h = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
  const [a, b] = P[h % P.length];
  return <div className="logo-av" style={{ width: size, height: size, fontSize: size * 0.42, background: `linear-gradient(135deg, ${a}, ${b})` }}>{name[0]}</div>;
}
