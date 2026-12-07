import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useEffect, useState } from "react";
import {
  type AuditEntry,
  type Brand,
  type BrandProfile,
  type Connection,
  type DraftSeed,
  type Platform,
  PLATFORM_LABEL,
  type Post,
  type RaSchedule,
} from "@/lib/types";

const CREDIT_NOTE_CONNECTED =
  "Demo connection only. Nothing was posted to the live platform.";
const CREDIT_NOTE_DRY =
  "Dry run. No account is connected, so nothing was posted.";

type Persisted = {
  brands: Brand[];
  posts: Post[];
  connections: Connection[];
  schedules: RaSchedule[];
  audit: AuditEntry[];
  credits: number;
  activeBrandId: string | null;
};

type StudioState = Persisted & {
  addBrand: (name: string, profile: BrandProfile) => string;
  updateBrand: (id: string, name: string, profile: BrandProfile) => void;
  deleteBrand: (id: string) => void;
  setActiveBrand: (id: string) => void;
  loadSample: () => string;
  addPosts: (brandId: string, drafts: DraftSeed[], action: string) => number;
  updateCaption: (id: string, caption: string) => void;
  replaceCaption: (id: string, caption: string) => void;
  approve: (id: string) => void;
  schedule: (id: string, publishAt: string) => void;
  unschedule: (id: string) => void;
  returnToDraft: (id: string) => void;
  removePost: (id: string) => void;
  setDesign: (id: string, prompt: string) => void;
  setImage: (id: string, url: string) => void;
  addSchedule: (input: Omit<RaSchedule, "id" | "created_at" | "generated_posts" | "status">) => string;
  finishSchedule: (id: string, status: RaSchedule["status"], added: number) => void;
  toggleConnection: (brandId: string, platform: Platform) => boolean;
  spend: (amount: number) => void;
  sweepDue: () => number;
};

function rid(): string {
  return crypto.randomUUID();
}

function entry(action: string, detail: Record<string, unknown>): AuditEntry {
  return { id: rid(), action, detail, at: new Date().toISOString() };
}

function pushAudit(current: AuditEntry[], action: string, detail: Record<string, unknown>) {
  return [entry(action, detail), ...current].slice(0, 200);
}

const SAMPLE_PROFILE: BrandProfile = {
  description:
    "Small-batch skincare made in Nairobi from Kenyan botanicals — shea, moringa, and tea tree — for people who want a short routine and plain ingredient lists.",
  industry: "Skincare",
  location: "Nairobi, Kenya",
  audience:
    "People 22–35 in Nairobi who buy on Instagram and want locally made products with free delivery.",
  voice: "warm, plain-spoken, a little witty",
  tone: ["warm", "plain-spoken", "witty"],
  colors: ["#1C211E", "#C4B8A5", "#F3F2EE"],
  fonts: ["Newsreader", "Figtree"],
  keywords: ["Nairobi", "shea", "moringa", "free delivery"],
  tone_notes:
    "Casual in captions, precise about ingredients. Never shouty. A Kiswahili greeting is welcome when it fits.",
  logo_url: "",
};

function settle(post: Post, connected: boolean): { post: Post; action: string } {
  if (post.platform === "tiktok" || post.platform === "whatsapp") {
    return {
      action: "publish_failed",
      post: {
        ...post,
        status: "failed",
        result: {
          error: `${PLATFORM_LABEL[post.platform]} publishing is not available. The post was not sent.`,
        },
      },
    };
  }
  if (post.platform === "instagram" && !post.image_url) {
    return {
      action: "publish_failed",
      post: {
        ...post,
        status: "failed",
        result: {
          error: "Instagram needs an image. Generate one, then schedule again.",
        },
      },
    };
  }
  return {
    action: "published",
    post: {
      ...post,
      status: "published",
      result: {
        simulated: true,
        platform: post.platform,
        published_at: new Date().toISOString(),
        note: connected ? CREDIT_NOTE_CONNECTED : CREDIT_NOTE_DRY,
      },
    },
  };
}

export const useStudio = create<StudioState>()(
  persist(
    (set, get) => ({
      brands: [],
      posts: [],
      connections: [],
      schedules: [],
      audit: [],
      credits: 0,
      activeBrandId: null,

      addBrand: (name, profile) => {
        const id = rid();
        const brand: Brand = {
          id,
          name,
          profile,
          created_at: new Date().toISOString(),
        };
        set((state) => ({
          brands: [...state.brands, brand],
          activeBrandId: id,
          audit: pushAudit(state.audit, "create_brand", { name }),
        }));
        return id;
      },

      updateBrand: (id, name, profile) => {
        set((state) => ({
          brands: state.brands.map((brand) =>
            brand.id === id ? { ...brand, name, profile } : brand,
          ),
          audit: pushAudit(state.audit, "update_brand", { name }),
        }));
      },

      deleteBrand: (id) => {
        set((state) => {
          const remaining = state.brands.filter((brand) => brand.id !== id);
          const active =
            state.activeBrandId === id ? (remaining[0]?.id ?? null) : state.activeBrandId;
          return {
            brands: remaining,
            posts: state.posts.filter((post) => post.brand_id !== id),
            connections: state.connections.filter((conn) => conn.brand_id !== id),
            schedules: state.schedules.filter((row) => row.brand_id !== id),
            activeBrandId: active,
            audit: pushAudit(state.audit, "delete_brand", { brand: id }),
          };
        });
      },

      setActiveBrand: (id) => set({ activeBrandId: id }),

      loadSample: () => {
        const id = rid();
        const brand: Brand = {
          id,
          name: "Savanna & Soap",
          profile: SAMPLE_PROFILE,
          created_at: new Date().toISOString(),
        };
        set((state) => ({
          brands: [...state.brands, brand],
          activeBrandId: id,
          audit: pushAudit(state.audit, "create_brand", { name: brand.name, sample: true }),
        }));
        return id;
      },

      addPosts: (brandId, drafts, action) => {
        const posts: Post[] = drafts
          .filter((draft) => draft.caption.trim())
          .map((draft) => ({
            id: rid(),
            brand_id: brandId,
            platform: draft.platform,
            caption: draft.caption.trim(),
            status: "draft",
            publish_at: null,
            result: {},
            design_prompt: draft.design_prompt?.trim() || null,
            image_url: null,
            video_script: draft.video_script?.trim() || null,
            created_at: new Date().toISOString(),
          }));
        if (!posts.length) return 0;
        set((state) => ({
          posts: [...posts, ...state.posts],
          audit: pushAudit(state.audit, action, { brand: brandId, posts: posts.length }),
        }));
        return posts.length;
      },

      updateCaption: (id, caption) => {
        const next = caption.trim();
        if (!next) return;
        set((state) => {
          const current = state.posts.find((post) => post.id === id);
          if (!current || current.caption === next) return state;
          if (current.status !== "draft" && current.status !== "approved") return state;
          return {
            posts: state.posts.map((post) =>
              post.id === id
                ? { ...post, caption: next, status: "draft", design_prompt: null, image_url: null }
                : post,
            ),
            audit: pushAudit(state.audit, "edit", { post: id }),
          };
        });
      },

      replaceCaption: (id, caption) => {
        const next = caption.trim();
        if (!next) return;
        set((state) => ({
          posts: state.posts.map((post) =>
            post.id === id
              ? {
                  ...post,
                  caption: next,
                  status: "draft",
                  design_prompt: null,
                  image_url: null,
                  video_script: null,
                  result: {},
                }
              : post,
          ),
          audit: pushAudit(state.audit, "regenerate", { post: id }),
        }));
      },

      approve: (id) => {
        set((state) => ({
          posts: state.posts.map((post) =>
            post.id === id && post.status === "draft" ? { ...post, status: "approved" } : post,
          ),
          audit: pushAudit(state.audit, "approve", { post: id }),
        }));
      },

      schedule: (id, publishAt) => {
        set((state) => ({
          posts: state.posts.map((post) =>
            post.id === id && post.status === "approved"
              ? { ...post, status: "scheduled", publish_at: publishAt, result: {} }
              : post,
          ),
          audit: pushAudit(state.audit, "schedule", { post: id, at: publishAt }),
        }));
      },

      unschedule: (id) => {
        set((state) => ({
          posts: state.posts.map((post) =>
            post.id === id && post.status === "scheduled"
              ? { ...post, status: "approved", publish_at: null, result: {} }
              : post,
          ),
          audit: pushAudit(state.audit, "unschedule", { post: id }),
        }));
      },

      returnToDraft: (id) => {
        set((state) => ({
          posts: state.posts.map((post) =>
            post.id === id && post.status === "failed"
              ? { ...post, status: "draft", publish_at: null, result: {} }
              : post,
          ),
          audit: pushAudit(state.audit, "return_draft", { post: id }),
        }));
      },

      removePost: (id) => {
        set((state) => {
          const current = state.posts.find((post) => post.id === id);
          if (!current || current.status === "scheduled") return state;
          return {
            posts: state.posts.filter((post) => post.id !== id),
            audit: pushAudit(state.audit, "delete_post", { post: id }),
          };
        });
      },

      setDesign: (id, prompt) => {
        set((state) => ({
          posts: state.posts.map((post) =>
            post.id === id ? { ...post, design_prompt: prompt } : post,
          ),
          audit: pushAudit(state.audit, "design_prompt", { post: id }),
        }));
      },

      setImage: (id, url) => {
        set((state) => ({
          posts: state.posts.map((post) => (post.id === id ? { ...post, image_url: url } : post)),
          audit: pushAudit(state.audit, "generate_image", { post: id }),
        }));
      },

      addSchedule: (input) => {
        const id = rid();
        const row: RaSchedule = {
          ...input,
          id,
          status: "running",
          generated_posts: 0,
          created_at: new Date().toISOString(),
        };
        set((state) => ({ schedules: [row, ...state.schedules] }));
        return id;
      },

      finishSchedule: (id, status, added) => {
        set((state) => ({
          schedules: state.schedules.map((row) =>
            row.id === id
              ? { ...row, status, generated_posts: row.generated_posts + added }
              : row,
          ),
        }));
      },

      toggleConnection: (brandId, platform) => {
        const existing = get().connections.find(
          (conn) => conn.brand_id === brandId && conn.platform === platform,
        );
        if (existing) {
          set((state) => ({
            connections: state.connections.filter((conn) => conn.id !== existing.id),
            audit: pushAudit(state.audit, "disconnect", { platform, brand: brandId }),
          }));
          return false;
        }
        const conn: Connection = {
          id: rid(),
          brand_id: brandId,
          platform,
          account_id: `${platform}-demo`,
          demo: true,
        };
        set((state) => ({
          connections: [...state.connections, conn],
          audit: pushAudit(state.audit, "connect", { platform, brand: brandId }),
        }));
        return true;
      },

      spend: (amount) => set((state) => ({ credits: state.credits + amount })),

      sweepDue: () => {
        const now = Date.now();
        const state = get();
        let settled = 0;
        const audits: AuditEntry[] = [];
        const posts = state.posts.map((post) => {
          if (post.status !== "scheduled" || !post.publish_at) return post;
          const due = new Date(post.publish_at).getTime();
          if (Number.isNaN(due) || due > now) return post;
          const connected = state.connections.some(
            (conn) => conn.brand_id === post.brand_id && conn.platform === post.platform,
          );
          const next = settle(post, connected);
          settled += 1;
          audits.push(entry(next.action, { post: post.id, platform: post.platform }));
          return next.post;
        });
        if (!settled) return 0;
        set({ posts, audit: [...audits, ...state.audit].slice(0, 200) });
        return settled;
      },
    }),
    {
      name: "mobigrowth-v1",
      skipHydration: true,
      partialize: (state) => ({
        brands: state.brands,
        posts: state.posts,
        connections: state.connections,
        schedules: state.schedules,
        audit: state.audit,
        credits: state.credits,
        activeBrandId: state.activeBrandId,
      }),
    },
  ),
);

export function useHydrated(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const finish = () => setReady(true);
    const unsub = useStudio.persist.onFinishHydration(finish);
    if (useStudio.persist.hasHydrated()) finish();
    else void useStudio.persist.rehydrate();
    return unsub;
  }, []);
  return ready;
}
