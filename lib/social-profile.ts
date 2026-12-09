import { z } from "zod";
const profileLink = (hosts: string[]) => z.string().trim().max(500).refine(value => {
  if (!value) return true;
  try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password && !url.port && hosts.includes(url.hostname.toLowerCase()); } catch { return false; }
}, "Enter a valid HTTPS profile URL.").default("");
export const socialProfileSchema = z.object({
  headline: z.string().trim().max(120), bio: z.string().trim().max(1500),
  experience: z.string().trim().max(2000), projects: z.string().trim().max(2000),
  skills: z.string().trim().max(400), course: z.string().trim().max(100),
  photo: z.string().max(160000).refine(v => v === "" || /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(v), "Use a valid JPEG photo."),
  discoverable: z.boolean(),
  github: profileLink(["github.com", "www.github.com"]),
  linkedin: profileLink(["linkedin.com", "www.linkedin.com"]),
  handshake: profileLink(["joinhandshake.com", "www.joinhandshake.com", "app.joinhandshake.com"]),
});
export type SocialProfile = z.infer<typeof socialProfileSchema>;
export const emptySocial: SocialProfile = {headline:"",bio:"",experience:"",projects:"",skills:"",course:"",photo:"",discoverable:false,github:"",linkedin:"",handshake:""};
export function readSocial(value: unknown): SocialProfile {
  const result = socialProfileSchema.safeParse(value);
  return result.success ? result.data : emptySocial;
}
