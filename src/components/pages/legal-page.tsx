import Link from "next/link";
import { APP_VERSION, LEGAL_LINKS } from "@/lib/constants";

const copy: Record<string, { title: string; body: string[] }> = {
  terms: {
    title: "User Agreement",
    body: [
      "Qsouce is a study community for students. You are responsible for the content you post, the links you share, and the accuracy of academic help you provide.",
      "Do not post illegal material, private exam leaks, copyrighted paid resources, harassment, spam, or content designed to mislead students.",
      "Every post must belong to a space or subspace. Moderators may remove posts, restrict access, or log moderation actions when community rules are broken.",
    ],
  },
  privacy: {
    title: "Privacy Policy",
    body: [
      "Qsouce stores account, profile, preference, moderation, voting, saved, and notification data needed to operate the service.",
      "Small avatars and banners may be stored in Supabase Storage. Large files and PDFs should be shared as external links, not uploaded to Qsouce.",
      "You can change visibility preferences, block content, update email settings, or request account deletion from settings.",
    ],
  },
  "content-policy": {
    title: "Content Policy",
    body: [
      "Posts should help students learn, ask, revise, or find legitimate resources. Meme content must remain harmless and rule-abiding.",
      "Unsupported media links become normal external link cards. Users may not submit raw iframe HTML or unsafe embeds.",
      "Reports should be specific and useful. Accepted reports may affect Aura and moderation outcomes.",
    ],
  },
  "moderator-guidelines": {
    title: "Moderator Guidelines",
    body: [
      "Moderators should act consistently, record removal reasons, and avoid conflicts of interest.",
      "Private subspace join requests must be judged by the posted questions and rules, not personal preference.",
      "Use the moderation queue for reports, approvals, removals, edited content, join requests, and unmoderated items.",
    ],
  },
  accessibility: {
    title: "Accessibility",
    body: [
      "Qsouce uses system fonts, visible focus states, compact labels, and reduced-motion support.",
      "The mobile layout avoids cropped dialogs by using drawers and bottom sheets for constrained screens.",
      "Report accessibility problems through Contact or Report Abuse so they can be tracked.",
    ],
  },
  help: {
    title: "Help",
    body: [
      "Use the search bar for posts, spaces, subspaces, users, resources, flairs, and subjects.",
      "Create posts from the Create screen and choose a target subspace before publishing.",
      "For private subspaces, answer join questions and wait for owner or moderator review.",
    ],
  },
  contact: {
    title: "Contact",
    body: [
      "For support, moderation escalation, or account issues, send a concise message with your username and relevant links.",
      "Qsouce does not provide private chat between users in this MVP.",
      "Security or abuse reports should use Report Abuse when the issue concerns harmful content.",
    ],
  },
  "report-abuse": {
    title: "Report Abuse",
    body: [
      "Use report actions on posts and comments for content-specific issues.",
      "Include the target link, rule concern, and any safety risk. Do not include sensitive personal documents unless required.",
      "Moderators review reports through the queue and may remove content or restrict users.",
    ],
  },
  status: {
    title: "Status",
    body: [
      "The MVP status page reports app version, PWA shell health, and Supabase connectivity once production environment variables are configured.",
      "Offline mode shows only the offline screen. Posts, PDFs, and Supabase responses are not cached.",
      `Current app version: ${APP_VERSION}.`,
    ],
  },
};

export function LegalPage({ slug }: { slug: keyof typeof copy }) {
  const page = copy[slug];
  return (
    <main className="min-h-dvh bg-bg px-4 py-6 text-text">
      <div className="mx-auto max-w-3xl">
        <Link href="/auth" className="text-sm font-semibold text-accent-strong">Qsouce</Link>
        <article className="mt-4 rounded-card border border-line bg-panel p-4">
          <h1 className="text-xl font-semibold">{page.title}</h1>
          <div className="mt-4 grid gap-3 text-sm leading-6 text-muted">
            {page.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </article>
        <footer className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
          {LEGAL_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-text">{link.label}</Link>
          ))}
        </footer>
      </div>
    </main>
  );
}

