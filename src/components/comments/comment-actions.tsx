"use client";

import { useState } from "react";
import { useUiStore } from "@/store/ui-store";

export function CommentActions({ score }: { score: number }) {
  const [collapsed, setCollapsed] = useState(false);
  const [reported, setReported] = useState(false);
  const [currentScore, setCurrentScore] = useState(score);
  const addToast = useUiStore((state) => state.addToast);

  return (
    <div className="mt-2 flex gap-2 text-xs text-muted">
      <button
        type="button"
        className="hover:text-text"
        onClick={() => {
          setCurrentScore((value) => value + 1);
          addToast({ title: "Comment upvoted", tone: "success" });
        }}
      >
        Upvote · {currentScore}
      </button>
      <button
        type="button"
        className="hover:text-text"
        onClick={() => addToast({ title: "Reply mode ready", detail: "Use the comment box above for this MVP." })}
      >
        Reply
      </button>
      <button
        type="button"
        className="hover:text-text"
        onClick={() => setCollapsed((value) => !value)}
      >
        {collapsed ? "Expand" : "Collapse"}
      </button>
      <button
        type="button"
        className="hover:text-text disabled:opacity-50"
        disabled={reported}
        onClick={() => {
          setReported(true);
          addToast({ title: "Comment report sent" });
        }}
      >
        {reported ? "Reported" : "Report"}
      </button>
    </div>
  );
}

