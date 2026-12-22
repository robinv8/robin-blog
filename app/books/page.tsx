import type { Metadata } from "next";
import NotionContentPage from "../components/NotionContentPage";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "书架",
};

export default function BooksPage() {
  return <NotionContentPage slug="books" zh="书架" en="Bookshelf" />;
}
