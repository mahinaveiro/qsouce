import {
  deleteAccountAction,
  signOutAction,
  signOutEverywhereAction,
  updateEmailAction,
  updatePasswordAction,
} from "@/lib/actions/auth";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import {
  updateNotificationAction,
  updatePreferencesAction,
  updatePrivacyAction,
  updateProfileAction,
} from "@/lib/actions/settings";
import { FEED_SORTS } from "@/lib/constants";
import { getPreferences, getViewer } from "@/lib/server/queries";
import { PageHeader } from "@/components/pages/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/input";
import { cn, toTitleCase } from "@/lib/utils";

const SETTINGS_TABS = [
  { href: "/settings/account", key: "account", label: "Account" },
  { href: "/settings/profile", key: "profile", label: "Profile" },
  { href: "/settings/privacy", key: "privacy", label: "Privacy" },
  { href: "/settings/preferences", key: "preferences", label: "Preferences" },
  { href: "/settings/notifications", key: "notifications", label: "Notifications" },
  { href: "/settings/email", key: "email", label: "Email" },
];

function SettingsRow({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 border-b border-line py-3 last:border-b-0">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-0.5 text-xs leading-5 text-muted">{description}</p>
      </div>
      {children ?? <ChevronRight className="h-4 w-4 shrink-0 text-muted" />}
    </div>
  );
}

function CheckboxRow({
  name,
  label,
  defaultChecked,
  disabled = false,
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
  disabled?: boolean;
}) {
  return (
    <label className="flex min-h-11 items-center gap-3 rounded-md border border-line bg-bg-soft px-3 py-2 text-sm">
      <input
        name={name}
        type="checkbox"
        defaultChecked={defaultChecked}
        disabled={disabled}
        className="h-4 w-4 shrink-0"
      />
      <span className="min-w-0 flex-1">{label}</span>
    </label>
  );
}

export async function SettingsPage({ section }: { section: string }) {
  const [viewer, preferences] = await Promise.all([getViewer(), getPreferences()]);
  const title = toTitleCase(section);

  return (
    <div className="mx-auto max-w-[760px]">
      <PageHeader title={`${title} settings`} description="Compact controls for your Qsouce account." />
      <div className="no-scrollbar sticky top-12 z-20 flex gap-1 overflow-x-auto border-b border-line bg-bg px-3 py-2 md:px-0">
        {SETTINGS_TABS.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            className={cn(
              "shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150",
              item.key === section
                ? "border-accent bg-accent/15 text-accent-strong"
                : "border-line bg-surface text-muted hover:bg-surface-hover hover:text-text",
            )}
          >
            {item.label}
          </Link>
        ))}
      </div>
      <div className="grid gap-3 px-3 py-3 md:px-0">
        {section === "account" ? (
          <>
            <section className="rounded-card border border-line bg-surface p-3">
              <h2 className="text-sm font-semibold">Email and password</h2>
              <SettingsRow title="Email address" description="Change the email used for login and account recovery." />
              <SettingsRow title="Password" description="Use at least 8 characters and keep it unique." />
              <form action={updateEmailAction} className="mt-3 grid gap-2">
                <FieldLabel>
                  Change email
                  <Input type="email" name="email" required placeholder="new@email.com" />
                </FieldLabel>
                <Button type="submit" variant="secondary" className="justify-self-start">Change email</Button>
              </form>
              <form action={updatePasswordAction} className="mt-4 grid gap-2">
                <FieldLabel>
                  Change password
                  <Input type="password" name="password" required minLength={8} />
                </FieldLabel>
                <Button type="submit" variant="secondary" className="justify-self-start">Change password</Button>
              </form>
            </section>
            <section className="rounded-card border border-danger/50 bg-surface p-3">
              <h2 className="text-sm font-semibold">Account actions</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                <form action={signOutAction}><Button type="submit">Logout</Button></form>
                <form action={signOutEverywhereAction}><Button type="submit">Logout all devices</Button></form>
                <form action={deleteAccountAction}>
                  <ConfirmSubmitButton
                    variant="danger"
                    message="Delete your Qsouce account? This cannot be undone."
                  >
                    Delete account
                  </ConfirmSubmitButton>
                </form>
              </div>
            </section>
          </>
        ) : null}

        {section === "profile" ? (
          <form action={updateProfileAction} className="grid gap-3 rounded-card border border-line bg-surface p-3">
            <FieldLabel>
              Display name
              <Input name="displayName" defaultValue={viewer.displayName} />
            </FieldLabel>
            <FieldLabel>
              Bio
              <Textarea name="bio" defaultValue={viewer.bio} />
            </FieldLabel>
            <div className="grid gap-3 sm:grid-cols-2">
              <FieldLabel>
                Avatar URL
                <Input name="avatarUrl" placeholder="Supabase Storage avatar URL" />
              </FieldLabel>
              <FieldLabel>
                Banner URL
                <Input name="bannerUrl" placeholder="Supabase Storage banner URL" />
              </FieldLabel>
            </div>
            <CheckboxRow name="showFollowers" label="Show followers count" defaultChecked={viewer.showFollowers} />
            <CheckboxRow name="showActiveCommunities" label="Show active communities" defaultChecked={viewer.showActiveCommunities} />
            <CheckboxRow name="matureProfile" label="Mature profile" defaultChecked={viewer.matureProfile} />
            <Button type="submit" variant="primary" className="justify-self-start">Save profile</Button>
          </form>
        ) : null}

        {section === "privacy" ? (
          <form action={updatePrivacyAction} className="grid gap-3 rounded-card border border-line bg-surface p-3">
            <h2 className="text-sm font-semibold">Blocked and hidden content</h2>
            <FieldLabel>
              Blocked users
              <Input name="blockedUsers" placeholder="Comma-separated usernames" />
            </FieldLabel>
            <FieldLabel>
              Blocked spaces
              <Input name="blockedSpaces" placeholder="Comma-separated spaces" />
            </FieldLabel>
            <FieldLabel>
              Blocked subspaces
              <Input name="blockedSubspaces" placeholder="Comma-separated subspaces" />
            </FieldLabel>
            <FieldLabel>
              Blocked categories
              <Input name="blockedCategories" placeholder="Comma-separated categories" />
            </FieldLabel>
            <FieldLabel>
              Hide posts by flair
              <Input name="hiddenFlairs" placeholder="Meme, Spoiler" />
            </FieldLabel>
            <CheckboxRow name="hideMemeSpaces" label="Hide meme spaces" />
            <CheckboxRow name="hideAdmissionContent" label="Hide admission content" />
            <CheckboxRow name="hideBcsJobContent" label="Hide BCS/job content" />
            <Button type="submit" variant="primary" className="justify-self-start">Save privacy</Button>
          </form>
        ) : null}

        {section === "preferences" ? (
          <form action={updatePreferencesAction} className="grid gap-3 rounded-card border border-line bg-surface p-3">
            <SettingsRow
              title="Low-data mode"
              description="Show cards and thumbnails first, then load previews on tap."
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <FieldLabel>
                Theme
                <Select name="theme" defaultValue={preferences.theme}>
                  <option value="dark">Dark</option>
                  <option value="light">Light</option>
                  <option value="system">System</option>
                </Select>
              </FieldLabel>
              <FieldLabel>
                Feed default sort
                <Select name="feedDefaultSort" defaultValue={preferences.feedDefaultSort}>
                  {FEED_SORTS.map((sort) => <option key={sort.value} value={sort.value}>{sort.label}</option>)}
                </Select>
              </FieldLabel>
              <FieldLabel>
                Content density
                <Select name="contentDensity" defaultValue={preferences.contentDensity}>
                  <option value="compact">Compact</option>
                  <option value="comfortable">Comfortable</option>
                </Select>
              </FieldLabel>
            </div>
            <CheckboxRow name="compactMode" label="Compact mode" defaultChecked={preferences.compactMode} />
            <CheckboxRow name="lowDataMode" label="Low-data mode" defaultChecked={preferences.lowDataMode} />
            <CheckboxRow name="autoplayEmbedsDisabled" label="Never autoplay embeds" defaultChecked disabled />
            <CheckboxRow name="reduceMotion" label="Reduce motion" defaultChecked={preferences.reduceMotion} />
            <Button type="submit" variant="primary" className="justify-self-start">Save preferences</Button>
          </form>
        ) : null}

        {section === "notifications" || section === "email" ? (
          <form action={updateNotificationAction} className="grid gap-3 rounded-card border border-line bg-surface p-3">
            <h2 className="text-sm font-semibold">{section === "email" ? "Email notifications" : "In-app notifications"}</h2>
            {[
              ["replies", "Replies"],
              ["mentions", "Mentions"],
              ["followedUsers", "New posts from followed users"],
              ["followedSubspaces", "New posts in followed subspaces"],
              ["modQueue", "Mod queue alerts"],
              ["joinStatus", "Join request status"],
              ["postStatus", "Post approved/rejected"],
              ["ownPostComments", "Comments on own post"],
            ].map(([name, label]) => (
              <label key={name} className="flex min-h-11 items-center gap-3 rounded-md border border-line bg-bg-soft px-3 py-2 text-sm">
                <input name={name} type="checkbox" defaultChecked className="h-4 w-4 shrink-0" />
                <span className="min-w-0 flex-1">{label}</span>
              </label>
            ))}
            {section === "email" ? (
              <>
                <CheckboxRow name="digestDaily" label="Daily digest" />
                <CheckboxRow name="digestWeekly" label="Weekly digest" defaultChecked />
              </>
            ) : null}
            <Button type="submit" variant="primary" className="justify-self-start">Save notifications</Button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
