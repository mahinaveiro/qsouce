import {
  Bell,
  Bookmark,
  Compass,
  FileText,
  Flame,
  Home,
  Layers,
  Newspaper,
  Plus,
  PlusCircle,
  Radio,
  Search,
  Settings,
  Shield,
  Users,
} from "lucide-react";

export const primaryNav = [
  { href: "/feed", label: "Home", icon: Home },
  { href: "/popular", label: "Popular", icon: Flame },
  { href: "/news", label: "News", icon: Newspaper },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/create/space", label: "Create Space", icon: Plus },
];

export const customFeedsNav = [
  { href: "/feed?sort=following", label: "Following", icon: Radio },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/search?type=resources", label: "Resources", icon: FileText },
];

export const mobilePrimaryNav = [
  { href: "/feed", label: "Home", icon: Home },
  { href: "/popular", label: "Popular", icon: Flame },
  { href: "/news", label: "News", icon: Newspaper },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/create/space", label: "Start a community", icon: Plus },
];

export const bottomNav = [
  { href: "/feed", label: "Home", icon: Home },
  { href: "/spaces", label: "Spaces", icon: Users },
  { href: "/create", label: "Create", icon: PlusCircle },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/profile/arif-hossain", label: "Profile", icon: Radio },
];

export const accountNav = [
  { href: "/profile/arif-hossain", label: "View Profile" },
  { href: "/settings/profile", label: "Edit Avatar" },
  { href: "/create?tab=drafts", label: "Drafts" },
  { href: "/profile/arif-hossain", label: "Achievements" },
  { href: "/profile/arif-hossain", label: "Aura" },
  { href: "/settings/preferences", label: "Display Mode" },
  { href: "/settings/account", label: "Settings" },
];

export const utilityNav = [
  { href: "/search", label: "Search", icon: Search },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/settings/account", label: "Settings", icon: Settings },
  { href: "/s/study-memes/moderation", label: "Mod Tools", icon: Shield },
];

export const communityNav = [
  { href: "/spaces", label: "Communities", icon: Layers },
  { href: "/create", label: "Create Post", icon: PlusCircle },
];
