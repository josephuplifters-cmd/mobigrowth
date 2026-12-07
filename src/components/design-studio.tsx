import { useMemo } from "react";
import { useStudio } from "@/lib/store";
import { PLATFORM_LABEL } from "@/lib/types";
import { NeedBrand } from "@/components/need-brand";
import { useActions } from "@/components/studio-context";
import { Button, Card } from "@/components/ui";

export function DesignStudio() {
  const brandId = useStudio((state) => state.activeBrandId);
  const brands = useStudio((state) => state.brands);
  const allPosts = useStudio((state) => state.posts);
  const brand = brands.find((item) => item.id === brandId);
  const posts = useMemo(
    () =>
      allPosts.filter(
        (post) => post.brand_id === brandId && (post.design_prompt || post.image_url),
      ),
    [allPosts, brandId],
  );
  const { go } = useActions();

  if (!brand) return <NeedBrand />;

  return (
    <div className="grid max-w-3xl gap-4">
      <div>
        <h2 className="font-display text-2xl">Design studio</h2>
        <p className="mt-1 text-sm text-muted">
          Visuals made from a caption and the brand kit. Generate them on each draft in the planner.
        </p>
      </div>
      {posts.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">No design prompts or images yet.</p>
          <Button className="mt-3" variant="ghost" onClick={() => go("planner")}>
            Open planner
          </Button>
        </Card>
      ) : (
        posts.map((post) => (
          <Card key={post.id}>
            <p className="text-xs text-muted">{PLATFORM_LABEL[post.platform]}</p>
            <p className="mt-2 text-sm">{post.caption}</p>
            {post.design_prompt && (
              <p className="mt-2 text-xs text-muted">
                <span className="font-medium text-ink">Prompt. </span>
                {post.design_prompt}
              </p>
            )}
            {post.image_url && (
              <img
                src={post.image_url}
                alt="Generated visual"
                className="mt-3 w-full rounded-md border border-line"
              />
            )}
          </Card>
        ))
      )}
    </div>
  );
}
