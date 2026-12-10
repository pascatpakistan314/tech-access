import AccountHub from "@/components/site/AccountHub";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;
export async function generateMetadata() {
    return pageMetadata({ title: "Account", description: "Track orders, see your wishlist and get help at Tech Accessories.", path: "/account" });
}

export default function AccountPage() {
    return <AccountHub />;
}
