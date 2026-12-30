import { sectionMetadata } from "@/lib/metadata";
import NotionContentPage from "../components/NotionContentPage";

export const revalidate = 60;
export const metadata = sectionMetadata("/books", "Robin 的书架。");

export default function BooksPage() {
  return <NotionContentPage slug="books" zh="书架" en="Bookshelf" />;
}
