import type { FeedSort, PostType, ResourceType } from "@/lib/types";

export const APP_VERSION = "0.1.0-mvp";

export const PREPARING_FOR = [
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
  "SSC",
  "HSC",
  "Admission",
  "BCS",
  "Job Exam",
  "Other",
] as const;

export const BOARDS = [
  "Dhaka",
  "Chittagong",
  "Rajshahi",
  "Comilla",
  "Sylhet",
  "Barisal",
  "Dinajpur",
  "Jessore",
  "Mymensingh",
  "Madrasah",
  "Technical",
  "Not applicable",
] as const;

export const GROUPS = [
  "Science",
  "Humanities",
  "Business Studies",
  "Madrasah",
  "Technical",
  "Not applicable",
] as const;

export const SUBJECTS = [
  "Bangla",
  "English",
  "ICT",
  "Math",
  "Physics",
  "Chemistry",
  "Biology",
  "Accounting",
  "Economics",
  "Civics",
  "History",
  "Geography",
  "GK",
  "Current Affairs",
  "Higher Math",
  "Finance",
  "Business Studies",
  "Statistics",
  "Programming",
  "Web Development",
  "Law",
  "Other",
] as const;

export const DEFAULT_SPACE_NAMES = [
  "School",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
  "SSC",
  "HSC",
  "Admission",
  "BCS",
  "Job Exam",
  "Materials",
  "Memes",
  "General Discussion",
  "Question Bank",
  "Model Test",
  "Notes",
  "Useful Links",
  "YouTube Playlists",
  "Drive Links",
  "Communities",
] as const;

export const POST_TYPES: { value: PostType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "question", label: "Question" },
  { value: "resource", label: "Resource" },
  { value: "link", label: "Link" },
  { value: "image", label: "Image link" },
  { value: "video", label: "Video link" },
  { value: "poll", label: "Poll" },
  { value: "notice", label: "Notice" },
  { value: "meme", label: "Meme" },
];

export const RESOURCE_TYPES: { value: ResourceType; label: string }[] = [
  { value: "book_pdf", label: "Books PDF" },
  { value: "notes_pdf", label: "Notes PDF" },
  { value: "question_paper", label: "Question papers" },
  { value: "model_test", label: "Model tests" },
  { value: "suggestion", label: "Suggestions" },
  { value: "course", label: "Courses" },
  { value: "youtube_video", label: "Useful YouTube videos" },
  { value: "youtube_playlist", label: "YouTube playlists" },
  { value: "drive_link", label: "Google Drive links" },
  { value: "website", label: "Useful websites" },
  { value: "online_tool", label: "Online tools" },
  { value: "community", label: "Communities" },
  { value: "facebook_group", label: "Facebook groups" },
  { value: "telegram_channel", label: "Telegram channels" },
  { value: "discord_server", label: "Discord servers" },
  { value: "external_file", label: "External file links" },
];

export const FEED_SORTS: { value: FeedSort; label: string }[] = [
  { value: "best", label: "Best" },
  { value: "hot", label: "Hot" },
  { value: "new", label: "New" },
  { value: "top_today", label: "Top today" },
  { value: "top_week", label: "Top week" },
  { value: "top_month", label: "Top month" },
  { value: "top_all", label: "Top all" },
  { value: "following", label: "Following" },
  { value: "unanswered", label: "Unanswered" },
  { value: "solved", label: "Solved" },
  { value: "saved", label: "Saved" },
];

export const LEGAL_LINKS = [
  { href: "/terms", label: "User Agreement" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/content-policy", label: "Content Policy" },
  { href: "/moderator-guidelines", label: "Moderator Guidelines" },
  { href: "/accessibility", label: "Accessibility" },
  { href: "/help", label: "Help" },
  { href: "/contact", label: "Contact" },
  { href: "/report-abuse", label: "Report Abuse" },
  { href: "/status", label: "Status" },
];

export const PROTECTED_PREFIXES = [
  "/feed",
  "/popular",
  "/explore",
  "/news",
  "/spaces",
  "/s",
  "/create",
  "/profile",
  "/settings",
  "/saved",
  "/notifications",
  "/onboarding",
  "/search",
];
