"use client";

import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flag,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Share2,
  Trash2,
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { ReasonSheet } from "@/components/ui/reason-sheet";
import type { Comment, Profile, VoteValue } from "@/lib/types";
import { timeAgo } from "@/lib/utils";
import { useUiStore } from "@/store/ui-store";

interface CommentThreadProps {
  comments: Comment[];
  authors: Profile[];
  postId: string;
  locked?: boolean;
}

function CommentNode({
  comment,
  childrenByParent,
  authorById,
  depth = 0,
}: {
  comment: Comment;
  childrenByParent: Map<string, Comment[]>;
  authorById: Map<string, Profile>;
  depth?: number;
}) {
  const addToast = useUiStore((state) => state.addToast);
  const author = authorById.get(comment.authorId);
  const children = childrenByParent.get(comment.id) ?? [];
  const [collapsed, setCollapsed] = useState(false);
  const [replying, setReplying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState(comment.body);
  const [score, setScore] = useState(comment.score);
  const [vote, setVote] = useState<VoteValue>(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [moderationOpen, setModerationOpen] = useState(false);
  const [removed, setRemoved] = useState(comment.removed);

  async function voteComment(nextVote: VoteValue) {
    const previousVote = vote;
    const previousScore = score;
    const resolvedVote = previousVote === nextVote ? 0 : nextVote;
    setVote(resolvedVote);
    setScore((current) => current + resolvedVote - previousVote);
    try {
      const response = await fetch(`/api/comments/${comment.id}/vote`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ value: resolvedVote }),
      });
      if (!response.ok) throw new Error("Vote failed.");
    } catch {
      setVote(previousVote);
      setScore(previousScore);
      addToast({ title: "Comment vote rolled back", tone: "danger" });
    }
  }

  async function submitReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/comments", {
      method: "POST",
      headers: { accept: "application/json" },
      body: form,
    });
    setReplying(false);
    addToast({
      title: response.ok ? "Reply posted" : "Reply failed",
      tone: response.ok ? "success" : "danger",
    });
  }

  async function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextBody = String(new FormData(event.currentTarget).get("body") ?? "");
    const previous = body;
    setBody(nextBody);
    setEditing(false);
    const response = await fetch(`/api/comments/${comment.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ body: nextBody }),
    });
    if (!response.ok) {
      setBody(previous);
      addToast({ title: "Edit failed", tone: "danger" });
    }
  }

  async function deleteComment() {
    setMenuOpen(false);
    const response = await fetch(`/api/comments/${comment.id}`, { method: "DELETE" });
    if (response.ok) {
      setRemoved(true);
      addToast({ title: "Comment deleted" });
    }
  }

  async function reportComment(reason: string) {
    setMenuOpen(false);
    const response = await fetch(`/api/comments/${comment.id}/report`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ reason }),
    });
    addToast({ title: response.ok ? "Comment report sent" : "Report failed" });
  }

  async function markBestAnswer() {
    setMenuOpen(false);
    const response = await fetch(`/api/comments/${comment.id}/best-answer`, { method: "POST" });
    addToast({
      title: response.ok ? "Best answer selected" : "Could not select best answer",
      tone: response.ok ? "success" : "danger",
    });
  }

  async function removeAsModerator(reason: string) {
    setMenuOpen(false);
    const response = await fetch(`/api/comments/${comment.id}/moderate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "remove", reason }),
    });
    if (response.ok) setRemoved(true);
    addToast({ title: response.ok ? "Comment removed" : "Moderation failed" });
  }

  async function shareComment() {
    const href = `${window.location.origin}${window.location.pathname}#comment-${comment.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Qsouce comment", url: href });
      } else {
        await navigator.clipboard.writeText(href);
        addToast({ title: "Comment link copied" });
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      addToast({ title: "Share failed", tone: "danger" });
    }
  }

  return (
    <article id={`comment-${comment.id}`} className="relative min-w-0" style={{ marginLeft: depth ? Math.min(depth * 14, 42) : 0 }}>
      <div className="group/comment relative flex min-w-0 gap-2 rounded-md px-1.5 py-2 hover:bg-surface-2/70">
        <div className="relative flex shrink-0 flex-col items-center">
          <button
            type="button"
            onClick={() => children.length && setCollapsed((current) => !current)}
            className="grid h-7 w-7 place-items-center rounded-full bg-accent/15 text-[11px] font-semibold text-accent-strong"
            aria-label={children.length ? "Collapse comment thread" : undefined}
          >
            {(author?.displayName ?? author?.username ?? "?").slice(0, 1)}
          </button>
          {!collapsed && children.length ? (
            <button
              type="button"
              aria-label="Collapse replies"
              onClick={() => setCollapsed(true)}
              className="mt-1 min-h-4 w-px flex-1 bg-line transition-colors duration-150 hover:bg-muted"
            />
          ) : null}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
            <Link href={`/profile/${author?.username ?? "arif-hossain"}`} className="truncate font-semibold text-text hover:text-accent-strong">
              @{author?.username ?? "unknown"}
            </Link>
            <span>{timeAgo(comment.createdAt)}</span>
            {comment.bestAnswer ? (
              <span className="inline-flex items-center gap-1 rounded-sm bg-success/10 px-1.5 py-0.5 text-[11px] font-medium text-success">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Best answer
              </span>
            ) : null}
          </div>
        {collapsed ? (
          <button
            type="button"
            className="mt-1 text-xs text-muted hover:text-text"
            onClick={() => setCollapsed(false)}
          >
            Expand thread ({children.length} replies)
          </button>
        ) : (
          <>
            {removed ? (
              <p className="mt-2 text-sm italic text-muted">Comment removed.</p>
            ) : editing ? (
              <form onSubmit={saveEdit} className="mt-2 grid gap-2">
                <Textarea name="body" defaultValue={body} required />
                <div className="flex justify-end gap-2">
                  <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>
                    Cancel
                  </Button>
                  <Button size="sm" type="submit" variant="primary">
                    Save
                  </Button>
                </div>
              </form>
            ) : (
              <p className="mt-1.5 max-w-full whitespace-pre-wrap break-words text-sm leading-6 text-text">{body}</p>
            )}
            <div className="mt-1.5 flex flex-wrap items-center gap-1 text-xs text-muted">
              <div className="flex h-7 items-center overflow-hidden rounded-md bg-surface">
                <button type="button" className="grid h-7 w-7 place-items-center hover:bg-surface-hover" onClick={() => voteComment(1)} aria-label="Upvote comment">
                  <ChevronUp className={vote === 1 ? "h-4 w-4 text-accent-strong" : "h-4 w-4"} />
                </button>
                <span className="min-w-7 text-center font-medium text-text">{score}</span>
                <button type="button" className="grid h-7 w-7 place-items-center hover:bg-surface-hover" onClick={() => voteComment(-1)} aria-label="Downvote comment">
                  <ChevronDown className={vote === -1 ? "h-4 w-4 text-accent-strong" : "h-4 w-4"} />
                </button>
              </div>
              <button type="button" className="flex h-7 items-center gap-1 rounded-md px-2 hover:bg-surface-hover hover:text-text" onClick={() => setReplying((value) => !value)}>
                <MessageCircle className="h-4 w-4" />
                Reply
              </button>
              <button type="button" className="flex h-7 items-center gap-1 rounded-md px-2 hover:bg-surface-hover hover:text-text" onClick={shareComment}>
                <Share2 className="h-4 w-4" />
                Share
              </button>
              <button type="button" className="h-7 rounded-md px-2 hover:bg-surface-hover hover:text-text" onClick={() => setCollapsed(true)}>
                Collapse
              </button>
              <Button variant="ghost" size="icon" className="ml-auto h-7 w-7" aria-label="More comment actions" onClick={() => setMenuOpen((value) => !value)}>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
              {menuOpen ? (
                <div className="absolute right-1 top-10 z-20 w-52 rounded-md border border-line bg-surface p-1 shadow-lg shadow-black/30">
                  <button type="button" onClick={() => setEditing(true)} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left hover:bg-surface-hover">
                    <Pencil className="h-4 w-4" />
                    Edit own comment
                  </button>
                  <button type="button" onClick={deleteComment} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left hover:bg-surface-hover">
                    <Trash2 className="h-4 w-4" />
                    Delete own comment
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setReportOpen(true);
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left hover:bg-surface-hover"
                  >
                    <Flag className="h-4 w-4" />
                    Report
                  </button>
                  <button type="button" onClick={markBestAnswer} className="w-full rounded-md px-2 py-2 text-left hover:bg-surface-hover">
                    Mark best answer
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setModerationOpen(true);
                    }}
                    className="w-full rounded-md px-2 py-2 text-left text-danger hover:bg-surface-hover"
                  >
                    Moderator remove
                  </button>
                </div>
              ) : null}
            </div>
            {replying ? (
              <form onSubmit={submitReply} className="mt-3 grid gap-2">
                <input type="hidden" name="postId" value={comment.postId} />
                <input type="hidden" name="parentId" value={comment.id} />
                <Textarea name="body" required placeholder="Write a reply" />
                <Button type="submit" size="sm" variant="primary" className="justify-self-end">
                  Reply
                </Button>
              </form>
            ) : null}
          </>
        )}
      </div>
      </div>
      {!collapsed && children.length ? (
        <div className="ml-5 grid gap-0 border-l border-line pl-2 md:ml-6 md:pl-3">
          {children.map((child) => (
            <CommentNode
              key={child.id}
              comment={child}
              childrenByParent={childrenByParent}
              authorById={authorById}
              depth={depth + 1}
            />
          ))}
        </div>
      ) : null}
      <ReasonSheet
        open={reportOpen}
        title="Report comment"
        description="Send moderators the rule or reason. Reports include this comment target."
        defaultValue="community-rule"
        confirmLabel="Send report"
        onClose={() => setReportOpen(false)}
        onSubmit={reportComment}
      />
      <ReasonSheet
        open={moderationOpen}
        title="Remove comment"
        description="Add a short moderation note. The action is written to the mod log."
        defaultValue="Rule violation"
        confirmLabel="Remove"
        danger
        onClose={() => setModerationOpen(false)}
        onSubmit={removeAsModerator}
      />
    </article>
  );
}

export function CommentThread({
  comments,
  authors,
  postId,
  locked = false,
}: CommentThreadProps) {
  const addToast = useUiStore((state) => state.addToast);
  const authorById = useMemo(() => new Map(authors.map((author) => [author.id, author])), [authors]);
  const childrenByParent = useMemo(() => {
    const map = new Map<string, Comment[]>();
    for (const comment of comments) {
      const key = comment.parentId ?? "root";
      map.set(key, [...(map.get(key) ?? []), comment]);
    }
    return map;
  }, [comments]);
  const roots = childrenByParent.get("root") ?? [];

  async function submitTopLevel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/comments", {
      method: "POST",
      headers: { accept: "application/json" },
      body: new FormData(event.currentTarget),
    });
    if (response.ok) event.currentTarget.reset();
    addToast({
      title: response.ok ? "Comment posted" : "Comment failed",
      detail: response.ok ? "Refresh if you need to see the new thread immediately." : "Try again in a moment.",
      tone: response.ok ? "success" : "danger",
    });
  }

  return (
    <section className="mt-3 border-t border-line px-3 py-3 md:px-0">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-2">
        <h2 className="text-sm font-semibold">{comments.length} comments</h2>
        {locked ? <span className="text-xs text-muted">Locked</span> : null}
      </div>
      {locked ? (
        <p className="mt-3 rounded-md bg-surface-2/70 p-3 text-sm text-muted">
          This post is locked. New comments are disabled.
        </p>
      ) : (
        <form onSubmit={submitTopLevel} className="mt-3 grid gap-2">
          <input type="hidden" name="postId" value={postId} />
          <Textarea name="body" required className="min-h-20" placeholder="Reply with a useful answer or source." />
          <Button type="submit" variant="primary" className="justify-self-end">
            Comment
          </Button>
        </form>
      )}
      <div className="mt-3 grid gap-0">
        {roots.length ? roots.map((comment) => (
          <CommentNode
            key={comment.id}
            comment={comment}
            childrenByParent={childrenByParent}
            authorById={authorById}
          />
        )) : (
          <p className="rounded-md bg-surface-2/70 p-3 text-sm text-muted">
            No comments yet. A sourced answer or follow-up question will start the thread.
          </p>
        )}
      </div>
    </section>
  );
}
