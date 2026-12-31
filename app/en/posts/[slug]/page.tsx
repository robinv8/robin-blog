import { articleMetadata, articleParams, renderArticle, type Props } from "@/app/posts/[slug]/article";

export const revalidate = 300;

export function generateMetadata(props: Props) {
  return articleMetadata(props, "en");
}

export default function BlogPost(props: Props) {
  return renderArticle(props, "en");
}

export function generateStaticParams() {
  return articleParams("en");
}
