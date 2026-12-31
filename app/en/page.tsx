import { pageMetadata } from "@/lib/metadata";
import Home from "../page";

export const revalidate = 300;
const title = "Robin Ren | Independent Developer and Founding Engineer at MindFly Lab";
const description = "I build AI products in Hangzhou and experiment with 3D printing and electronics. Here you’ll find my projects, notes on software and stories from everyday life.";

export const metadata = {
  ...pageMetadata("/en", title, description, { lang: "en", bilingual: true }),
  title: { absolute: title },
};

export default Home;
