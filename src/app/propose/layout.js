import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";

export default async function ProposeLayout({ children }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return children;
}