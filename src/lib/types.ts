export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type PostType =
  | "text"
  | "question"
  | "resource"
  | "link"
  | "image"
  | "video"
  | "poll"
  | "notice"
  | "meme";

export type Visibility = "public" | "private" | "restricted";
export type PostingMode = "open" | "approval_required" | "mods_only";
export type JoinMode = "open" | "request_required" | "invite_only";
export type VoteValue = -1 | 0 | 1;
export type FeedSort =
  | "best"
  | "hot"
  | "new"
  | "top"
  | "top_today"
  | "top_week"
  | "top_month"
  | "top_all"
  | "following"
  | "unanswered"
  | "solved"
  | "saved";

export type ResourceType =
  | "book_pdf"
  | "notes_pdf"
  | "question_paper"
  | "model_test"
  | "suggestion"
  | "course"
  | "youtube_video"
  | "youtube_playlist"
  | "drive_link"
  | "website"
  | "online_tool"
  | "community"
  | "facebook_group"
  | "telegram_channel"
  | "discord_server"
  | "external_file";

export interface Profile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  bannerUrl?: string;
  bio: string;
  aura: number;
  followers: number;
  following: number;
  joinedSubspaces: string[];
  subjects: string[];
  showFollowers: boolean;
  showActiveCommunities: boolean;
  matureProfile: boolean;
  socialLinks: { label: string; url: string }[];
  createdAt: string;
}

export interface Space {
  id: string;
  name: string;
  slug: string;
  description: string;
  memberCount: number;
  subspaceCount: number;
}

export interface Subspace {
  id: string;
  spaceIds: string[];
  name: string;
  slug: string;
  icon: string;
  banner: string;
  description: string;
  rules: string[];
  ownerId: string;
  moderatorIds: string[];
  categories: string[];
  subjectTags: string[];
  visibility: Visibility;
  postingMode: PostingMode;
  joinMode: JoinMode;
  joinQuestions: string[];
  customFlairs: string[];
  pinnedPostIds: string[];
  highlights: string[];
  weeklyVisitors: number;
  weeklyContributions: number;
  memberCount: number;
  about: string;
}

export interface Embed {
  id: string;
  kind: "image" | "video" | "resource" | "link";
  provider: string;
  url: string;
  title?: string;
  description?: string;
  thumbnailUrl?: string;
}

export interface Poll {
  options: { id: string; label: string; votes: number }[];
  closesAt?: string;
}

export interface Post {
  id: string;
  type: PostType;
  title: string;
  body: Json;
  bodyPreview: string;
  subspaceId: string;
  authorId: string;
  flair?: string;
  resourceType?: ResourceType;
  embeds: Embed[];
  poll?: Poll;
  solved: boolean;
  pinned: boolean;
  locked: boolean;
  removed: boolean;
  reportCount: number;
  views: number;
  score: number;
  upvotes: number;
  downvotes: number;
  commentCount: number;
  savedCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  parentId?: string;
  authorId: string;
  body: string;
  score: number;
  removed: boolean;
  bestAnswer: boolean;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  type:
    | "reply"
    | "mention"
    | "followed_post"
    | "subspace_post"
    | "mod_queue"
    | "join_request"
    | "post_status"
    | "post_approved"
    | "post_removed"
    | "best_answer";
  title: string;
  body: string;
  href: string;
  read: boolean;
  createdAt: string;
}

export interface ModQueueItem {
  id: string;
  tab:
    | "needs_review"
    | "reported"
    | "removed"
    | "edited"
    | "join_requests"
    | "unmoderated";
  title: string;
  detail: string;
  actor: string;
  createdAt: string;
}

export interface UserPreferences {
  theme: "dark" | "light" | "system";
  compactMode: boolean;
  lowDataMode: boolean;
  autoplayEmbeds: boolean;
  reduceMotion: boolean;
  feedDefaultSort: FeedSort;
  contentDensity: "compact" | "comfortable";
}
