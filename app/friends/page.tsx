import type { Metadata } from "next";
import NotionContentPage from "../components/NotionContentPage";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "友链",
};

export default function FriendsPage() {
  return <NotionContentPage slug="friends" zh="友链" en="Friends" />;
}
