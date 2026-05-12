"use client";

import Link from "next/link";
import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  MoreHorizontal,
  EyeOff,
  Flag,
  Share2,
  Award,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import type { Post, Profile, Subspace, VoteValue } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ReasonSheet } from "@/components/ui/reason-sheet";
import { compactNumber, timeAgo } from "@/lib/utils";
import { useUiStore } from "@/store/ui-store";

const EmbedCard = dynamic(
  () => import("@/components/posts/embed-card").then((mod) => mod.EmbedCard),
  {
    loading: () => (
      <div className="mt-3 h-24 rounded-md border border-line bg-surface-2" aria-hidden="true" />
    ),
  },
);

export function PostCard({
  post,
  author,
  subspace,
  followedAuthor = false,
  lowDataMode = true,
}: {
  post: Post;
  author: Profile;
  subspace: Subspace;
  followedAuthor?: boolean;
  lowDataMode?: boolean;
}) {
  const addToast = useUiStore((state) => state.addToast);
  const [score, setScore] = useState(post.score);
  const [vote, setVote] = useState<VoteValue>(0);
  const [saved, setSaved] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [busyVote, setBusyVote] = useState(false);

  async function votePost(nextVote: VoteValue) {
    if (busyVote) return;
    const previousVote = vote;
    const previousScore = score;
    const resolvedVote = previousVote === nextVote ? 0 : nextVote;
    const delta = resolvedVote - previousVote;
    setBusyVote(true);
    setVote(resolvedVote);
    setScore((current) => current + delta);
    try {
      const response = await fetch(`/api/posts/${post.id}/vote`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ value: resolvedVote }),
      });
      const data = (await response.json().catch(() => null)) as { score?: number; error?: string } | null;
      if (!response.ok) throw new Error(data?.error ?? "Vote failed.");
      if (typeof data?.score === "number") setScore(data.score);
    } catch (error) {
      setVote(previousVote);
      setScore(previousScore);
      addToast({
        title: "Vote rolled back",
        detail: error instanceof Error ? error.message : "Try again in a moment.",
        tone: "danger",
      });
    } finally {
      setBusyVote(false);
    }
  }

  async function toggleSave() {
    const previous = saved;
    setSaved(!previous);
    try {
      const response = await fetch(`/api/posts/${post.id}/save`, { method: "POST" });
      const data = (await response.json().catch(() => null)) as { saved?: boolean; error?: string } | null;
      if (!response.ok) throw new Error(data?.error ?? "Save failed.");
      if (typeof data?.saved === "boolean") setSaved(data.saved);
      addToast({
        title: previous ? "Removed from saved" : "Saved",
        detail: "Your saved list is available from the bottom nav and profile.",
        tone: "success",
      });
    } catch (error) {
      setSaved(previous);
      addToast({
        title: "Save rolled back",
        detail: error instanceof Error ? error.message : "Try again in a moment.",
        tone: "danger",
      });
    }
  }

  async function reactWithAura() {
    addToast({
      title: "Aura reaction added",
      detail: "Reactions help surface useful posts in Qsouce.",
      tone: "success",
    });
  }

  async function sharePost() {
    const href = `${window.location.origin}/s/${subspace.slug}/post/${post.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, url: href });
      } else {
        await navigator.clipboard.writeText(href);
        addToast({ title: "Link copied", detail: href });
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      addToast({ title: "Share failed", detail: "Copy the link from the address bar.", tone: "danger" });
    }
  }

  async function reportPost(reason: string) {
    setMenuOpen(false);
    const response = await fetch(`/api/posts/${post.id}/report`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ reason }),
    });
    addToast({
      title: response.ok ? "Report sent" : "Report failed",
      detail: response.ok ? "Moderators can review this with post context." : "Try again in a moment.",
      tone: response.ok ? "success" : "danger",
    });
  }

  async function hidePost() {
    setMenuOpen(false);
    setHidden(true);
    const response = await fetch(`/api/posts/${post.id}/hide`, { method: "POST" });
    if (!response.ok) {
      setHidden(false);
      addToast({ title: "Could not hide post", tone: "danger" });
      return;
    }
    addToast({ title: "Post hidden", detail: "Hidden posts are excluded from your feed." });
  }

  if (hidden) return null;

  return (
    <article className="relative border-b border-line bg-surface transition-colors duration-150 hover:bg-surface-2 md:border-x md:first:rounded-t-card md:last:rounded-b-card">
      <div className="px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2 text-xs text-muted">
          <Link
            href={`/s/${subspace.slug}`}
            className="flex min-w-0 items-center gap-1.5 hover:text-text"
          >
            <span className="grid h-6 w-6 place-items-center rounded-md border border-line bg-bg-soft text-[10px] font-bold text-accent-strong">
              {subspace.icon}
            </span>
            <span className="truncate font-medium text-text">{subspace.name}</span>
          </Link>
          <span>by</span>
          <Link href={`/profile/${author.username}`} className="truncate hover:text-text">
            @{author.username}
          </Link>
          {followedAuthor ? (
            <span className="rounded-sm border border-accent/50 px-1.5 py-0.5 text-[10px] text-accent-strong">
              Following
            </span>
          ) : null}
          <span className="ml-auto shrink-0">{timeAgo(post.createdAt)}</span>
        </div>
        <Link href={`/s/${subspace.slug}/post/${post.id}`}>
          <h2 className="mt-2 line-clamp-3 text-[15px] font-semibold leading-5 text-text">
            {post.title}
          </h2>
        </Link>
        <p className="mt-1.5 line-clamp-3 text-sm leading-5 text-muted">{post.bodyPreview}</p>
        {post.embeds.map((embed) => (
          <EmbedCard key={embed.id} embed={embed} lowDataMode={lowDataMode} />
        ))}
        {post.poll ? (
          <div className="mt-3 grid gap-2 rounded-md border border-line bg-bg-soft p-3">
            {post.poll.options.map((option) => {
              const total = post.poll?.options.reduce((sum, item) => sum + item.votes, 0) ?? 1;
              const percent = Math.round((option.votes / total) * 100);
              return (
                <button
                  type="button"
                  key={option.id}
                  onClick={() =>
                    addToast({
                      title: "Poll vote recorded",
                      detail: `${option.label} now has a local dev vote.`,
                    })
                  }
                  className="overflow-hidden rounded-md border border-line text-left text-xs"
                >
                  <span className="block bg-panel-strong px-2 py-1.5" style={{ width: `${percent}%` }}>
                    {option.label} - {percent}%
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-1 px-2 pb-2 text-xs text-muted">
        <div className="mr-1 flex h-8 items-center overflow-hidden rounded-md border border-line bg-surface-2">
          <button
            type="button"
            aria-label="Upvote post"
            onClick={() => votePost(1)}
            className="grid h-8 w-8 place-items-center transition-colors duration-150 hover:bg-surface-hover"
          >
            <ChevronUp className={vote === 1 ? "h-4 w-4 text-accent-strong" : "h-4 w-4"} />
          </button>
          <span className="min-w-8 text-center font-semibold text-text">{compactNumber(score)}</span>
          <button
            type="button"
            aria-label="Downvote post"
            onClick={() => votePost(-1)}
            className="grid h-8 w-8 place-items-center transition-colors duration-150 hover:bg-surface-hover"
          >
            <ChevronDown className={vote === -1 ? "h-4 w-4 text-accent-strong" : "h-4 w-4"} />
          </button>
        </div>
        <Link
          href={`/s/${subspace.slug}/post/${post.id}`}
          className="flex h-8 items-center gap-1.5 rounded-md px-2 transition-colors duration-150 hover:bg-surface-hover hover:text-text"
        >
          <MessageCircle className="h-4 w-4" />
          {compactNumber(post.commentCount)}
        </Link>
        <button
          type="button"
          onClick={reactWithAura}
          className="flex h-8 items-center gap-1.5 rounded-md px-2 transition-colors duration-150 hover:bg-surface-hover hover:text-text"
        >
          <Award className="h-4 w-4" />
          Aura
        </button>
        <button
          type="button"
          onClick={sharePost}
          className="flex h-8 items-center gap-1.5 rounded-md px-2 transition-colors duration-150 hover:bg-surface-hover hover:text-text"
        >
          <Share2 className="h-4 w-4" />
          Share
        </button>
        <button
          type="button"
          onClick={toggleSave}
          className="flex h-8 items-center gap-1.5 rounded-md px-2 transition-colors duration-150 hover:bg-surface-hover hover:text-text"
        >
          {saved ? <BookmarkCheck className="h-4 w-4 text-accent-strong" /> : <Bookmark className="h-4 w-4" />}
          Save
        </button>
        <Button
          variant="ghost"
          size="icon"
          className="ml-auto h-8 w-8"
          aria-label="More post actions"
          onClick={() => setMenuOpen((current) => !current)}
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
        {menuOpen ? (
          <div className="absolute right-2 z-20 mt-9 w-44 rounded-md border border-line bg-surface p-1 text-sm shadow-lg shadow-black/30">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setReportOpen(true);
              }}
              className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-muted hover:bg-surface-hover hover:text-text"
            >
              <Flag className="h-4 w-4" />
              Report
            </button>
            <button
              type="button"
              onClick={hidePost}
              className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-muted hover:bg-surface-hover hover:text-text"
            >
              <EyeOff className="h-4 w-4" />
              Hide
            </button>
          </div>
        ) : null}
      </div>
      <ReasonSheet
        open={reportOpen}
        title="Report post"
        description="Send moderators the rule or reason. Reports include the post target automatically."
        defaultValue="community-rule"
        confirmLabel="Send report"
        onClose={() => setReportOpen(false)}
        onSubmit={reportPost}
      />
    </article>
  );
}
