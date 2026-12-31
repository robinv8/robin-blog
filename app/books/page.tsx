import { hasBooks } from "@/lib/notion/books";
import { sectionMetadata } from "@/lib/metadata";
import NotionContentPage from "../components/NotionContentPage";

export const revalidate = 60;
export async function generateMetadata() {
  return {
    ...sectionMetadata("/books", "Robin 的书架。"),
    robots: { index: await hasBooks(), follow: true },
  };
}

export default function BooksPage() {
  return <NotionContentPage slug="books" zh="书架" en="Bookshelf" />;
}
