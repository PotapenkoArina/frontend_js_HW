import { useForm } from "react-hook-form";
import {
  useLoginMutation,
  useRegisterMutation,
} from "../api/authApi";

type RegisterFormValues = {
  email: string;
  password: string;
};

type LoginFormValues = {
  email: string;
  password: string;
};

type AuthFormProps = {
  onLoginSuccess: () => void;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getServerMessage(error: unknown): string | undefined {
  if (!isRecord(error)) {
    return undefined;
  }

  if (typeof error.data === "string") {
    return error.data;
  }
  if (isRecord(error.data) && typeof error.data.message === "string") {
    return error.data.message;
  }
  if (
    isRecord(error.data) &&
    Array.isArray(error.data.message) &&
    error.data.message.every((message) => typeof message === "string")
  ) {
    return error.data.message.join(" ");
  }
  if (typeof error.error === "string") {
    return error.error;
  }

  return undefined;
}

function getErrorMessage(error: unknown): string {
  if (isRecord(error)) {
    const serverMessage = getServerMessage(error);
    if (serverMessage) {
      return serverMessage;
    }
    if (typeof error.status === "number" || typeof error.status === "string") {
      return `Помилка сервера: ${error.status}`;
    }
  }

  return "Не вдалося виконати запит. Перевірте з'єднання з сервером.";
}

function getErrorStatus(error: unknown): number | string | undefined {
  if (
    isRecord(error) &&
    (typeof error.status === "number" || typeof error.status === "string")
  ) {
    return error.status;
  }
  return undefined;
}

function isEmailNotFoundError(error: unknown): boolean {
  if (getErrorStatus(error) === 404) {
    return true;
  }

  const message = getServerMessage(error)?.toLowerCase() ?? "";
  return (
    /(?:email|e-mail|user|account).*(?:not found|does not exist|doesn't exist|not exist|not registered)/.test(
      message,
    ) ||
    /(?:no|unknown)\s+(?:user|account)/.test(message) ||
    /(?:користувач|пользователь).*(?:не існує|не найден|не знайден|не существует)/.test(
      message,
    ) ||
    /(?:email|імейл|пошта).*(?:не існує|не найден|не знайден|не зареєстрован)/.test(
      message,
    )
  );
}

export function RegisterForm() {
  const [registerUser, { isLoading, isSuccess }] = useRegisterMutation();
  const {
    register,
    handleSubmit,
    reset,
    clearErrors,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    mode: "onChange",
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    clearErrors("root");
    try {
      await registerUser(values).unwrap();
      reset();
    } catch (error: unknown) {
      const status = getErrorStatus(error);
      let message = `Не вдалося зареєструватися: ${getErrorMessage(error)}`;

      if (status === 409) {
        message = "Такий користувач вже існує.";
      } else if (status === "FETCH_ERROR" || status === "TIMEOUT_ERROR") {
        message = "Не вдалося з'єднатися із сервером.";
      } else if (typeof status === "number" && status >= 500) {
        message = "Помилка сервера. Спробуйте пізніше.";
      }

      setError("root", { type: "server", message });
    }
  };

  return (
    <div className="auth-card">
      <h2>Створити акаунт</h2>
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <label className="auth-field">
          Електронна пошта
          <input
            type="email"
            autoComplete="email"
            {...register("email", {
              required: "Введіть електронну пошту.",
              maxLength: {
                value: 254,
                message: "Електронна пошта задовга.",
              },
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Введіть коректну електронну пошту.",
              },
              onChange: () => clearErrors("root"),
            })}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && (
            <span className="auth-error" role="alert">
              {errors.email.message}
            </span>
          )}
        </label>

        <label className="auth-field">
          Пароль
          <input
            type="password"
            autoComplete="new-password"
            {...register("password", {
              required: "Введіть пароль.",
              minLength: {
                value: 8,
                message: "Пароль має містити щонайменше 8 символів.",
              },
              maxLength: {
                value: 128,
                message: "Пароль не може бути довшим за 128 символів.",
              },
              onChange: () => clearErrors("root"),
            })}
            aria-invalid={Boolean(errors.password)}
          />
          {errors.password && (
            <span className="auth-error" role="alert">
              {errors.password.message}
            </span>
          )}
        </label>

        {errors.root?.message && (
          <p className="auth-error" role="alert">
            {errors.root.message}
          </p>
        )}

        {isSuccess && (
          <p role="status">Реєстрація успішна</p>
        )}

        <button
          className="auth-submit"
          type="submit"
          disabled={isLoading || isSubmitting}
        >
          {isLoading || isSubmitting ? "Реєстрація..." : "Зареєструватися"}
        </button>
      </form>
    </div>
  );
}

export function LoginForm({ onLoginSuccess }: AuthFormProps) {
  const [loginUser, { isLoading }] = useLoginMutation();
  const {
    register,
    handleSubmit,
    clearErrors,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    mode: "onChange",
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginFormValues) => {
    clearErrors("root");
    try {
      await loginUser(values).unwrap();
      onLoginSuccess();
    } catch (error: unknown) {
      const status = getErrorStatus(error);
      let message = `Не вдалося увійти: ${getErrorMessage(error)}`;

      if (isEmailNotFoundError(error)) {
        message = "Такого користувача не існує.";
      } else if (status === 401) {
        message = "Неправильний пароль.";
      } else if (status === "FETCH_ERROR" || status === "TIMEOUT_ERROR") {
        message = "Не вдалося з'єднатися із сервером.";
      } else if (typeof status === "number" && status >= 500) {
        message = "Помилка сервера. Спробуйте пізніше.";
      }

      setError("root", { type: "server", message });
    }
  };

  return (
    <div className="auth-card">
      <h2>Увійти в акаунт</h2>
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <label className="auth-field">
          Електронна пошта
          <input
            type="email"
            autoComplete="email"
            {...register("email", {
              required: "Введіть електронну пошту.",
              maxLength: {
                value: 254,
                message: "Електронна пошта задовга.",
              },
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Введіть коректну електронну пошту.",
              },
              onChange: () => clearErrors("root"),
            })}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && (
            <span className="auth-error" role="alert">
              {errors.email.message}
            </span>
          )}
        </label>

        <label className="auth-field">
          Пароль
          <input
            type="password"
            autoComplete="current-password"
            {...register("password", {
              required: "Введіть пароль.",
              onChange: () => clearErrors("root"),
            })}
            aria-invalid={Boolean(errors.password)}
          />
          {errors.password && (
            <span className="auth-error" role="alert">
              {errors.password.message}
            </span>
          )}
        </label>

        {errors.root?.message && (
          <p className="auth-error" role="alert">
            {errors.root.message}
          </p>
        )}

        <button
          className="auth-submit"
          type="submit"
          disabled={isLoading || isSubmitting}
        >
          {isLoading || isSubmitting ? "Виконується вхід..." : "Увійти"}
        </button>
      </form>
    </div>
  );
}

export function AuthForm({ onLoginSuccess }: AuthFormProps) {
  return (
    <section className="auth-section" aria-label="Реєстрація та авторизація">
      <RegisterForm />
      <LoginForm onLoginSuccess={onLoginSuccess} />
    </section>
  );
}
