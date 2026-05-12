import Link from "next/link";
import { notFound } from "next/navigation";
import { Shield, SlidersHorizontal } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { moderationDecisionAction, updateSubspaceSettingsAction } from "@/lib/actions/content";
import { getModerationQueue, getSubspace } from "@/lib/server/queries";
import { seedProfiles } from "@/lib/seed-data";
import { compactNumber, toTitleCase } from "@/lib/utils";

type ModSection =
  | "moderation"
  | "settings"
  | "general"
  | "rules"
  | "flairs"
  | "members"
  | "join-requests"
  | "mod-log";

const settingsNav: { section: ModSection; label: string; href: (slug: string) => string }[] = [
  { section: "settings", label: "Overview", href: (slug) => `/s/${slug}/settings` },
  { section: "general", label: "General", href: (slug) => `/s/${slug}/settings/general` },
  { section: "rules", label: "Rules", href: (slug) => `/s/${slug}/settings/rules` },
  { section: "flairs", label: "Flairs", href: (slug) => `/s/${slug}/settings/flairs` },
  { section: "members", label: "Members", href: (slug) => `/s/${slug}/settings/members` },
  { section: "join-requests", label: "Join Requests", href: (slug) => `/s/${slug}/settings/join-requests` },
  { section: "mod-log", label: "Mod Log", href: (slug) => `/s/${slug}/settings/mod-log` },
];

function ModActionButton({
  action,
  children,
  danger = false,
}: {
  action: string;
  children: ReactNode;
  danger?: boolean;
}) {
  return (
    <Button type="submit" name="action" value={action} size="sm" variant={danger ? "danger" : "secondary"}>
      {children}
    </Button>
  );
}

export async function SubspaceModToolsPage({
  slug,
  section = "moderation",
}: {
  slug: string;
  section?: ModSection;
}) {
  const subspace = await getSubspace(slug);
  if (!subspace) notFound();
  const queue = await getModerationQueue();
  const mods = seedProfiles.filter((profile) => subspace.moderatorIds.includes(profile.id) || profile.id === subspace.ownerId);

  return (
    <div>
      <section className="border-b border-line bg-bg px-3 py-3 md:px-0">
        <div className="flex min-w-0 items-center gap-3">
          <Shield className="h-5 w-5 shrink-0 text-accent-strong" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-semibold">{subspace.name} mod tools</h1>
            <p className="mt-0.5 text-sm text-muted">Queue, members, rules, flairs, and private subspace controls.</p>
          </div>
        </div>
      </section>

      <div className="grid gap-3 px-3 py-3 md:px-0 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="hidden rounded-card border border-line bg-surface p-2 lg:block">
          <Link
            href={`/s/${slug}/moderation`}
            className={`flex h-9 items-center gap-2 rounded-md px-2 text-sm ${section === "moderation" ? "bg-surface-2 text-text" : "text-muted hover:bg-surface-hover hover:text-text"}`}
          >
            <Shield className="h-4 w-4" />
            Moderation
          </Link>
          <div className="mt-2 border-t border-line pt-2">
            {settingsNav.map((item) => (
              <Link
                key={item.section}
                href={item.href(slug)}
                className={`flex h-9 items-center gap-2 rounded-md px-2 text-sm ${section === item.section ? "bg-surface-2 text-text" : "text-muted hover:bg-surface-hover hover:text-text"}`}
              >
                <SlidersHorizontal className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </div>
        </aside>

        <div className="min-w-0">
          <div className="no-scrollbar mb-3 flex gap-1 overflow-x-auto lg:hidden">
            {[{ section: "moderation" as const, label: "Moderation", href: `/s/${slug}/moderation` }, ...settingsNav.map((item) => ({ section: item.section, label: item.label, href: item.href(slug) }))].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium ${section === item.section ? "border-accent bg-accent/15 text-accent-strong" : "border-line bg-surface text-muted"}`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {section === "moderation" ? (
            <section className="rounded-card border border-line bg-surface p-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold">Moderation Queue</h2>
                <span className="text-xs text-muted">{queue.length} items</span>
              </div>
              <div className="no-scrollbar mt-3 flex gap-1 overflow-x-auto">
                {["Needs Review", "Reported", "Removed", "Edited", "Join Requests", "Unmoderated"].map((tabName) => (
                  <span key={tabName} className="shrink-0 rounded-md border border-line px-2 py-1 text-xs text-muted">
                    {tabName}
                  </span>
                ))}
              </div>
              <div className="mt-3 grid gap-2">
                {queue.map((item) => (
                  <form key={item.id} action={moderationDecisionAction} className="rounded-md border border-line bg-surface-2 p-3">
                    <input type="hidden" name="itemId" value={item.id} />
                    <input type="hidden" name="subspaceId" value={subspace.id} />
                    <input type="hidden" name="targetType" value={item.tab === "join_requests" ? "join_request" : "post"} />
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="mt-1 text-xs text-muted">{item.detail} - @{item.actor}</p>
                    <div className="mt-2 grid gap-2 md:grid-cols-[1fr_auto]">
                      <Input name="reason" placeholder="Removal/rejection reason or rule reference" />
                      <div className="flex flex-wrap gap-2">
                        <ModActionButton action="approve">Approve</ModActionButton>
                        <ModActionButton action="reject">Reject</ModActionButton>
                        <ModActionButton action="remove" danger>Remove</ModActionButton>
                        <ModActionButton action="restore">Restore</ModActionButton>
                        <ModActionButton action="lock">Lock</ModActionButton>
                        <ModActionButton action="pin">Pin</ModActionButton>
                        <ModActionButton action="mark_mature">Mature</ModActionButton>
                        <ModActionButton action="ban_user" danger>Ban</ModActionButton>
                        <ModActionButton action="mute_user">Mute</ModActionButton>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs">
                      <Link href={`/profile/${item.actor}`} className="text-accent-strong hover:text-text">View user profile panel</Link>
                      <Link href={`/s/${slug}`} className="text-accent-strong hover:text-text">View post context</Link>
                      <Link href={`/s/${slug}/settings/mod-log`} className="text-accent-strong hover:text-text">View mod log</Link>
                    </div>
                  </form>
                ))}
              </div>
            </section>
          ) : null}

          {section === "settings" || section === "general" ? (
            <section className="rounded-card border border-line bg-surface p-3">
              <h2 className="text-sm font-semibold">General settings</h2>
              <form action={updateSubspaceSettingsAction} className="mt-3 grid gap-3">
                <input type="hidden" name="subspaceId" value={subspace.id} />
                <label className="grid gap-1 text-xs text-muted">
                  Posting mode
                  <Select name="postingMode" defaultValue={subspace.postingMode}>
                    <option value="open">open</option>
                    <option value="approval_required">approval_required</option>
                    <option value="mods_only">mods_only</option>
                  </Select>
                </label>
                <label className="grid gap-1 text-xs text-muted">
                  Join mode
                  <Select name="joinMode" defaultValue={subspace.joinMode}>
                    <option value="open">open</option>
                    <option value="request_required">request_required</option>
                    <option value="invite_only">invite_only</option>
                  </Select>
                </label>
                <Button type="submit" variant="primary" className="justify-self-start">Save settings</Button>
              </form>
            </section>
          ) : null}

          {section === "rules" ? (
            <section className="rounded-card border border-line bg-surface p-3">
              <h2 className="text-sm font-semibold">Rules</h2>
              <form action={moderationDecisionAction} className="mt-3 grid gap-2">
                <input type="hidden" name="subspaceId" value={subspace.id} />
                <input type="hidden" name="targetType" value="subspace_rules" />
                {Array.from({ length: 5 }, (_, index) => (
                  <Input key={index} name={`rule-${index}`} defaultValue={subspace.rules[index] ?? ""} placeholder={`Rule ${index + 1}`} />
                ))}
                <Button type="submit" name="action" value="update_rules" variant="primary" className="justify-self-start">Save rules</Button>
              </form>
            </section>
          ) : null}

          {section === "flairs" ? (
            <section className="rounded-card border border-line bg-surface p-3">
              <h2 className="text-sm font-semibold">Post and user flairs</h2>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-muted">Post flairs</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {["Question", "Notes", "PDF", "Suggestion", "Board Question", "Model Test", "Solution", "Discussion", "Important Notice", "Admission", "BCS", "Meme", "Resource", "Solved"].map((flair) => (
                      <span key={flair} className="rounded-md border border-line px-2 py-1 text-xs text-muted">{flair}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted">User flairs</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {["Helper", "Top Contributor", "Moderator", "Subject Expert", "Batch/Exam tag"].map((flair) => (
                      <span key={flair} className="rounded-md border border-line px-2 py-1 text-xs text-muted">{flair}</span>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {section === "members" ? (
            <section className="rounded-card border border-line bg-surface p-3">
              <h2 className="text-sm font-semibold">Members and moderators</h2>
              <div className="mt-3 grid gap-2">
                {mods.map((profile) => (
                  <form key={profile.id} action={moderationDecisionAction} className="flex flex-wrap items-center gap-2 rounded-md border border-line bg-surface-2 p-2">
                    <input type="hidden" name="subspaceId" value={subspace.id} />
                    <input type="hidden" name="targetType" value="user" />
                    <input type="hidden" name="targetId" value={profile.id} />
                    <span className="min-w-0 flex-1 text-sm">
                      <span className="block truncate font-medium">{profile.displayName}</span>
                      <span className="block text-xs text-muted">@{profile.username} - {compactNumber(profile.aura)} Aura</span>
                    </span>
                    <ModActionButton action="add_moderator">Add mod</ModActionButton>
                    <ModActionButton action="edit_permissions">Permissions</ModActionButton>
                    <ModActionButton action="remove_moderator" danger>Remove mod</ModActionButton>
                    <ModActionButton action="mute_user">Mute</ModActionButton>
                    <ModActionButton action="ban_user" danger>Ban</ModActionButton>
                    <ModActionButton action="unban_user">Unban</ModActionButton>
                  </form>
                ))}
              </div>
            </section>
          ) : null}

          {section === "join-requests" ? (
            <section className="rounded-card border border-line bg-surface p-3">
              <h2 className="text-sm font-semibold">Join requests</h2>
              <form action={moderationDecisionAction} className="mt-3 grid gap-2">
                <input type="hidden" name="subspaceId" value={subspace.id} />
                <input type="hidden" name="targetType" value="join_questions" />
                {Array.from({ length: 5 }, (_, index) => (
                  <Textarea key={index} name={`question-${index}`} defaultValue={subspace.joinQuestions[index] ?? ""} placeholder={`Join question ${index + 1}`} />
                ))}
                <Button type="submit" name="action" value="update_join_questions" variant="primary" className="justify-self-start">Save questions</Button>
              </form>
              <div className="mt-4 grid gap-2">
                {queue.filter((item) => item.tab === "join_requests").map((item) => (
                  <form key={item.id} action={moderationDecisionAction} className="rounded-md border border-line bg-surface-2 p-3">
                    <input type="hidden" name="itemId" value={item.id} />
                    <input type="hidden" name="subspaceId" value={subspace.id} />
                    <input type="hidden" name="targetType" value="join_request" />
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="mt-1 text-xs text-muted">{item.detail}</p>
                    <Input name="reason" className="mt-2" placeholder="Optional rejection note and cooldown reason" />
                    <div className="mt-2 flex gap-2">
                      <ModActionButton action="approve_join_request">Approve</ModActionButton>
                      <ModActionButton action="reject_join_request" danger>Reject</ModActionButton>
                    </div>
                  </form>
                ))}
              </div>
            </section>
          ) : null}

          {section === "mod-log" ? (
            <section className="rounded-card border border-line bg-surface p-3">
              <h2 className="text-sm font-semibold">Mod log</h2>
              <div className="mt-3 grid gap-2 md:grid-cols-4">
                <Input placeholder="Filter action" />
                <Input placeholder="Filter mod" />
                <Input placeholder="Filter target" />
                <Input type="date" />
              </div>
              <div className="mt-3 grid gap-1 text-sm">
                {["queue_seeded", "approve_post", "remove_comment", "ban_user", "update_rules"].map((action, index) => (
                  <div key={action} className="grid gap-2 rounded-md border border-line bg-surface-2 p-2 md:grid-cols-[1fr_120px_120px]">
                    <span>{toTitleCase(action)}</span>
                    <span className="text-muted">mod-{index + 1}</span>
                    <span className="text-muted">target-{index + 1}</span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
