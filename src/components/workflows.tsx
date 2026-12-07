import { useState } from "react";
import { draftReply } from "@/lib/ai.functions";
import { useStudio } from "@/lib/store";
import { isPlatform, PLATFORM_LABEL, PLATFORMS, toAiBrand, type Platform } from "@/lib/types";
import { NeedBrand } from "@/components/need-brand";
import { useActions } from "@/components/studio-context";
import { Area, Button, Card, Field, TextInput } from "@/components/ui";

export function Workflows() {
  const brand = useStudio((state) => state.brands.find((item) => item.id === state.activeBrandId));
  const addPosts = useStudio((state) => state.addPosts);
  const spend = useStudio((state) => state.spend);
  const { busy, run, note, go, setPrefill } = useActions();
  const [comment, setComment] = useState("");
  const [replyPlatform, setReplyPlatform] = useState<Platform>("facebook");
  const [incoming, setIncoming] = useState("");
  const [incomingPlatform, setIncomingPlatform] = useState<Platform>("facebook");

  if (!brand) return <NeedBrand />;

  return (
    <div className="grid max-w-3xl gap-4">
      <div>
        <h2 className="font-display text-2xl">Workflows</h2>
        <p className="mt-1 text-sm text-muted">
          Short paths into the same approval queue. Nothing publishes from here.
        </p>
      </div>

      <Card>
        <h3 className="font-display text-xl">New product, then a week of posts</h3>
        <p className="mt-2 text-sm text-muted">
          Drops a product brief into the planner. You still choose platforms and how many days.
        </p>
        <Button
          className="mt-3"
          variant="ghost"
          onClick={() => {
            setPrefill(
              `New product from ${brand.name}. Explain who it is for, one concrete benefit, and where to buy it in ${brand.profile.location || "Nairobi"}.`,
            );
            go("planner");
            note("Brief is in the planner. Adjust it, then draft.");
          }}
        >
          Use this path
        </Button>
      </Card>

      <Card>
        <h3 className="font-display text-xl">Reply to a comment</h3>
        <p className="mt-2 text-sm text-muted">
          Writes a reply in the brand voice and saves it as a draft for review.
        </p>
        <form
          className="mt-3 grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void run(async () => {
              const res = await draftReply({
                data: { brand: toAiBrand(brand), comment, platform: replyPlatform },
              });
              if (!res.ok) throw new Error(res.error);
              addPosts(brand.id, [{ platform: replyPlatform, caption: res.caption }], "reply_draft");
              spend(1);
              setComment("");
              note("Reply saved as a draft.");
              go("planner");
            });
          }}
        >
          <Field label="Customer comment">
            <Area required rows={3} value={comment} onChange={(event) => setComment(event.target.value)} />
          </Field>
          <Field label="Reply on">
            <select
              className="h-11 w-full rounded-md border border-line bg-bg px-3 text-sm"
              value={replyPlatform}
              onChange={(event) => {
                if (isPlatform(event.target.value)) setReplyPlatform(event.target.value);
              }}
            >
              {PLATFORMS.map((platform) => (
                <option key={platform} value={platform}>
                  {PLATFORM_LABEL[platform]}
                </option>
              ))}
            </select>
          </Field>
          <Button type="submit" disabled={busy || !comment.trim()}>
            Draft a reply
          </Button>
        </form>
      </Card>

      <Card>
        <h3 className="font-display text-xl">Incoming draft</h3>
        <p className="mt-2 text-sm text-muted">
          Paste a caption from another tool. It joins the queue as a draft. Live webhooks are not connected.
        </p>
        <form
          className="mt-3 grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            addPosts(brand.id, [{ platform: incomingPlatform, caption: incoming }], "webhook_post");
            setIncoming("");
            note("Draft added.");
            go("planner");
          }}
        >
          <Field label="Caption">
            <Area required rows={3} value={incoming} onChange={(event) => setIncoming(event.target.value)} />
          </Field>
          <Field label="Platform">
            <select
              className="h-11 w-full rounded-md border border-line bg-bg px-3 text-sm"
              value={incomingPlatform}
              onChange={(event) => {
                if (isPlatform(event.target.value)) setIncomingPlatform(event.target.value);
              }}
            >
              {PLATFORMS.map((platform) => (
                <option key={platform} value={platform}>
                  {PLATFORM_LABEL[platform]}
                </option>
              ))}
            </select>
          </Field>
          <Button type="submit" disabled={!incoming.trim()}>
            Save as draft
          </Button>
        </form>
      </Card>
    </div>
  );
}
