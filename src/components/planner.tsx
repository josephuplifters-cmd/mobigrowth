import { useEffect, useMemo, useState } from "react";
import { draftPosts } from "@/lib/ai.functions";
import { useStudio } from "@/lib/store";
import { dayNumber, nairobiDateKey, upcomingDays, weekdayOf } from "@/lib/time";
import {
  STATUS_LABEL,
  toAiBrand,
  type Platform,
  type PostStatus,
} from "@/lib/types";
import { PostCard } from "@/components/post-card";
import { useActions } from "@/components/studio-context";
import { Area, Button, Card, cx, Field, PlatformPicker, TextInput } from "@/components/ui";

const FILTERS: Array<{ id: "all" | PostStatus; label: string }> = [
  { id: "all", label: "All" },
  { id: "draft", label: STATUS_LABEL.draft },
  { id: "approved", label: STATUS_LABEL.approved },
  { id: "scheduled", label: STATUS_LABEL.scheduled },
  { id: "published", label: STATUS_LABEL.published },
  { id: "failed", label: STATUS_LABEL.failed },
];

export function Planner() {
  const brandId = useStudio((state) => state.activeBrandId);
  const brands = useStudio((state) => state.brands);
  const allPosts = useStudio((state) => state.posts);
  const brand = brands.find((item) => item.id === brandId);
  const posts = useMemo(
    () => allPosts.filter((post) => post.brand_id === brandId),
    [allPosts, brandId],
  );
  const addPosts = useStudio((state) => state.addPosts);
  const loadSample = useStudio((state) => state.loadSample);
  const spend = useStudio((state) => state.spend);
  const { busy, run, note, go, prefill } = useActions();
  const [brief, setBrief] = useState(prefill);
  const [days, setDays] = useState(7);
  const [platforms, setPlatforms] = useState<Platform[]>(["facebook", "instagram"]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");

  useEffect(() => {
    if (prefill) setBrief(prefill);
  }, [prefill]);

  if (!brand) {
    return (
      <div className="max-w-xl">
        <h2 className="font-display text-2xl">One brief. A week of posts in the brand’s voice.</h2>
        <p className="mt-3 text-sm text-muted">
          Save the voice once. Drafts stay drafts until you approve them. Scheduling uses Nairobi
          time, and publishing here is a dry run — nothing is sent to a live account.
        </p>
        <ol className="mt-5 grid gap-2 text-sm">
          <li className="rounded-xl border border-line bg-surface p-4">1. Set the brand kit.</li>
          <li className="rounded-xl border border-line bg-surface p-4">2. Draft from a brief.</li>
          <li className="rounded-xl border border-line bg-surface p-4">3. Approve, then schedule.</li>
        </ol>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button onClick={() => go("brandkit")}>Create a brand kit</Button>
          <Button
            variant="ghost"
            onClick={() => {
              loadSample();
              note("Savanna & Soap is ready. Write a brief when you want drafts.");
            }}
          >
            Use the Nairobi sample
          </Button>
        </div>
      </div>
    );
  }

  const daysAhead = upcomingDays(7);
  const counts = new Map<string, number>();
  for (const post of posts) {
    if (!post.publish_at || post.status === "failed") continue;
    const key = nairobiDateKey(post.publish_at);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const visible = filter === "all" ? posts : posts.filter((post) => post.status === filter);

  function toggle(platform: Platform) {
    setPlatforms((current) => {
      if (current.includes(platform)) {
        return current.length === 1 ? current : current.filter((item) => item !== platform);
      }
      return [...current, platform];
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      <form
        className="grid h-fit gap-3 lg:sticky lg:top-6"
        onSubmit={(event) => {
          event.preventDefault();
          void run(async () => {
            const res = await draftPosts({
              data: { brand: toAiBrand(brand), brief, days, platforms },
            });
            if (!res.ok) throw new Error(res.error);
            const count = addPosts(brand.id, res.posts, "generate");
            spend(count);
            note(`${count} draft${count === 1 ? "" : "s"} ready for review.`);
          });
        }}
      >
        <div>
          <h2 className="font-display text-2xl">What do you want to promote?</h2>
          <p className="mt-1 text-sm text-muted">{brand.name}</p>
        </div>
        <PlatformPicker value={platforms} onToggle={toggle} />
        <Field label="Brief">
          <Area
            rows={5}
            required
            value={brief}
            onChange={(event) => setBrief(event.target.value)}
            placeholder="Our skincare range this week. Mention free delivery in Nairobi."
          />
        </Field>
        <Field label="Number of posts">
          <TextInput
            type="number"
            min={1}
            max={14}
            value={days}
            onChange={(event) => setDays(Number(event.target.value))}
          />
        </Field>
        <Button type="submit" disabled={busy || !brief.trim()}>
          {busy ? "Working…" : "Draft posts"}
        </Button>
      </form>

      <div className="grid gap-3">
        <div className="grid grid-cols-7 gap-1">
          {daysAhead.map((day) => (
            <div key={day} className="rounded-md border border-line bg-surface px-1 py-2 text-center">
              <p className="text-xs text-muted">{weekdayOf(day)}</p>
              <p className="text-sm tabular-nums">{dayNumber(day)}</p>
              <p className="text-xs text-muted tabular-nums">{counts.get(day) ?? 0}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={cx(
                "h-11 rounded-md border px-3 text-sm",
                filter === item.id
                  ? "border-ink bg-accent text-accent-fg"
                  : "border-line bg-surface text-muted",
              )}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        {visible.length === 0 ? (
          <Card>
            <p className="text-sm text-muted">
              {posts.length === 0
                ? "No posts yet. Describe a promotion, or open Campaigns for a multi-day run."
                : "Nothing in this filter."}
            </p>
          </Card>
        ) : (
          visible.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
}
