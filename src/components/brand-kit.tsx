import { useEffect, useState } from "react";
import { useStudio } from "@/lib/store";
import {
  brandScore,
  safeHex,
  safeHttpUrl,
  splitList,
  type BrandProfile,
} from "@/lib/types";
import { useActions } from "@/components/studio-context";
import { Area, Button, Card, Field, TextInput } from "@/components/ui";

type FormState = {
  name: string;
  description: string;
  industry: string;
  audience: string;
  voice: string;
  tone_notes: string;
  colors: string;
  logo_url: string;
  fonts: string;
  keywords: string;
  location: string;
};

const EMPTY: FormState = {
  name: "",
  description: "",
  industry: "",
  audience: "",
  voice: "",
  tone_notes: "",
  colors: "",
  logo_url: "",
  fonts: "",
  keywords: "",
  location: "Nairobi, Kenya",
};

function fromBrand(brand: { name: string; profile: BrandProfile }): FormState {
  return {
    name: brand.name,
    description: brand.profile.description,
    industry: brand.profile.industry,
    audience: brand.profile.audience,
    voice: brand.profile.voice || brand.profile.tone.join(", "),
    tone_notes: brand.profile.tone_notes,
    colors: brand.profile.colors.join(", "),
    logo_url: brand.profile.logo_url,
    fonts: brand.profile.fonts.join(", "),
    keywords: brand.profile.keywords.join(", "),
    location: brand.profile.location,
  };
}

function toProfile(form: FormState): BrandProfile {
  const voice = form.voice.trim();
  return {
    description: form.description.trim(),
    industry: form.industry.trim(),
    location: form.location.trim() || "Nairobi, Kenya",
    audience: form.audience.trim(),
    voice,
    tone: splitList(voice, 8),
    colors: splitList(form.colors, 6),
    fonts: splitList(form.fonts, 4),
    keywords: splitList(form.keywords, 12),
    tone_notes: form.tone_notes.trim(),
    logo_url: safeHttpUrl(form.logo_url.trim()),
  };
}

export function BrandKit() {
  const brands = useStudio((state) => state.brands);
  const activeId = useStudio((state) => state.activeBrandId);
  const setActiveBrand = useStudio((state) => state.setActiveBrand);
  const addBrand = useStudio((state) => state.addBrand);
  const updateBrand = useStudio((state) => state.updateBrand);
  const deleteBrand = useStudio((state) => state.deleteBrand);
  const loadSample = useStudio((state) => state.loadSample);
  const { note } = useActions();
  const active = brands.find((brand) => brand.id === activeId) ?? null;
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [arm, setArm] = useState(false);

  useEffect(() => {
    if (brands.length === 0) {
      setEditing("new");
      setForm(EMPTY);
    }
  }, [brands.length]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="grid max-w-3xl gap-4">
      <div>
        <h2 className="font-display text-2xl">Brand kit</h2>
        <p className="mt-1 text-sm text-muted">
          Set this once. Captions and visuals are written from it.
        </p>
      </div>

      {brands.length > 0 && (
        <Field label="Working brand">
          <select
            className="h-11 w-full rounded-md border border-line bg-bg px-3 text-sm"
            aria-label="Select brand"
            value={active?.id ?? ""}
            onChange={(event) => {
              setActiveBrand(event.target.value);
              setEditing(null);
              setArm(false);
            }}
          >
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
        </Field>
      )}

      {active && editing !== active.id && (
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-2xl">{active.name}</h3>
              <p className="mt-1 text-sm text-muted">{active.profile.description}</p>
            </div>
            <p className="text-sm tabular-nums text-muted">{brandScore(active)}%</p>
          </div>
          <div className="mt-3 h-1 rounded-full bg-line">
            <div className="h-1 rounded-full bg-ink" style={{ width: `${brandScore(active)}%` }} />
          </div>
          <p className="mt-3 text-sm text-muted">
            Voice: {active.profile.voice || "Not set"} · Audience: {active.profile.audience || "Not set"}
          </p>
          {active.profile.colors.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {active.profile.colors.map((color) => {
                const hex = safeHex(color);
                return hex ? (
                  <span
                    key={color}
                    title={color}
                    className="h-8 w-8 rounded-sm border border-line"
                    style={{ background: hex }}
                  />
                ) : (
                  <span key={color} className="rounded-sm border border-line px-2 py-1 text-xs">
                    {color}
                  </span>
                );
              })}
            </div>
          )}
          {active.profile.keywords.length > 0 && (
            <p className="mt-3 text-xs text-muted">{active.profile.keywords.join(" · ")}</p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                setEditing(active.id);
                setForm(fromBrand(active));
                setArm(false);
              }}
            >
              Edit kit
            </Button>
            <Button variant="ghost" onClick={() => { setEditing("new"); setForm(EMPTY); }}>
              New brand
            </Button>
            {arm ? (
              <>
                <Button
                  variant="danger"
                  onClick={() => {
                    deleteBrand(active.id);
                    setArm(false);
                    note("Brand and its drafts were removed.");
                  }}
                >
                  Delete brand and drafts
                </Button>
                <Button variant="quiet" onClick={() => setArm(false)}>
                  Cancel
                </Button>
              </>
            ) : (
              <Button variant="quiet" onClick={() => setArm(true)}>
                Delete
              </Button>
            )}
          </div>
        </Card>
      )}

      {(editing === "new" || (active && editing === active.id)) && (
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const profile = toProfile(form);
            if (editing && editing !== "new") {
              updateBrand(editing, form.name.trim(), profile);
              note("Brand kit updated.");
            } else {
              addBrand(form.name.trim(), profile);
              note("Brand kit saved.");
            }
            setEditing(null);
          }}
        >
          <Field label="Brand name">
            <TextInput required value={form.name} onChange={(event) => set("name", event.target.value)} />
          </Field>
          <Field label="What you do and who you serve">
            <Area
              required
              rows={4}
              value={form.description}
              onChange={(event) => set("description", event.target.value)}
            />
          </Field>
          <Field label="Industry">
            <TextInput value={form.industry} onChange={(event) => set("industry", event.target.value)} />
          </Field>
          <Field label="Audience">
            <TextInput value={form.audience} onChange={(event) => set("audience", event.target.value)} />
          </Field>
          <Field label="Voice, comma separated">
            <TextInput
              value={form.voice}
              placeholder="warm, plain-spoken, witty"
              onChange={(event) => set("voice", event.target.value)}
            />
          </Field>
          <Field label="Tone notes">
            <TextInput
              value={form.tone_notes}
              placeholder="When to be formal, and when a greeting in Kiswahili fits"
              onChange={(event) => set("tone_notes", event.target.value)}
            />
          </Field>
          <Field label="Colors, comma separated">
            <TextInput
              value={form.colors}
              placeholder="#1C211E, #C4B8A5"
              onChange={(event) => set("colors", event.target.value)}
            />
          </Field>
          <Field label="Logo URL">
            <TextInput
              value={form.logo_url}
              placeholder="https://"
              onChange={(event) => set("logo_url", event.target.value)}
            />
          </Field>
          <Field label="Fonts">
            <TextInput value={form.fonts} onChange={(event) => set("fonts", event.target.value)} />
          </Field>
          <Field label="Keywords">
            <TextInput
              value={form.keywords}
              placeholder="Nairobi, free delivery"
              onChange={(event) => set("keywords", event.target.value)}
            />
          </Field>
          <Field label="Location">
            <TextInput value={form.location} onChange={(event) => set("location", event.target.value)} />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button type="submit">{editing === "new" ? "Save brand kit" : "Update brand kit"}</Button>
            {brands.length > 0 && (
              <Button variant="ghost" onClick={() => setEditing(null)}>
                Cancel
              </Button>
            )}
            {brands.length === 0 && (
              <Button
                variant="ghost"
                onClick={() => {
                  loadSample();
                  setEditing(null);
                  note("Savanna & Soap is ready.");
                }}
              >
                Use the Nairobi sample
              </Button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
