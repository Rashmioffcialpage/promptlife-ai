import { requireUser } from "../auth";
import ProfileForm from "./profile-form";
import "../profile/profile.css";
export const dynamic = "force-dynamic";
export default async function SettingsPage() {
 const user = await requireUser("/settings");
 return <ProfileForm userId={user.userId} role={user.role} accountRoles={user.roles} name={user.fullName} email={user.email}/>;
}
