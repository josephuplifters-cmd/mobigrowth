import { useMemo } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useStudio } from "@/lib/store";
import { PLATFORM_LABEL, STATUS_LABEL, type Platform, type PostStatus } from "@/lib/types";
import { NeedBrand } from "@/components/need-brand";
import { Card } from "@/components/ui";

export function AnalyticsView() {
  const brandId = useStudio((state) => state.activeBrandId);
  const brands = useStudio((state) => state.brands);
  const allPosts = useStudio((state) => state.posts);
  const brand = brands.find((item) => item.id === brandId);
  const posts = useMemo(
    () => allPosts.filter((post) => post.brand_id === brandId),
    [allPosts, brandId],
  );
  const brandCount = brands.length;

  if (!brand) return <NeedBrand />;

  const byStatus = new Map<PostStatus, number>();
  const byPlatform = new Map<Platform, number>();
  for (const post of posts) {
    byStatus.set(post.status, (byStatus.get(post.status) ?? 0) + 1);
    byPlatform.set(post.platform, (byPlatform.get(post.platform) ?? 0) + 1);
  }
  const published = byStatus.get("published") ?? 0;
  const rate = posts.length ? Math.round((published / posts.length) * 1000) / 10 : 0;
  const chart = [...byPlatform.entries()].map(([platform, count]) => ({
    name: PLATFORM_LABEL[platform],
    posts: count,
  }));

  return (
    <div className="grid max-w-3xl gap-4">
      <div>
        <h2 className="font-display text-2xl">Analytics</h2>
        <p className="mt-1 text-sm text-muted">Counts from this browser, for {brand.name}.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Posts" value={posts.length} />
        <Stat label="Published" value={`${rate}%`} />
        <Stat label="Brands" value={brandCount} />
        <Stat label="Scheduled" value={byStatus.get("scheduled") ?? 0} />
      </div>
      <Card>
        <h3 className="font-display text-xl">By platform</h3>
        {chart.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No posts yet.</p>
        ) : (
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart}>
                <XAxis dataKey="name" tick={{ fill: "var(--color-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} width={28} tick={{ fill: "var(--color-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: "var(--color-line)" }}
                  contentStyle={{
                    background: "var(--color-surface)",
                    border: "1px solid var(--color-line)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="posts" fill="var(--color-ink)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {(Object.keys(STATUS_LABEL) as PostStatus[]).map((status) => (
          <Stat key={status} label={STATUS_LABEL[status]} value={byStatus.get(status) ?? 0} />
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <p className="font-display text-2xl tabular-nums">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}
