import type { FeedSort, NotificationItem, Post, Profile, Subspace, UserPreferences } from "@/lib/types";
import { rankPosts } from "@/lib/feed";
import {
  seedComments,
  seedModQueue,
  seedNotifications,
  seedPosts,
  seedPreferences,
  seedProfiles,
  seedSpaces,
  seedSubspaces,
} from "@/lib/seed-data";
import { createServerSupabase } from "@/lib/supabase/server";

export async function getViewer(): Promise<Profile> {
  const supabase = await createServerSupabase();

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (data) {
        return {
          id: data.id,
          username: data.username,
          displayName: data.display_name ?? data.username,
          avatarUrl: data.avatar_url ?? undefined,
          bannerUrl: data.banner_url ?? undefined,
          bio: data.bio ?? "",
          aura: data.aura ?? 0,
          followers: data.followers_count ?? 0,
          following: data.following_count ?? 0,
          joinedSubspaces: data.joined_subspaces ?? [],
          subjects: data.subjects ?? [],
          showFollowers: data.show_followers ?? true,
          showActiveCommunities: data.show_active_communities ?? true,
          matureProfile: data.mature_profile ?? false,
          socialLinks: data.social_links ?? [],
          createdAt: data.created_at,
        };
      }
    }
  }

  return seedProfiles[0];
}

export async function getSpaces() {
  const supabase = await createServerSupabase();
  if (supabase) {
    const { data } = await supabase
      .from("spaces")
      .select("id, name, slug, description")
      .order("name");
    if (data?.length) {
      return data.map((space) => ({
        id: space.id,
        name: space.name,
        slug: space.slug,
        description: space.description ?? "",
        memberCount: 0,
        subspaceCount: 0,
      }));
    }
  }
  return seedSpaces;
}

export async function getSubspaces() {
  return seedSubspaces;
}

export async function getSubspace(slug: string) {
  return seedSubspaces.find((item) => item.slug === slug) ?? null;
}

export async function getProfile(username: string) {
  return seedProfiles.find((item) => item.username === username) ?? null;
}

export async function getPost(postId: string) {
  return seedPosts.find((item) => item.id === postId) ?? null;
}

export async function getComments(postId: string) {
  return seedComments.filter((item) => item.postId === postId);
}

async function getFeedBlocks() {
  const empty = {
    blockedUserIds: [] as string[],
    blockedSpaceIds: [] as string[],
    hiddenSubspaceIds: [] as string[],
    blockedCategories: [] as string[],
    blockedFlairs: [] as string[],
  };
  const supabase = await createServerSupabase();
  if (!supabase) return empty;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return empty;

  const [users, spaces, subspaces, categories, flairs] = await Promise.all([
    supabase.from("blocked_users").select("blocked_id").eq("blocker_id", user.id),
    supabase.from("blocked_spaces").select("space_id").eq("user_id", user.id),
    supabase.from("blocked_subspaces").select("subspace_id").eq("user_id", user.id),
    supabase.from("blocked_categories").select("category").eq("user_id", user.id),
    supabase.from("blocked_flairs").select("flair").eq("user_id", user.id),
  ]);

  return {
    blockedUserIds: users.data?.map((item) => item.blocked_id) ?? [],
    blockedSpaceIds: spaces.data?.map((item) => item.space_id) ?? [],
    hiddenSubspaceIds: subspaces.data?.map((item) => item.subspace_id) ?? [],
    blockedCategories: categories.data?.map((item) => item.category) ?? [],
    blockedFlairs: flairs.data?.map((item) => item.flair) ?? [],
  };
}

export async function getFeedPosts(
  sort: FeedSort = "best",
  surface: "home" | "popular" | "news" | "saved" = "home",
) {
  const [viewer, blocks] = await Promise.all([getViewer(), getFeedBlocks()]);
  return rankPosts(seedPosts, {
    sort,
    surface,
    viewer,
    subspaces: seedSubspaces,
    followedUserIds: ["user-nadia"],
    followedSubspaceIds: viewer.joinedSubspaces,
    savedPostIds: ["post-ict-db", "post-resource-chemistry", "post-playlist-physics"],
    ...blocks,
  });
}

export async function getSubspacePosts(subspaceId: string, sort: FeedSort = "best") {
  const [viewer, blocks] = await Promise.all([getViewer(), getFeedBlocks()]);
  return rankPosts(seedPosts, {
    sort,
    surface: "subspace",
    subspaceId,
    viewer,
    subspaces: seedSubspaces,
    followedUserIds: ["user-nadia"],
    followedSubspaceIds: viewer.joinedSubspaces,
    savedPostIds: ["post-ict-db", "post-resource-chemistry", "post-playlist-physics"],
    ...blocks,
  });
}

export async function getUserPosts(userId: string) {
  return seedPosts.filter((item) => item.authorId === userId && !item.removed);
}

export async function getSavedPosts() {
  return seedPosts.filter((item) =>
    ["post-ict-db", "post-resource-chemistry", "post-playlist-physics"].includes(item.id),
  );
}

export async function getNotifications() {
  const supabase = await createServerSupabase();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(30);
      if (data?.length) {
        return data.map((item) => ({
          id: item.id,
          type: item.type,
          title: item.title,
          body: item.body ?? "",
          href: item.target_url,
          read: item.read ?? false,
          createdAt: item.created_at,
        })) as NotificationItem[];
      }
    }
  }
  return seedNotifications;
}

export async function getUnreadNotifications(): Promise<NotificationItem[]> {
  return (await getNotifications()).filter((item) => !item.read);
}

export async function getModerationQueue() {
  return seedModQueue;
}

export async function getPreferences() {
  const supabase = await createServerSupabase();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from("user_preferences")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      if (data) {
        return {
          theme: (data.theme ?? "dark") as UserPreferences["theme"],
          compactMode: data.compact_mode ?? true,
          lowDataMode: data.low_data_mode ?? true,
          autoplayEmbeds: false,
          reduceMotion: data.reduce_motion ?? false,
          feedDefaultSort: (data.default_feed_sort ?? "best") as FeedSort,
          contentDensity: (data.content_density ?? "compact") as UserPreferences["contentDensity"],
        } satisfies UserPreferences;
      }
    }
  }
  return seedPreferences;
}

export async function searchAll(query: string, type = "all") {
  const normalized = query.toLowerCase().trim();
  const matches = (value: string) => value.toLowerCase().includes(normalized);

  if (!normalized) {
    return {
      posts: [] as Post[],
      subspaces: [] as Subspace[],
      users: [] as Profile[],
      resources: [] as Post[],
      spaces: seedSpaces.slice(0, 8),
    };
  }

  return {
    posts:
      type === "all" || type === "posts"
        ? seedPosts.filter((post) => matches(post.title) || matches(post.bodyPreview))
        : [],
    subspaces:
      type === "all" || type === "subspaces"
        ? seedSubspaces.filter(
            (subspace) => matches(subspace.name) || matches(subspace.description),
          )
        : [],
    users:
      type === "all" || type === "users"
        ? seedProfiles.filter(
            (profile) => matches(profile.username) || matches(profile.displayName),
          )
        : [],
    resources:
      type === "all" || type === "resources"
        ? seedPosts.filter((post) => post.type === "resource" && matches(post.title))
        : [],
    spaces:
      type === "all" || type === "spaces"
        ? seedSpaces.filter((space) => matches(space.name) || matches(space.description))
        : [],
  };
}

export function getPostRelations(post: Post) {
  const author = seedProfiles.find((item) => item.id === post.authorId) ?? seedProfiles[0];
  const subspace =
    seedSubspaces.find((item) => item.id === post.subspaceId) ?? seedSubspaces[0];
  return { author, subspace };
}
