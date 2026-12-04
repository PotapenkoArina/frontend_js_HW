import { Link } from "react-router-dom";

export function Header() {
  return (
    <header className="site-header">
      <h1>
        <Link to="/">Публікації</Link>
      </h1>
      <nav className="site-nav" aria-label="Головна навігація">
        <Link to="/">Дописи</Link>
        <Link to="/login">Вхід</Link>
        <Link to="/register">Реєстрація</Link>
        <Link to="/profile">Профіль</Link>
      </nav>
    </header>
  );
}