import { useState } from "react";
import { LoginForm } from "../../features/auth/ui/AuthForm";

export function LoginPage() {
  const [hasJustLoggedIn, setHasJustLoggedIn] = useState(false);

  return (
    <section className="auth-page" aria-label="Вхід">
      {hasJustLoggedIn && <p role="status">Виконано вхід</p>}
      <LoginForm onLoginSuccess={() => setHasJustLoggedIn(true)} />
    </section>
  );
}
