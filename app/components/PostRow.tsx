import Link from "next/link";
import { formatDate } from "@/lib/date";
import type { Post } from "@/schema/post";

export default function PostRow({
  post,
  shortDate = false,
  showSummary = false,
}: {
  post: Post;
  shortDate?: boolean;
  showSummary?: boolean;
}) {
  const date = post.date ? formatDate(post.date) : "";
  return (
    <Link
      href={`/posts/${encodeURIComponent(post.slug ?? post.id)}`}
      className="flex items-baseline justify-between gap-4 py-[13px] text-base leading-[1.6] hover:text-bl-acc md:text-[17px]"
    >
      <span className="min-w-0 text-balance [overflow-wrap:anywhere]">
        {post.title}
        {showSummary && post.summary && (
          <span className="mt-1 line-clamp-2 text-sm leading-relaxed text-pretty text-bl-muted">{post.summary}</span>
        )}
      </span>
      {date && (
        <time dateTime={date} className="shrink-0 text-[13px] text-bl-muted tabular-nums md:text-sm">
          {(shortDate ? date.slice(5) : date).replaceAll("-", ".")}
        </time>
      )}
    </Link>
  );
}
