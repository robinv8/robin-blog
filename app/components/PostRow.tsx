import { postPath } from "@/lib/i18n";
import Link from "next/link";
import { formatDate } from "@/lib/date";
import { getTags } from "@/lib/tags";
import type { Post } from "@/schema/post";
import styles from "./PostList.module.css";

function Match({ text, query }: { text: string; query: string }) {
  if (!query) return text;
  const index = text.toLowerCase().indexOf(query.toLowerCase());
  if (index === -1) return text;
  const end = index + query.length;
  return <>{text.slice(0, index)}<mark>{text.slice(index, end)}</mark>{text.slice(end)}</>;
}

export default function PostRow({
  post,
  shortDate = false,
  showSummary = false,
  showTags = false,
  query = "",
}: {
  post: Post;
  shortDate?: boolean;
  showSummary?: boolean;
  showTags?: boolean;
  query?: string;
}) {
  const date = post.date ? formatDate(post.date) : "";
  const tags = showTags ? getTags(post) : [];
  return (
    <div className={styles.row}>
      <Link href={postPath(post)} className={styles.entry}>
        <span className={styles.label}>
          <span><Match text={post.title ?? ""} query={query} /></span>
          {showSummary && post.summary && (
            <span className={styles.excerpt}><Match text={post.summary} query={query} /></span>
          )}
        </span>
        {date && (
          <time dateTime={date}>{(shortDate ? date.slice(5) : date).replaceAll("-", ".")}</time>
        )}
      </Link>
      {tags.length > 0 && (
        <div className={styles.topics}>
          {tags.map(tag => (
            <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`}>
              <Match text={tag} query={query} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
