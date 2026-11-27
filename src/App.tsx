import { useEffect, useState } from "react";
import "./App.css";
import { Header } from "./components/Header";
import { PostList } from "./components/PostList";
import { AuthForm } from "./components/AuthForm";
import { fetchPosts } from "./api/posts";
import { useGetMeQuery } from "./api/baseApi";
import type { Post } from "./types/post";

function App() {
  const [hasJustLoggedIn, setHasJustLoggedIn] = useState(false);
  const {
    data: currentUser,
    isLoading: isUserLoading,
    isFetching: isUserFetching,
    isError: isUserError,
  } = useGetMeQuery();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchPosts(controller.signal)
      .then(setPosts)
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Не вдалося завантажити дописи.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <div className="app">
      <Header title="Публікації" />
      {isUserLoading || isUserFetching ? (
        <p role="status">Перевірка авторизації...</p>
      ) : currentUser && !isUserError ? (
        <>
          {hasJustLoggedIn && <p role="status">Виконано вхід</p>}
          <p>Ви увійшли як <strong>{currentUser.email}</strong></p>
        </>
      ) : (
        <>
          {isUserError && (
            <p role="alert">Не вдалося перевірити авторизацію.</p>
          )}
          <AuthForm onLoginSuccess={() => setHasJustLoggedIn(true)} />
        </>
      )}

      <main className="products-section">
        <h2>Останні дописи</h2>
        {isLoading && <p role="status">Завантаження дописів...</p>}
        {error && (
          <div role="alert">
            <p>{error}</p>
          </div>
        )}
        {!isLoading && !error && posts.length === 0 && (
          <p>Дописів поки немає.</p>
        )}
        {!isLoading && !error && posts.length > 0 && <PostList posts={posts} />}
      </main>
    </div>
  );
}

export default App;
