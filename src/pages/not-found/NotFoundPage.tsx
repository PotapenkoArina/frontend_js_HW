import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <section className="not-found-page">
      <h2>Сторінку не знайдено</h2>
      <p>Перевірте адресу або поверніться до списку дописів.</p>
      <Link to="/">До дописів</Link>
    </section>
  );
}
