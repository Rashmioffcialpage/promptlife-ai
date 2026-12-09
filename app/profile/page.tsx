import { requireUser } from "../auth";
import { routeForRole } from "@/lib/account-model";
import { readSocial } from "@/lib/social-profile";
import SocialProfile from "./social-profile";
import "./profile.css";
export const dynamic = "force-dynamic";
export default async function ProfilePage({searchParams}:{searchParams:Promise<{start?:string}>}) {
 const user=await requireUser("/profile");
 const profiles=JSON.parse(user.profiles);
 const query=await searchParams;
 return <SocialProfile name={user.fullName} role={user.role} education={profiles[user.role]??{}} social={readSocial(profiles.social)} dashboard={routeForRole(user.role)} onboarding={query.start==="1"&&!user.profileComplete}/>;
}
