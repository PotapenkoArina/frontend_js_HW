import { baseApi } from "../../../shared/api/baseApi";
import type { Category, Post } from "../model/post";

function isCategory(value: unknown): value is Category {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "number" &&
    "name" in value &&
    typeof value.name === "string"
  );
}

function isPost(value: unknown): value is Post {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "number" &&
    "name" in value &&
    typeof value.name === "string" &&
    "content" in value &&
    typeof value.content === "string" &&
    (!("category" in value) || value.category === null || isCategory(value.category))
  );
}

function validatePosts(response: unknown): Post[] {
  if (!Array.isArray(response)) {
    throw new Error("Бекенд повернув дописи у неочікуваному форматі.");
  }

  const posts: unknown[] = response;
  if (!posts.every(isPost)) {
    throw new Error("Бекенд повернув дописи у неочікуваному форматі.");
  }

  return posts;
}

export const postsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPosts: builder.query<Post[], void>({
      query: () => ({
        url: "/posts",
        credentials: "same-origin",
      }),
      transformResponse: validatePosts,
    }),
  }),
});

export const { useGetPostsQuery } = postsApi;
