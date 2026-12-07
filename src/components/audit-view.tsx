import { useStudio } from "@/lib/store";
import { formatNairobi } from "@/lib/time";
import { ACTION_LABEL } from "@/lib/types";
import { Card } from "@/components/ui";

export function AuditView() {
  const audit = useStudio((state) => state.audit);
  return (
    <div className="grid max-w-3xl gap-3">
      <div>
        <h2 className="font-display text-2xl">Audit</h2>
        <p className="mt-1 text-sm text-muted">What changed in this browser.</p>
      </div>
      {audit.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">No activity yet.</p>
        </Card>
      ) : (
        audit.map((row) => (
          <Card key={row.id}>
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium">{ACTION_LABEL[row.action] ?? row.action}</p>
              <p className="text-xs text-muted">{formatNairobi(row.at)}</p>
            </div>
            <p className="mt-1 text-xs text-muted">{summarize(row.detail)}</p>
          </Card>
        ))
      )}
    </div>
  );
}

function summarize(detail: Record<string, unknown>): string {
  const bits: string[] = [];
  if (typeof detail.name === "string") bits.push(detail.name);
  if (typeof detail.platform === "string") bits.push(detail.platform);
  if (typeof detail.posts === "number") bits.push(`${detail.posts} posts`);
  if (typeof detail.at === "string") bits.push(detail.at);
  return bits.join(" · ");
}
