import { useGetPostsQuery } from "../../entities/post/api/postsApi";
import { PostList } from "../../features/posts/ui/PostList";

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "message" in error) {
    const message = error.message;
    if (typeof message === "string") {
      return message;
    }
  }

  if (typeof error === "object" && error !== null && "status" in error) {
    if (error.status === "FETCH_ERROR" || error.status === "TIMEOUT_ERROR") {
      return "Не вдалося з'єднатися із сервером.";
    }

    if (error.status === "PARSING_ERROR") {
      return "Бекенд повернув дописи у неочікуваному форматі.";
    }

    if (typeof error.status === "number") {
      return `Помилка сервера: ${error.status}`;
    }

    if ("error" in error && typeof error.error === "string") {
      return error.error;
    }
  }

  return "Не вдалося завантажити дописи.";
}

export function PostsPage() {
  const { data: posts = [], isLoading, isError, error } = useGetPostsQuery();

  return (
    <section className="products-section">
      <h2>Останні дописи</h2>
      {isLoading && <p role="status">Завантаження дописів...</p>}
      {isError && (
        <div role="alert">
          <p>{getErrorMessage(error)}</p>
        </div>
      )}
      {!isLoading && !isError && posts.length === 0 && (
        <p>Дописів поки немає.</p>
      )}
      {!isLoading && !isError && posts.length > 0 && (
        <PostList posts={posts} />
      )}
    </section>
  );
}
