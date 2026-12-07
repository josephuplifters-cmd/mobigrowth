import { useStudio } from "@/lib/store";
import { useActions } from "@/components/studio-context";
import { Button } from "@/components/ui";

export function NeedBrand() {
  const loadSample = useStudio((state) => state.loadSample);
  const { go, note } = useActions();
  return (
    <div className="max-w-xl">
      <h2 className="font-display text-2xl">Create a brand kit first</h2>
      <p className="mt-2 text-sm text-muted">Voice, audience, and colors are applied to every draft.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={() => go("brandkit")}>Create a brand kit</Button>
        <Button
          variant="ghost"
          onClick={() => {
            loadSample();
            note("Savanna & Soap is ready.");
          }}
        >
          Use the Nairobi sample
        </Button>
      </div>
    </div>
  );
}
