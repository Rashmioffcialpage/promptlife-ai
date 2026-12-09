import "./dashboard.css";
import { redirect } from "next/navigation";
import { LayoutDashboard, LogOut, UserRound, BookOpen, FolderOpen, Heart, Target, Sparkles, ClipboardList } from "lucide-react";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { courseWorkspaces, promptHistory } from "@/db/schema";
import { readSocial } from "@/lib/social-profile";
import { routeForRole } from "@/lib/account-model";
import { requireUser } from "@/app/auth";
import { HistoryClient } from "@/app/account/history-client";

export const dynamic = "force-dynamic";
const dashboardCopy = {
  Student: "Plan assignments, prepare prompts, and review your saved work.",
  Professor: "Organize coursework guidance and share assignment templates.",
  Researcher: "Organize research prompts, reference files, and project workspaces.",
};

export default async function DashboardPage({ params }: { params: Promise<{ role: string }> }) {
  const user = await requireUser("/account");
  if (!user.profileComplete) redirect("/profile?start=1");
  if ((await params).role !== user.role.toLowerCase()) redirect(routeForRole(user.role));
  const db = getDb();
  const [items, workspaces] = await Promise.all([
    db.select().from(promptHistory).where(eq(promptHistory.userId, user.userId)).orderBy(desc(promptHistory.createdAt)).limit(50),
    db.select().from(courseWorkspaces).where(eq(courseWorkspaces.userId, user.userId)).orderBy(desc(courseWorkspaces.createdAt)),
  ]);
  let photo = "";
  try { photo = readSocial(JSON.parse(user.profiles).social).photo; } catch { /* Keep the default avatar if profile data is unavailable. */ }
  const firstName = user.fullName.trim().split(/\s+/)[0];
  return <main className="pl-dashboard" id="overview">
    <aside className="pl-dashboard-sidebar">
      <a className="pl-dashboard-brand" href="/" aria-label="PromptLife AI home"><img src="/promptbot.png" alt="" width={44} height={44}/><span className="promptlife-global-wordmark">PROMPTLIFE AI</span></a>
      <p className="pl-nav-label">Workspace</p>
      <nav aria-label="Dashboard navigation">
        <a className="pl-nav-current" href="#overview"><LayoutDashboard size={19}/>Overview</a>
        <a href="/"><Sparkles size={19}/>Create a prompt</a>
        <a href="/assignments"><ClipboardList size={19}/>Assignments</a>
        <a href="#workspaces"><FolderOpen size={19}/>Workspaces</a>
        <a href="#recent-prompts"><BookOpen size={19}/>Saved prompts</a>
        <a href="#favorites"><Heart size={19}/>Favorites</a>
        <a href="#learning-progress"><Target size={19}/>Learning progress</a>
      </nav>
      <div className="pl-dashboard-account">
        <p className="pl-nav-label">Account</p>
        <a href="/profile"><UserRound size={19}/> {user.roles.length > 1 ? "Profile & role" : "My profile"}</a>
        <form action="/api/auth/sign-out" method="post"><button type="submit"><LogOut size={19}/>Sign out</button></form>
      </div>
    </aside>
    <div className="pl-dashboard-content">
      <header className="pl-dashboard-top"><span>{user.role} workspace</span><a href="/profile" className="pl-dashboard-user"><span className="pl-dashboard-avatar" style={{ overflow: "hidden", flexShrink: 0 }}>{photo ? <img src={photo} alt="" width={44} height={44} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%", display: "block" }} /> : <UserRound size={18}/>}</span><span>{user.fullName}<small>{user.role}</small></span></a></header>
      <section className="pl-dashboard-welcome"><div><p className="pl-nav-label">Your academic workspace</p><h1>Welcome, {firstName}.</h1><p>{dashboardCopy[user.role]}</p><a className="pl-dashboard-cta" href="/"><Sparkles size={17}/>Create a prompt</a></div><img src="/promptbot.png" alt="PromptLife student robot" width={168} height={168}/></section>
      <HistoryClient userId={user.userId} initialItems={items} initialWorkspaces={workspaces}/>
    </div>
  </main>;
}
