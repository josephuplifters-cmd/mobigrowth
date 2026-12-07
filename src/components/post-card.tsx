import { useEffect, useState } from "react";
import { generateImage, rewriteCaption, writeDesignPrompt } from "@/lib/ai.functions";
import { useStudio } from "@/lib/store";
import { formatNairobi, localInputToUtc } from "@/lib/time";
import {
  PLATFORM_LABEL,
  PLATFORM_MARK,
  STATUS_LABEL,
  toAiBrand,
  type Post,
} from "@/lib/types";
import { useActions } from "@/components/studio-context";
import { Area, Button, Card, cx, Field, TextInput } from "@/components/ui";

export function PostCard({ post }: { post: Post }) {
  const brand = useStudio((state) => state.brands.find((item) => item.id === post.brand_id));
  const updateCaption = useStudio((state) => state.updateCaption);
  const replaceCaption = useStudio((state) => state.replaceCaption);
  const approve = useStudio((state) => state.approve);
  const schedule = useStudio((state) => state.schedule);
  const unschedule = useStudio((state) => state.unschedule);
  const returnToDraft = useStudio((state) => state.returnToDraft);
  const removePost = useStudio((state) => state.removePost);
  const setDesign = useStudio((state) => state.setDesign);
  const setImage = useStudio((state) => state.setImage);
  const spend = useStudio((state) => state.spend);
  const { busy, run, note } = useActions();
  const [caption, setCaption] = useState(post.caption);
  const [when, setWhen] = useState("");
  const [armDelete, setArmDelete] = useState(false);
  const editable = post.status === "draft" || post.status === "approved";

  useEffect(() => {
    setCaption(post.caption);
  }, [post.caption, post.id]);

  if (!brand) return null;

  const noteText = typeof post.result.note === "string" ? post.result.note : "";
  const errorText = typeof post.result.error === "string" ? post.result.error : "";

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-sm border border-line px-1.5 text-xs font-medium">
            {PLATFORM_MARK[post.platform]}
          </span>
          <span className="text-sm text-muted">{PLATFORM_LABEL[post.platform]}</span>
        </div>
        <span
          className={cx(
            "text-xs font-medium",
            post.status === "failed" && "text-danger",
            post.status === "published" && "text-ok",
            post.status !== "failed" && post.status !== "published" && "text-muted",
          )}
        >
          {STATUS_LABEL[post.status]}
        </span>
      </div>

      <Area
        className="mt-3"
        rows={4}
        aria-label="Post caption"
        value={caption}
        disabled={!editable || busy}
        onChange={(event) => setCaption(event.target.value)}
        onBlur={() => {
          if (caption.trim() !== post.caption) updateCaption(post.id, caption);
        }}
      />
      <p className="mt-1 text-right text-xs text-muted tabular-nums">{caption.length} characters</p>

      {post.design_prompt && (
        <p className="mt-2 text-xs text-muted">
          <span className="font-medium text-ink">Design prompt. </span>
          {post.design_prompt}
        </p>
      )}
      {post.image_url && (
        <img
          src={post.image_url}
          alt="Generated visual for this post"
          className="mt-3 w-full rounded-md border border-line"
        />
      )}
      {post.video_script && (
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-medium">Video script</summary>
          <p className="mt-2 whitespace-pre-wrap text-xs text-muted">{post.video_script}</p>
        </details>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {post.status === "draft" && (
          <Button disabled={busy} onClick={() => approve(post.id)}>
            Approve
          </Button>
        )}
        {editable && (
          <>
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  const res = await rewriteCaption({
                    data: { brand: toAiBrand(brand), caption: post.caption, platform: post.platform },
                  });
                  if (!res.ok) throw new Error(res.error);
                  replaceCaption(post.id, res.caption);
                  spend(1);
                  note("Caption rewritten. It is a draft again.");
                })
              }
            >
              Regenerate
            </Button>
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  const res = await writeDesignPrompt({
                    data: { brand: toAiBrand(brand), caption: post.caption, platform: post.platform },
                  });
                  if (!res.ok) throw new Error(res.error);
                  setDesign(post.id, res.prompt);
                  spend(1);
                  note("Design prompt saved.");
                })
              }
            >
              Design prompt
            </Button>
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  const prompt = [
                    `Brand ${brand.name}. Colors: ${brand.profile.colors.join(", ") || "warm neutrals"}.`,
                    post.design_prompt || post.caption,
                  ].join(" ");
                  const res = await generateImage({ data: { prompt } });
                  if (!res.ok) throw new Error(res.error);
                  setImage(post.id, res.url);
                  spend(4);
                  note("Image ready. It stays on this draft until you schedule it.");
                })
              }
            >
              Generate image
            </Button>
          </>
        )}
        {post.status === "scheduled" && (
          <Button variant="ghost" disabled={busy} onClick={() => unschedule(post.id)}>
            Unschedule
          </Button>
        )}
        {post.status === "failed" && (
          <Button variant="ghost" disabled={busy} onClick={() => returnToDraft(post.id)}>
            Return to draft
          </Button>
        )}
        {post.status !== "scheduled" &&
          (armDelete ? (
            <>
              <Button variant="danger" disabled={busy} onClick={() => removePost(post.id)}>
                Confirm delete
              </Button>
              <Button variant="quiet" onClick={() => setArmDelete(false)}>
                Cancel
              </Button>
            </>
          ) : (
            <Button variant="quiet" disabled={busy} onClick={() => setArmDelete(true)}>
              Delete
            </Button>
          ))}
      </div>

      {post.status === "approved" && (
        <form
          className="mt-3 flex flex-wrap items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const iso = localInputToUtc(when);
            if (!iso) return;
            schedule(post.id, iso);
            note("Scheduled. It will dry-run publish when that Nairobi time arrives.");
          }}
        >
          <div className="min-w-52 flex-1">
            <Field label="Publish at (Nairobi time)">
              <TextInput
                type="datetime-local"
                required
                value={when}
                onChange={(event) => setWhen(event.target.value)}
              />
            </Field>
          </div>
          <Button type="submit" disabled={busy}>
            Schedule
          </Button>
        </form>
      )}

      {post.publish_at && (
        <p className="mt-3 text-xs text-muted">Goes out {formatNairobi(post.publish_at)} Nairobi</p>
      )}
      {noteText && <p className="mt-2 text-xs text-muted">{noteText}</p>}
      {errorText && <p className="mt-2 text-xs text-danger">{errorText}</p>}
    </Card>
  );
}
