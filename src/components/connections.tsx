import { useMemo } from "react";
import { useStudio } from "@/lib/store";
import { PLATFORM_LABEL, PLATFORMS } from "@/lib/types";
import { NeedBrand } from "@/components/need-brand";
import { useActions } from "@/components/studio-context";
import { Button, Card } from "@/components/ui";

export function Connections() {
  const brandId = useStudio((state) => state.activeBrandId);
  const brands = useStudio((state) => state.brands);
  const allConnections = useStudio((state) => state.connections);
  const brand = brands.find((item) => item.id === brandId);
  const connections = useMemo(
    () => allConnections.filter((conn) => conn.brand_id === brandId),
    [allConnections, brandId],
  );
  const toggleConnection = useStudio((state) => state.toggleConnection);
  const { note } = useActions();

  if (!brand) return <NeedBrand />;

  return (
    <div className="grid max-w-3xl gap-4">
      <div>
        <h2 className="font-display text-2xl">Connections</h2>
        <p className="mt-1 text-sm text-muted">
          A demo connection only records that you would publish there. It does not sign in to Meta,
          LinkedIn, TikTok, or WhatsApp, and scheduled posts are never sent.
        </p>
      </div>
      {PLATFORMS.map((platform) => {
        const conn = connections.find((item) => item.platform === platform);
        return (
          <Card key={platform} className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">{PLATFORM_LABEL[platform]}</p>
              <p className="text-xs text-muted">
                {conn ? `Demo · ${conn.account_id}` : "Not connected"}
              </p>
            </div>
            <Button
              variant={conn ? "ghost" : "primary"}
              onClick={() => {
                const on = toggleConnection(brand.id, platform);
                note(on ? `${PLATFORM_LABEL[platform]} marked as a demo connection.` : `${PLATFORM_LABEL[platform]} removed.`);
              }}
            >
              {conn ? "Remove" : "Mark as demo"}
            </Button>
          </Card>
        );
      })}
    </div>
  );
}
