import { UserRound } from "lucide-react";
import { readSocial } from "@/lib/social-profile";
import Home from "@/components/promptlife-home";
import { SignedOutHome } from "@/components/signed-out-home";
import { getUser } from "./auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getUser();
  if (!user) return <SignedOutHome/>;
  let photo = "";
  try { photo = readSocial(JSON.parse(user.profiles).social).photo; } catch { /* Default avatar. */ }
  const account = <a href="/profile" className="account-link pl-header-avatar" aria-label="My profile" title="My profile">{photo ? <img src={photo} alt="" width={36} height={36}/> : <UserRound size={19} aria-hidden="true"/>}</a>;
  return <Home account={account} userId={user.userId}/>;
}
