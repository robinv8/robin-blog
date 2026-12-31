import { articleMetadata, articleParams, renderArticle, type Props } from "@/app/posts/[slug]/article";

export const revalidate = 300;

export function generateMetadata(props: Props) {
  return articleMetadata(props, "zh");
}

export default function BlogPost(props: Props) {
  return renderArticle(props, "zh");
}

export function generateStaticParams() {
  return articleParams("zh");
}
