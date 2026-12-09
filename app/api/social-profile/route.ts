import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { accounts } from "@/db/schema";
import { getAccount, originMatches } from "@/lib/account-session";
import { fields } from "@/lib/account-model";
import { socialProfileSchema } from "@/lib/social-profile";
const schema = z.object({ social: socialProfileSchema, education: z.record(z.string().trim().max(300)) });
const fail = (error:string,status=400) => NextResponse.json({error},{status});
export async function POST(request:Request) {
  if (!originMatches(request)) return fail("Request not accepted.",403);
  const account = await getAccount();
  if (!account) return fail("Please sign in again.",401);
  const raw = await request.text();
  if (raw.length > 180000) return fail("Profile is too large.",413);
  const input = schema.safeParse(await Promise.resolve().then(()=>JSON.parse(raw)).catch(()=>null));
  if (!input.success) return fail("Check your profile fields and photo size.");
  const {social,education} = input.data;
  const details = Object.fromEntries(Object.keys(fields[account.role]).map(k=>[k,education[k]??""]));
  if (details.graduation && !z.string().date().safeParse(details.graduation).success) return fail("Enter a valid graduation date.");
  if (details.orcid && !/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i.test(details.orcid)) return fail("Enter a valid ORCID.");
  if (social.discoverable && account.role === "Student" && (!details.university || !social.course)) return fail("Enter your university and course code to join classmate discovery.");
  const profiles = JSON.parse(account.profiles);
  const [saved] = await getDb().update(accounts).set({profiles:JSON.stringify({...profiles,[account.role]:{...profiles[account.role],...details},social}),profileComplete:true}).where(and(eq(accounts.id,account.userId),eq(accounts.profiles,account.profiles),eq(accounts.role,account.role))).returning({id:accounts.id});
  return saved ? NextResponse.json({ok:true}) : fail("Your profile changed. Reload and try again.",409);
}
