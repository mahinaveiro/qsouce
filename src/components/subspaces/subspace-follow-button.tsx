"use client";

import { Bell, UserCheck, UserPlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/store/ui-store";

export function SubspaceFollowButton({
  slug,
  label = "Join",
}: {
  slug: string;
  label?: string;
}) {
  const [following, setFollowing] = useState(false);
  const [requested, setRequested] = useState(false);
  const addToast = useUiStore((state) => state.addToast);

  async function toggle() {
    const previous = following;
    const previousRequested = requested;
    setFollowing(!previous);
    setRequested(false);
    const response = await fetch(`/api/subspaces/${slug}/follow`, { method: "POST" });
    const data = (await response.json().catch(() => null)) as { following?: boolean; requested?: boolean; error?: string } | null;
    if (!response.ok) {
      setFollowing(previous);
      setRequested(previousRequested);
      addToast({ title: data?.error ?? "Could not update follow", tone: "danger" });
      return;
    }
    if (typeof data?.following === "boolean") setFollowing(data.following);
    if (typeof data?.requested === "boolean") setRequested(data.requested);
    addToast({
      title: data?.requested ? "Join request sent" : data?.following ? "Subspace followed" : "Subspace unfollowed",
      detail: data?.requested
        ? "Moderators can approve the request from the join queue."
        : data?.following
          ? "Posts here get a feed ranking boost."
          : "This subspace no longer gets a boost.",
      tone: "success",
    });
  }

  return (
    <Button size="sm" variant={following || requested ? "secondary" : "primary"} onClick={toggle} disabled={requested}>
      {following ? <UserCheck className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
      {requested ? "Requested" : following ? "Joined" : label}
      {following ? <Bell className="h-4 w-4" /> : null}
    </Button>
  );
}
