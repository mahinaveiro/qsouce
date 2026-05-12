import { describe, expect, it } from "vitest";
import { rankPosts } from "@/lib/feed";
import { seedPosts, seedProfiles, seedSubspaces } from "@/lib/seed-data";

describe("feed ranking", () => {
  it("filters unanswered questions", () => {
    const ranked = rankPosts(seedPosts, {
      sort: "unanswered",
      viewer: seedProfiles[0],
      subspaces: seedSubspaces,
    });
    expect(ranked.every((post) => post.type === "question" && !post.solved && post.commentCount === 0)).toBe(true);
  });

  it("keeps saved feed scoped to saved post ids", () => {
    const ranked = rankPosts(seedPosts, {
      sort: "saved",
      viewer: seedProfiles[0],
      subspaces: seedSubspaces,
      savedPostIds: ["post-ict-db"],
    });
    expect(ranked.map((post) => post.id)).toEqual(["post-ict-db"]);
  });

  it("filters solved posts", () => {
    const ranked = rankPosts(seedPosts, {
      sort: "solved",
      viewer: seedProfiles[0],
      subspaces: seedSubspaces,
    });
    expect(ranked.length).toBeGreaterThan(0);
    expect(ranked.every((post) => post.solved)).toBe(true);
  });

  it("boosts followed users inside a subspace", () => {
    const ranked = rankPosts(seedPosts, {
      sort: "following",
      surface: "subspace",
      subspaceId: "hsc-ict",
      viewer: seedProfiles[0],
      subspaces: seedSubspaces,
      followedUserIds: ["user-nadia"],
    });
    expect(ranked[0]?.authorId).toBe("user-nadia");
  });
});
