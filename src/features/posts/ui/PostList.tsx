import type { Post } from "../../../entities/post/model/post";
import { PostCard } from "../../../entities/post/ui/PostCard";

type PostListProps = {
  posts: Post[];
};

export function PostList({ posts }: PostListProps) {
  return (
    <ul className="fruit-list">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </ul>
  );
}