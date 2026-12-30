import { sectionMetadata } from "@/lib/metadata";
import NotionContentPage from "../components/NotionContentPage";

export const revalidate = 60;

export const metadata = sectionMetadata("/friends", "朋友们的个人站点。");

export default function FriendsPage() {
  return <NotionContentPage slug="friends" zh="友链" en="Friends" />;
}
