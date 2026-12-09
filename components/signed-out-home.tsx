import { BookOpen, CalendarDays, Sparkles, ArrowUpRight } from "lucide-react";
import { AccountSignIn } from "./account-sign-in";

export function SignedOutHome({ error }: { initialOpen?: boolean; error?: string }) {
  return <main className="pl-welcome">
    <header className="pl-welcome-header">
      <a className="pl-logo" href="/"><img src="/promptbot.png" alt="" width={40} height={40}/><span className="promptlife-global-wordmark">PROMPTLIFE AI</span></a>
      <a className="pl-demo" href="/demo">Explore the demo <ArrowUpRight size={16}/></a>
    </header>
    <div className="pl-welcome-grid">
      <section className="pl-intro" aria-labelledby="pl-welcome-title">
        <span className="pl-eyebrow">YOUR ACADEMIC WORKSPACE</span>
        <h1 id="pl-welcome-title">Study smarter.<br/>Learn with confidence.</h1>
        <p>Make sense of assignments, organize your ideas, and learn how to ask better questions with AI.</p>
        <div className="pl-feature"><span><Sparkles size={20}/></span><div><h3>Build better prompts</h3><p>Turn your ideas into clear, useful questions.</p></div></div>
        <div className="pl-feature"><span><CalendarDays size={20}/></span><div><h3>Stay on top of assignments</h3><p>Break academic work into manageable steps.</p></div></div>
        <div className="pl-feature"><span><BookOpen size={20}/></span><div><h3>Keep your learning organized</h3><p>Save prompts and resources in your workspace.</p></div></div>
        <img className="pl-study-mascot" src="/promptbot.png" alt="" width={160} height={160}/>
      </section>
      <AccountSignIn error={error}/>
    </div>
    <footer className="pl-welcome-footer"><span>PromptLife AI · Built for learning</span><nav aria-label="Legal"><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav></footer>
  </main>;
}
