export const PLATFORMS = [
  "facebook",
  "instagram",
  "linkedin",
  "tiktok",
  "whatsapp",
] as const;

export type Platform = (typeof PLATFORMS)[number];

export const PLATFORM_LABEL: Record<Platform, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  tiktok: "TikTok",
  whatsapp: "WhatsApp",
};

export const PLATFORM_MARK: Record<Platform, string> = {
  facebook: "Fb",
  instagram: "Ig",
  linkedin: "In",
  tiktok: "Tk",
  whatsapp: "Wa",
};

export type PostStatus =
  | "draft"
  | "approved"
  | "scheduled"
  | "published"
  | "failed";

export const STATUS_LABEL: Record<PostStatus, string> = {
  draft: "Draft",
  approved: "Approved",
  scheduled: "Scheduled",
  published: "Published",
  failed: "Failed",
};

export type BrandProfile = {
  description: string;
  industry: string;
  location: string;
  audience: string;
  voice: string;
  tone: string[];
  colors: string[];
  fonts: string[];
  keywords: string[];
  tone_notes: string;
  logo_url: string;
};

export type Brand = {
  id: string;
  name: string;
  profile: BrandProfile;
  created_at: string;
};

export type Post = {
  id: string;
  brand_id: string;
  platform: Platform;
  caption: string;
  status: PostStatus;
  publish_at: string | null;
  result: Record<string, unknown>;
  design_prompt: string | null;
  image_url: string | null;
  video_script: string | null;
  created_at: string;
};

export type Connection = {
  id: string;
  brand_id: string;
  platform: Platform;
  account_id: string;
  demo: true;
};

export type RaSchedule = {
  id: string;
  brand_id: string;
  brief: string;
  days: number;
  platforms: Platform[];
  status: "running" | "completed" | "failed";
  generated_posts: number;
  created_at: string;
};

export type AuditEntry = {
  id: string;
  action: string;
  detail: Record<string, unknown>;
  at: string;
};

export type AiBrand = {
  name: string;
  profile: {
    description: string;
    industry: string;
    location: string;
    audience: string;
    voice: string;
    tone: string[];
    colors: string[];
    fonts: string[];
    keywords: string[];
    tone_notes: string;
  };
};

export function toAiBrand(brand: Brand): AiBrand {
  const p = brand.profile;
  return {
    name: brand.name,
    profile: {
      description: p.description,
      industry: p.industry,
      location: p.location,
      audience: p.audience,
      voice: p.voice,
      tone: p.tone,
      colors: p.colors,
      fonts: p.fonts,
      keywords: p.keywords,
      tone_notes: p.tone_notes,
    },
  };
}

export type DraftSeed = {
  platform: Platform;
  caption: string;
  design_prompt?: string;
  video_script?: string;
};

export function isPlatform(value: string): value is Platform {
  return (PLATFORMS as readonly string[]).includes(value);
}

export function splitList(value: string, max = 12): string[] {
  return value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, max);
}

export function safeHttpUrl(value: string): string {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.toString();
  } catch {
    /* ignore */
  }
  return "";
}

export function safeHex(value: string): string {
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value) ? value : "";
}

export function brandScore(brand: Brand): number {
  const checks = [
    brand.name,
    brand.profile.description,
    brand.profile.audience,
    brand.profile.tone.length > 0 || brand.profile.voice,
    brand.profile.colors.length > 0,
  ];
  return checks.filter(Boolean).length * 20;
}

export const ACTION_LABEL: Record<string, string> = {
  create_brand: "Brand created",
  update_brand: "Brand updated",
  delete_brand: "Brand deleted",
  generate: "Drafts created",
  regenerate: "Caption regenerated",
  edit: "Caption edited",
  approve: "Post approved",
  schedule: "Post scheduled",
  unschedule: "Schedule cleared",
  delete_post: "Post deleted",
  design_prompt: "Design prompt written",
  generate_image: "Image generated",
  ra_schedule: "Campaign drafted",
  connect: "Demo connection saved",
  disconnect: "Connection removed",
  published: "Dry-run publish",
  publish_failed: "Publish failed",
  webhook_post: "Incoming draft",
  reply_draft: "Reply drafted",
  return_draft: "Returned to draft",
};
