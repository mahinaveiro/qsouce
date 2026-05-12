import type { FeedSort, Post, Profile, Subspace } from "@/lib/types";

export interface FeedContext {
  sort: FeedSort;
  surface?: "home" | "popular" | "news" | "saved" | "subspace";
  viewer?: Profile;
  followedUserIds?: string[];
  followedSubspaceIds?: string[];
  hiddenSubspaceIds?: string[];
  blockedUserIds?: string[];
  blockedSpaceIds?: string[];
  blockedCategories?: string[];
  blockedFlairs?: string[];
  savedPostIds?: string[];
  subspaces: Subspace[];
  subspaceId?: string;
  includePendingForUserId?: string;
}

const TOP_WINDOWS: Partial<Record<FeedSort, number>> = {
  top_today: 24,
  top_week: 24 * 7,
  top_month: 24 * 30,
};

function isTopSort(sort: FeedSort) {
  return sort === "top" || sort === "top_all" || sort in TOP_WINDOWS;
}

export function rankPosts(posts: Post[], context: FeedContext) {
  const subspaceById = new Map(context.subspaces.map((item) => [item.id, item]));
  const now = Date.now();

  return posts
    .filter((post) => {
      const subspace = subspaceById.get(post.subspaceId);
      const ageHours = Math.max(1, (now - new Date(post.createdAt).getTime()) / 36e5);
      if (post.removed) return false;
      if (context.subspaceId && post.subspaceId !== context.subspaceId) return false;
      if (!subspace) return false;
      if (subspace.visibility === "private" && !context.viewer?.joinedSubspaces.includes(subspace.id)) {
        return false;
      }
      if (post.locked && post.type === "notice" && context.surface !== "news") {
        return false;
      }
      if (context.hiddenSubspaceIds?.includes(post.subspaceId)) return false;
      if (context.blockedUserIds?.includes(post.authorId)) return false;
      if (context.blockedSpaceIds?.some((spaceId) => subspace.spaceIds.includes(spaceId))) return false;
      if (context.blockedCategories?.some((category) => subspace.categories.includes(category))) return false;
      if (post.flair && context.blockedFlairs?.includes(post.flair)) return false;
      if (context.surface === "news") {
        return (
          post.type === "notice" ||
          post.flair?.toLowerCase().includes("notice") ||
          subspace.categories.some((category) =>
            ["BCS", "Job Exam", "Current Affairs", "Admission"].includes(category),
          )
        );
      }
      if (context.sort === "unanswered") {
        return post.type === "question" && post.commentCount === 0 && !post.solved;
      }
      if (context.sort === "solved") {
        return post.solved;
      }
      if (context.sort === "saved") {
        return context.savedPostIds?.includes(post.id);
      }
      const topWindow = TOP_WINDOWS[context.sort];
      if (topWindow && ageHours > topWindow) return false;
      return true;
    })
    .map((post) => {
      const ageHours = Math.max(1, (now - new Date(post.createdAt).getTime()) / 36e5);
      const subspace = subspaceById.get(post.subspaceId);
      const subjectMatch =
        context.viewer?.subjects.some((subject) => subspace?.subjectTags.includes(subject)) ?? false;
      const followedSubspace = context.followedSubspaceIds?.includes(post.subspaceId) ?? false;
      const followedAuthor = context.followedUserIds?.includes(post.authorId) ?? false;
      const base =
        post.score * 1.3 +
        post.commentCount * 1.6 +
        post.views * 0.02 +
        (post.pinned ? 24 : 0) +
        (post.solved ? 4 : 0);
      const affinity =
        (subjectMatch ? 12 : 0) +
        (followedSubspace ? 16 : 0) +
        (followedAuthor ? (context.surface === "subspace" ? 20 : 10) : 0);
      const heat = (base + affinity) / Math.pow(ageHours + 2, 1.18);
      const topScore = post.score * 2 + post.commentCount + post.savedCount * 0.8;
      return { post, heat, topScore };
    })
    .sort((a, b) => {
      if (context.sort === "new") {
        return new Date(b.post.createdAt).getTime() - new Date(a.post.createdAt).getTime();
      }
      if (isTopSort(context.sort)) {
        return b.topScore - a.topScore || b.post.score - a.post.score;
      }
      if (context.sort === "hot") {
        return b.heat - a.heat;
      }
      if (context.sort === "following") {
        const aFollowed =
          Number(context.followedSubspaceIds?.includes(a.post.subspaceId)) +
          Number(context.followedUserIds?.includes(a.post.authorId));
        const bFollowed =
          Number(context.followedSubspaceIds?.includes(b.post.subspaceId)) +
          Number(context.followedUserIds?.includes(b.post.authorId));
        return bFollowed - aFollowed || b.heat - a.heat;
      }
      return b.heat - a.heat;
    })
    .map(({ post }) => post);
}
