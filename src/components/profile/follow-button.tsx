"use client";

import { UserPlus, UserCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/store/ui-store";

export function FollowButton({ username }: { username: string }) {
  const [following, setFollowing] = useState(false);
  const addToast = useUiStore((state) => state.addToast);

  async function toggleFollow() {
    const previous = following;
    setFollowing(!previous);
    const response = await fetch(`/api/users/${username}/follow`, { method: "POST" });
    const data = (await response.json().catch(() => null)) as { following?: boolean; error?: string } | null;
    if (!response.ok) {
      setFollowing(previous);
      addToast({ title: data?.error ?? "Follow failed", tone: "danger" });
      return;
    }
    if (typeof data?.following === "boolean") setFollowing(data.following);
    addToast({
      title: data?.following ? "Following user" : "Unfollowed user",
      detail: data?.following
        ? "Their posts now get a ranking boost in your feed."
        : "Their posts will no longer get a ranking boost.",
      tone: "success",
    });
  }

  return (
    <Button variant={following ? "secondary" : "primary"} size="sm" onClick={toggleFollow}>
      {following ? <UserCheck className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
      {following ? "Following" : "Follow"}
    </Button>
  );
}
