import { useMemo, useState } from "react";
import { draftRa } from "@/lib/ai.functions";
import { useStudio } from "@/lib/store";
import { formatNairobi } from "@/lib/time";
import { PLATFORM_LABEL, toAiBrand, type Platform } from "@/lib/types";
import { NeedBrand } from "@/components/need-brand";
import { useActions } from "@/components/studio-context";
import { Area, Button, Card, Field, PlatformPicker, TextInput } from "@/components/ui";

export function Campaigns() {
  const brandId = useStudio((state) => state.activeBrandId);
  const brands = useStudio((state) => state.brands);
  const allSchedules = useStudio((state) => state.schedules);
  const brand = brands.find((item) => item.id === brandId);
  const schedules = useMemo(
    () => allSchedules.filter((row) => row.brand_id === brandId),
    [allSchedules, brandId],
  );
  const addPosts = useStudio((state) => state.addPosts);
  const addSchedule = useStudio((state) => state.addSchedule);
  const finishSchedule = useStudio((state) => state.finishSchedule);
  const spend = useStudio((state) => state.spend);
  const { busy, run, note } = useActions();
  const [brief, setBrief] = useState("");
  const [days, setDays] = useState(7);
  const [platforms, setPlatforms] = useState<Platform[]>(["facebook", "instagram"]);

  if (!brand) return <NeedBrand />;

  function toggle(platform: Platform) {
    setPlatforms((current) => {
      if (current.includes(platform)) {
        return current.length === 1 ? current : current.filter((item) => item !== platform);
      }
      return [...current, platform];
    });
  }

  async function launch(existingId?: string, existingBrief?: string, existingDays?: number, existingPlatforms?: Platform[]) {
    const theme = existingBrief ?? brief;
    const count = existingDays ?? days;
    const plats = existingPlatforms ?? platforms;
    const id =
      existingId ??
      addSchedule({
        brand_id: brand!.id,
        brief: theme,
        days: count,
        platforms: plats,
      });
    const res = await draftRa({
      data: { brand: toAiBrand(brand!), brief: theme, days: count, platforms: plats },
    });
    if (!res.ok) {
      finishSchedule(id, "failed", 0);
      throw new Error(res.error);
    }
    const added = addPosts(
      brand!.id,
      res.posts.map((post) => ({
        platform: post.platform,
        caption: post.caption,
        design_prompt: post.design_prompt,
        video_script: post.video_script,
      })),
      "ra_schedule",
    );
    finishSchedule(id, "completed", added);
    spend(added * 2);
    note(`${added} campaign drafts are in the planner. They still need approval.`);
  }

  return (
    <div className="grid max-w-3xl gap-4">
      <div>
        <h2 className="font-display text-2xl">Campaigns</h2>
        <p className="mt-1 text-sm text-muted">
          A multi-day pack: caption, image prompt, and a short video script. Everything lands as a draft.
        </p>
      </div>
      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void run(() => launch());
        }}
      >
        <PlatformPicker value={platforms} onToggle={toggle} />
        <Field label="Theme">
          <Area
            required
            rows={4}
            value={brief}
            onChange={(event) => setBrief(event.target.value)}
            placeholder="Theme for the next several days"
          />
        </Field>
        <Field label="Days">
          <TextInput
            type="number"
            min={1}
            max={10}
            value={days}
            onChange={(event) => setDays(Number(event.target.value))}
          />
        </Field>
        <Button type="submit" disabled={busy || !brief.trim()}>
          {busy ? "Working…" : "Launch campaign"}
        </Button>
      </form>
      {schedules.map((row) => (
        <Card key={row.id}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium">Campaign</p>
            <p className="text-xs text-muted">{row.status}</p>
          </div>
          <p className="mt-2 text-sm">{row.brief}</p>
          <p className="mt-2 text-xs text-muted">
            {row.days} days · {row.generated_posts} posts ·{" "}
            {row.platforms.map((platform) => PLATFORM_LABEL[platform]).join(", ")} ·{" "}
            {formatNairobi(row.created_at)}
          </p>
          <Button
            className="mt-3"
            variant="ghost"
            disabled={busy}
            onClick={() =>
              run(() => launch(row.id, row.brief, row.days, row.platforms))
            }
          >
            Run again
          </Button>
        </Card>
      ))}
    </div>
  );
}
