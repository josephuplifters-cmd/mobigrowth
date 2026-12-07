import { i as __toESM } from "../_runtime.mjs";
import { b as require_jsx_runtime, q as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { a as STATUS_LABEL, c as safeHex, d as toAiBrand, i as PLATFORM_MARK, l as safeHttpUrl, n as PLATFORMS, o as brandScore, r as PLATFORM_LABEL, s as isPlatform, t as ACTION_LABEL, u as splitList } from "./types-C0ZOeXer.mjs";
import { a as Link2, c as GitBranch, i as Route, l as ChartColumn, o as Layers, r as ScrollText, s as Image, t as Wallet, u as CalendarDays } from "../_libs/lucide-react.mjs";
import { a as ResponsiveContainer, i as Bar, n as YAxis, o as Tooltip, r as XAxis, t as BarChart } from "../_libs/recharts+[...].mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-DiDXUNdi.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CREDIT_NOTE_CONNECTED = "Demo connection only. Nothing was posted to the live platform.";
var CREDIT_NOTE_DRY = "Dry run. No account is connected, so nothing was posted.";
function rid() {
	return crypto.randomUUID();
}
function entry(action, detail) {
	return {
		id: rid(),
		action,
		detail,
		at: (/* @__PURE__ */ new Date()).toISOString()
	};
}
function pushAudit(current, action, detail) {
	return [entry(action, detail), ...current].slice(0, 200);
}
var SAMPLE_PROFILE = {
	description: "Small-batch skincare made in Nairobi from Kenyan botanicals — shea, moringa, and tea tree — for people who want a short routine and plain ingredient lists.",
	industry: "Skincare",
	location: "Nairobi, Kenya",
	audience: "People 22–35 in Nairobi who buy on Instagram and want locally made products with free delivery.",
	voice: "warm, plain-spoken, a little witty",
	tone: [
		"warm",
		"plain-spoken",
		"witty"
	],
	colors: [
		"#1C211E",
		"#C4B8A5",
		"#F3F2EE"
	],
	fonts: ["Newsreader", "Figtree"],
	keywords: [
		"Nairobi",
		"shea",
		"moringa",
		"free delivery"
	],
	tone_notes: "Casual in captions, precise about ingredients. Never shouty. A Kiswahili greeting is welcome when it fits.",
	logo_url: ""
};
function settle(post, connected) {
	if (post.platform === "tiktok" || post.platform === "whatsapp") return {
		action: "publish_failed",
		post: {
			...post,
			status: "failed",
			result: { error: `${PLATFORM_LABEL[post.platform]} publishing is not available. The post was not sent.` }
		}
	};
	if (post.platform === "instagram" && !post.image_url) return {
		action: "publish_failed",
		post: {
			...post,
			status: "failed",
			result: { error: "Instagram needs an image. Generate one, then schedule again." }
		}
	};
	return {
		action: "published",
		post: {
			...post,
			status: "published",
			result: {
				simulated: true,
				platform: post.platform,
				published_at: (/* @__PURE__ */ new Date()).toISOString(),
				note: connected ? CREDIT_NOTE_CONNECTED : CREDIT_NOTE_DRY
			}
		}
	};
}
var useStudio = create()(persist((set, get) => ({
	brands: [],
	posts: [],
	connections: [],
	schedules: [],
	audit: [],
	credits: 0,
	activeBrandId: null,
	addBrand: (name, profile) => {
		const id = rid();
		const brand = {
			id,
			name,
			profile,
			created_at: (/* @__PURE__ */ new Date()).toISOString()
		};
		set((state) => ({
			brands: [...state.brands, brand],
			activeBrandId: id,
			audit: pushAudit(state.audit, "create_brand", { name })
		}));
		return id;
	},
	updateBrand: (id, name, profile) => {
		set((state) => ({
			brands: state.brands.map((brand) => brand.id === id ? {
				...brand,
				name,
				profile
			} : brand),
			audit: pushAudit(state.audit, "update_brand", { name })
		}));
	},
	deleteBrand: (id) => {
		set((state) => {
			const remaining = state.brands.filter((brand) => brand.id !== id);
			const active = state.activeBrandId === id ? remaining[0]?.id ?? null : state.activeBrandId;
			return {
				brands: remaining,
				posts: state.posts.filter((post) => post.brand_id !== id),
				connections: state.connections.filter((conn) => conn.brand_id !== id),
				schedules: state.schedules.filter((row) => row.brand_id !== id),
				activeBrandId: active,
				audit: pushAudit(state.audit, "delete_brand", { brand: id })
			};
		});
	},
	setActiveBrand: (id) => set({ activeBrandId: id }),
	loadSample: () => {
		const id = rid();
		const brand = {
			id,
			name: "Savanna & Soap",
			profile: SAMPLE_PROFILE,
			created_at: (/* @__PURE__ */ new Date()).toISOString()
		};
		set((state) => ({
			brands: [...state.brands, brand],
			activeBrandId: id,
			audit: pushAudit(state.audit, "create_brand", {
				name: brand.name,
				sample: true
			})
		}));
		return id;
	},
	addPosts: (brandId, drafts, action) => {
		const posts = drafts.filter((draft) => draft.caption.trim()).map((draft) => ({
			id: rid(),
			brand_id: brandId,
			platform: draft.platform,
			caption: draft.caption.trim(),
			status: "draft",
			publish_at: null,
			result: {},
			design_prompt: draft.design_prompt?.trim() || null,
			image_url: null,
			video_script: draft.video_script?.trim() || null,
			created_at: (/* @__PURE__ */ new Date()).toISOString()
		}));
		if (!posts.length) return 0;
		set((state) => ({
			posts: [...posts, ...state.posts],
			audit: pushAudit(state.audit, action, {
				brand: brandId,
				posts: posts.length
			})
		}));
		return posts.length;
	},
	updateCaption: (id, caption) => {
		const next = caption.trim();
		if (!next) return;
		set((state) => {
			const current = state.posts.find((post) => post.id === id);
			if (!current || current.caption === next) return state;
			if (current.status !== "draft" && current.status !== "approved") return state;
			return {
				posts: state.posts.map((post) => post.id === id ? {
					...post,
					caption: next,
					status: "draft",
					design_prompt: null,
					image_url: null
				} : post),
				audit: pushAudit(state.audit, "edit", { post: id })
			};
		});
	},
	replaceCaption: (id, caption) => {
		const next = caption.trim();
		if (!next) return;
		set((state) => ({
			posts: state.posts.map((post) => post.id === id ? {
				...post,
				caption: next,
				status: "draft",
				design_prompt: null,
				image_url: null,
				video_script: null,
				result: {}
			} : post),
			audit: pushAudit(state.audit, "regenerate", { post: id })
		}));
	},
	approve: (id) => {
		set((state) => ({
			posts: state.posts.map((post) => post.id === id && post.status === "draft" ? {
				...post,
				status: "approved"
			} : post),
			audit: pushAudit(state.audit, "approve", { post: id })
		}));
	},
	schedule: (id, publishAt) => {
		set((state) => ({
			posts: state.posts.map((post) => post.id === id && post.status === "approved" ? {
				...post,
				status: "scheduled",
				publish_at: publishAt,
				result: {}
			} : post),
			audit: pushAudit(state.audit, "schedule", {
				post: id,
				at: publishAt
			})
		}));
	},
	unschedule: (id) => {
		set((state) => ({
			posts: state.posts.map((post) => post.id === id && post.status === "scheduled" ? {
				...post,
				status: "approved",
				publish_at: null,
				result: {}
			} : post),
			audit: pushAudit(state.audit, "unschedule", { post: id })
		}));
	},
	returnToDraft: (id) => {
		set((state) => ({
			posts: state.posts.map((post) => post.id === id && post.status === "failed" ? {
				...post,
				status: "draft",
				publish_at: null,
				result: {}
			} : post),
			audit: pushAudit(state.audit, "return_draft", { post: id })
		}));
	},
	removePost: (id) => {
		set((state) => {
			const current = state.posts.find((post) => post.id === id);
			if (!current || current.status === "scheduled") return state;
			return {
				posts: state.posts.filter((post) => post.id !== id),
				audit: pushAudit(state.audit, "delete_post", { post: id })
			};
		});
	},
	setDesign: (id, prompt) => {
		set((state) => ({
			posts: state.posts.map((post) => post.id === id ? {
				...post,
				design_prompt: prompt
			} : post),
			audit: pushAudit(state.audit, "design_prompt", { post: id })
		}));
	},
	setImage: (id, url) => {
		set((state) => ({
			posts: state.posts.map((post) => post.id === id ? {
				...post,
				image_url: url
			} : post),
			audit: pushAudit(state.audit, "generate_image", { post: id })
		}));
	},
	addSchedule: (input) => {
		const id = rid();
		const row = {
			...input,
			id,
			status: "running",
			generated_posts: 0,
			created_at: (/* @__PURE__ */ new Date()).toISOString()
		};
		set((state) => ({ schedules: [row, ...state.schedules] }));
		return id;
	},
	finishSchedule: (id, status, added) => {
		set((state) => ({ schedules: state.schedules.map((row) => row.id === id ? {
			...row,
			status,
			generated_posts: row.generated_posts + added
		} : row) }));
	},
	toggleConnection: (brandId, platform) => {
		const existing = get().connections.find((conn) => conn.brand_id === brandId && conn.platform === platform);
		if (existing) {
			set((state) => ({
				connections: state.connections.filter((conn) => conn.id !== existing.id),
				audit: pushAudit(state.audit, "disconnect", {
					platform,
					brand: brandId
				})
			}));
			return false;
		}
		const conn = {
			id: rid(),
			brand_id: brandId,
			platform,
			account_id: `${platform}-demo`,
			demo: true
		};
		set((state) => ({
			connections: [...state.connections, conn],
			audit: pushAudit(state.audit, "connect", {
				platform,
				brand: brandId
			})
		}));
		return true;
	},
	spend: (amount) => set((state) => ({ credits: state.credits + amount })),
	sweepDue: () => {
		const now = Date.now();
		const state = get();
		let settled = 0;
		const audits = [];
		const posts = state.posts.map((post) => {
			if (post.status !== "scheduled" || !post.publish_at) return post;
			const due = new Date(post.publish_at).getTime();
			if (Number.isNaN(due) || due > now) return post;
			const next = settle(post, state.connections.some((conn) => conn.brand_id === post.brand_id && conn.platform === post.platform));
			settled += 1;
			audits.push(entry(next.action, {
				post: post.id,
				platform: post.platform
			}));
			return next.post;
		});
		if (!settled) return 0;
		set({
			posts,
			audit: [...audits, ...state.audit].slice(0, 200)
		});
		return settled;
	}
}), {
	name: "mobigrowth-v1",
	skipHydration: true,
	partialize: (state) => ({
		brands: state.brands,
		posts: state.posts,
		connections: state.connections,
		schedules: state.schedules,
		audit: state.audit,
		credits: state.credits,
		activeBrandId: state.activeBrandId
	})
}));
function useHydrated() {
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const finish = () => setReady(true);
		const unsub = useStudio.persist.onFinishHydration(finish);
		if (useStudio.persist.hasHydrated()) finish();
		else useStudio.persist.rehydrate();
		return unsub;
	}, []);
	return ready;
}
var StudioActions = (0, import_react.createContext)(null);
function useActions() {
	const value = (0, import_react.useContext)(StudioActions);
	if (!value) throw new Error("Studio actions are missing");
	return value;
}
function cx(...parts) {
	return parts.filter(Boolean).join(" ");
}
var buttonClass = {
	primary: "inline-flex h-11 items-center justify-center rounded-md bg-accent px-4 text-sm font-medium text-accent-fg transition-opacity duration-150 hover:opacity-90 disabled:opacity-50",
	ghost: "inline-flex h-11 items-center justify-center rounded-md border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors duration-150 hover:bg-bg disabled:opacity-50",
	quiet: "inline-flex h-11 items-center justify-center rounded-md px-3 text-sm font-medium text-muted hover:text-ink disabled:opacity-50",
	danger: "inline-flex h-11 items-center justify-center rounded-md border border-line bg-surface px-4 text-sm font-medium text-danger disabled:opacity-50"
};
function Button({ variant = "primary", className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: cx(buttonClass[variant], className),
		...props
	});
}
var fieldClass = "w-full rounded-md border border-line bg-bg px-3 text-sm text-ink placeholder:text-muted";
function Field({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "grid gap-2 text-sm font-medium text-ink",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }), children]
	});
}
function TextInput(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		...props,
		className: cx(fieldClass, "h-11", props.className)
	});
}
function Area(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
		...props,
		className: cx(fieldClass, "py-2 leading-normal", props.className)
	});
}
function Card({ children, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
		className: cx("rounded-xl border border-line bg-surface p-4", className),
		children
	});
}
function Banner({ tone, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "alert",
		className: cx("mt-4 rounded-md border border-line bg-surface px-3 py-2 text-sm", tone === "danger" ? "text-danger" : "text-ok"),
		children
	});
}
function PlatformPicker({ value, onToggle }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-wrap gap-2",
		children: PLATFORMS.map((platform) => {
			const on = value.includes(platform);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: cx("inline-flex h-11 items-center gap-2 rounded-md border px-3 text-sm", on ? "border-ink bg-surface text-ink" : "border-line bg-surface text-muted"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					className: "h-4 w-4 accent-ink",
					checked: on,
					onChange: () => onToggle(platform)
				}), PLATFORM_LABEL[platform]]
			}, platform);
		})
	});
}
function NeedBrand() {
	const loadSample = useStudio((state) => state.loadSample);
	const { go, note } = useActions();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-2xl",
				children: "Create a brand kit first"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Voice, audience, and colors are applied to every draft."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => go("brandkit"),
					children: "Create a brand kit"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: () => {
						loadSample();
						note("Savanna & Soap is ready.");
					},
					children: "Use the Nairobi sample"
				})]
			})
		]
	});
}
function AnalyticsView() {
	const brandId = useStudio((state) => state.activeBrandId);
	const brands = useStudio((state) => state.brands);
	const allPosts = useStudio((state) => state.posts);
	const brand = brands.find((item) => item.id === brandId);
	const posts = (0, import_react.useMemo)(() => allPosts.filter((post) => post.brand_id === brandId), [allPosts, brandId]);
	const brandCount = brands.length;
	if (!brand) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeedBrand, {});
	const byStatus = /* @__PURE__ */ new Map();
	const byPlatform = /* @__PURE__ */ new Map();
	for (const post of posts) {
		byStatus.set(post.status, (byStatus.get(post.status) ?? 0) + 1);
		byPlatform.set(post.platform, (byPlatform.get(post.platform) ?? 0) + 1);
	}
	const published = byStatus.get("published") ?? 0;
	const rate = posts.length ? Math.round(published / posts.length * 1e3) / 10 : 0;
	const chart = [...byPlatform.entries()].map(([platform, count]) => ({
		name: PLATFORM_LABEL[platform],
		posts: count
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid max-w-3xl gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-2xl",
				children: "Analytics"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-muted",
				children: [
					"Counts from this browser, for ",
					brand.name,
					"."
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Posts",
						value: posts.length
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Published",
						value: `${rate}%`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Brands",
						value: brandCount
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Scheduled",
						value: byStatus.get("scheduled") ?? 0
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-display text-xl",
				children: "By platform"
			}), chart.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "No posts yet."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 h-56 w-full",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
					width: "100%",
					height: "100%",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
						data: chart,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
								dataKey: "name",
								tick: {
									fill: "var(--color-muted)",
									fontSize: 12
								},
								axisLine: false,
								tickLine: false
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
								allowDecimals: false,
								width: 28,
								tick: {
									fill: "var(--color-muted)",
									fontSize: 12
								},
								axisLine: false,
								tickLine: false
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
								cursor: { fill: "var(--color-line)" },
								contentStyle: {
									background: "var(--color-surface)",
									border: "1px solid var(--color-line)",
									borderRadius: 12,
									fontSize: 12
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
								dataKey: "posts",
								fill: "var(--color-ink)",
								radius: [
									4,
									4,
									0,
									0
								]
							})
						]
					})
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 sm:grid-cols-3",
				children: Object.keys(STATUS_LABEL).map((status) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: STATUS_LABEL[status],
					value: byStatus.get(status) ?? 0
				}, status))
			})
		]
	});
}
function Stat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-line bg-surface p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-display text-2xl tabular-nums",
			children: value
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted",
			children: label
		})]
	});
}
var NAIROBI = "Africa/Nairobi";
function nairobiToday(now = /* @__PURE__ */ new Date()) {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: NAIROBI,
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(now);
}
function shiftDate(isoDate, days) {
	const [year, month, day] = isoDate.split("-").map(Number);
	const next = new Date(Date.UTC(year, month - 1, day + days));
	return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}-${String(next.getUTCDate()).padStart(2, "0")}`;
}
function weekdayOf(isoDate) {
	return new Intl.DateTimeFormat("en-KE", {
		timeZone: NAIROBI,
		weekday: "short"
	}).format(/* @__PURE__ */ new Date(`${isoDate}T12:00:00+03:00`));
}
function dayNumber(isoDate) {
	return new Intl.DateTimeFormat("en-KE", {
		timeZone: NAIROBI,
		day: "numeric"
	}).format(/* @__PURE__ */ new Date(`${isoDate}T12:00:00+03:00`));
}
function formatNairobi(iso) {
	if (!iso) return "";
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return "";
	return date.toLocaleString("en-KE", {
		timeZone: NAIROBI,
		dateStyle: "medium",
		timeStyle: "short"
	});
}
function nairobiDateKey(iso) {
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return "";
	return nairobiToday(date);
}
/** datetime-local has no zone. Treat the value as Nairobi time (UTC+3, no DST). */
function localInputToUtc(value) {
	if (!value) return null;
	const withSeconds = value.length === 16 ? `${value}:00` : value;
	const date = /* @__PURE__ */ new Date(`${withSeconds}+03:00`);
	if (Number.isNaN(date.getTime())) return null;
	return date.toISOString();
}
function upcomingDays(count, now = /* @__PURE__ */ new Date()) {
	const start = nairobiToday(now);
	return Array.from({ length: count }, (_, index) => shiftDate(start, index));
}
function AuditView() {
	const audit = useStudio((state) => state.audit);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid max-w-3xl gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display text-2xl",
			children: "Audit"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-muted",
			children: "What changed in this browser."
		})] }), audit.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: "No activity yet."
		}) }) : audit.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium",
				children: ACTION_LABEL[row.action] ?? row.action
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: formatNairobi(row.at)
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-xs text-muted",
			children: summarize(row.detail)
		})] }, row.id))]
	});
}
function summarize(detail) {
	const bits = [];
	if (typeof detail.name === "string") bits.push(detail.name);
	if (typeof detail.platform === "string") bits.push(detail.platform);
	if (typeof detail.posts === "number") bits.push(`${detail.posts} posts`);
	if (typeof detail.at === "string") bits.push(detail.at);
	return bits.join(" · ");
}
var EMPTY = {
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
	location: "Nairobi, Kenya"
};
function fromBrand(brand) {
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
		location: brand.profile.location
	};
}
function toProfile(form) {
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
		logo_url: safeHttpUrl(form.logo_url.trim())
	};
}
function BrandKit() {
	const brands = useStudio((state) => state.brands);
	const activeId = useStudio((state) => state.activeBrandId);
	const setActiveBrand = useStudio((state) => state.setActiveBrand);
	const addBrand = useStudio((state) => state.addBrand);
	const updateBrand = useStudio((state) => state.updateBrand);
	const deleteBrand = useStudio((state) => state.deleteBrand);
	const loadSample = useStudio((state) => state.loadSample);
	const { note } = useActions();
	const active = brands.find((brand) => brand.id === activeId) ?? null;
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)(EMPTY);
	const [arm, setArm] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (brands.length === 0) {
			setEditing("new");
			setForm(EMPTY);
		}
	}, [brands.length]);
	function set(key, value) {
		setForm((current) => ({
			...current,
			[key]: value
		}));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid max-w-3xl gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-2xl",
				children: "Brand kit"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Set this once. Captions and visuals are written from it."
			})] }),
			brands.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Working brand",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "h-11 w-full rounded-md border border-line bg-bg px-3 text-sm",
					"aria-label": "Select brand",
					value: active?.id ?? "",
					onChange: (event) => {
						setActiveBrand(event.target.value);
						setEditing(null);
						setArm(false);
					},
					children: brands.map((brand) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: brand.id,
						children: brand.name
					}, brand.id))
				})
			}),
			active && editing !== active.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-2xl",
						children: active.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: active.profile.description
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm tabular-nums text-muted",
						children: [brandScore(active), "%"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 h-1 rounded-full bg-line",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-1 rounded-full bg-ink",
						style: { width: `${brandScore(active)}%` }
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 text-sm text-muted",
					children: [
						"Voice: ",
						active.profile.voice || "Not set",
						" · Audience: ",
						active.profile.audience || "Not set"
					]
				}),
				active.profile.colors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: active.profile.colors.map((color) => {
						const hex = safeHex(color);
						return hex ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							title: color,
							className: "h-8 w-8 rounded-sm border border-line",
							style: { background: hex }
						}, color) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-sm border border-line px-2 py-1 text-xs",
							children: color
						}, color);
					})
				}),
				active.profile.keywords.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-xs text-muted",
					children: active.profile.keywords.join(" · ")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: () => {
								setEditing(active.id);
								setForm(fromBrand(active));
								setArm(false);
							},
							children: "Edit kit"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: () => {
								setEditing("new");
								setForm(EMPTY);
							},
							children: "New brand"
						}),
						arm ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "danger",
							onClick: () => {
								deleteBrand(active.id);
								setArm(false);
								note("Brand and its drafts were removed.");
							},
							children: "Delete brand and drafts"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "quiet",
							onClick: () => setArm(false),
							children: "Cancel"
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "quiet",
							onClick: () => setArm(true),
							children: "Delete"
						})
					]
				})
			] }),
			(editing === "new" || active && editing === active.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-3",
				onSubmit: (event) => {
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
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Brand name",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							required: true,
							value: form.name,
							onChange: (event) => set("name", event.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "What you do and who you serve",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
							required: true,
							rows: 4,
							value: form.description,
							onChange: (event) => set("description", event.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Industry",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							value: form.industry,
							onChange: (event) => set("industry", event.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Audience",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							value: form.audience,
							onChange: (event) => set("audience", event.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Voice, comma separated",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							value: form.voice,
							placeholder: "warm, plain-spoken, witty",
							onChange: (event) => set("voice", event.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Tone notes",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							value: form.tone_notes,
							placeholder: "When to be formal, and when a greeting in Kiswahili fits",
							onChange: (event) => set("tone_notes", event.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Colors, comma separated",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							value: form.colors,
							placeholder: "#1C211E, #C4B8A5",
							onChange: (event) => set("colors", event.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Logo URL",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							value: form.logo_url,
							placeholder: "https://",
							onChange: (event) => set("logo_url", event.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Fonts",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							value: form.fonts,
							onChange: (event) => set("fonts", event.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Keywords",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							value: form.keywords,
							placeholder: "Nairobi, free delivery",
							onChange: (event) => set("keywords", event.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Location",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							value: form.location,
							onChange: (event) => set("location", event.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								children: editing === "new" ? "Save brand kit" : "Update brand kit"
							}),
							brands.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								onClick: () => setEditing(null),
								children: "Cancel"
							}),
							brands.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								onClick: () => {
									loadSample();
									setEditing(null);
									note("Savanna & Soap is ready.");
								},
								children: "Use the Nairobi sample"
							})
						]
					})
				]
			})
		]
	});
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var draftPosts = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("6d2763448ead730748d820550d2238f1d72ad123c8ca38daff4eddc702af1144"));
var draftRa = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("cf3a992875eeba2e7e04b9de43c91f240e7b68a67e7aa02d64f91714250290a8"));
var rewriteCaption = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("a9ec5ecd34a3767787f402b93c810cb325fda146a8663da8bdabb3676328ee03"));
var writeDesignPrompt = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("2aaea653d275ce5299c599bfb2f89e1f3f8a00de53f9ae59a098c2f28c0df8ff"));
var draftReply = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("760508486bd14956def862c7628d0a24b82fe1bbc40e3eb1a8998ce9f1e3e72d"));
var generateImage = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("f4f7102c98fb06b3bb2a78d01e16cff50f34f042ca33370ef939be87660105a0"));
function Campaigns() {
	const brandId = useStudio((state) => state.activeBrandId);
	const brands = useStudio((state) => state.brands);
	const allSchedules = useStudio((state) => state.schedules);
	const brand = brands.find((item) => item.id === brandId);
	const schedules = (0, import_react.useMemo)(() => allSchedules.filter((row) => row.brand_id === brandId), [allSchedules, brandId]);
	const addPosts = useStudio((state) => state.addPosts);
	const addSchedule = useStudio((state) => state.addSchedule);
	const finishSchedule = useStudio((state) => state.finishSchedule);
	const spend = useStudio((state) => state.spend);
	const { busy, run, note } = useActions();
	const [brief, setBrief] = (0, import_react.useState)("");
	const [days, setDays] = (0, import_react.useState)(7);
	const [platforms, setPlatforms] = (0, import_react.useState)(["facebook", "instagram"]);
	if (!brand) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeedBrand, {});
	function toggle(platform) {
		setPlatforms((current) => {
			if (current.includes(platform)) return current.length === 1 ? current : current.filter((item) => item !== platform);
			return [...current, platform];
		});
	}
	async function launch(existingId, existingBrief, existingDays, existingPlatforms) {
		const theme = existingBrief ?? brief;
		const count = existingDays ?? days;
		const plats = existingPlatforms ?? platforms;
		const id = existingId ?? addSchedule({
			brand_id: brand.id,
			brief: theme,
			days: count,
			platforms: plats
		});
		const res = await draftRa({ data: {
			brand: toAiBrand(brand),
			brief: theme,
			days: count,
			platforms: plats
		} });
		if (!res.ok) {
			finishSchedule(id, "failed", 0);
			throw new Error(res.error);
		}
		const added = addPosts(brand.id, res.posts.map((post) => ({
			platform: post.platform,
			caption: post.caption,
			design_prompt: post.design_prompt,
			video_script: post.video_script
		})), "ra_schedule");
		finishSchedule(id, "completed", added);
		spend(added * 2);
		note(`${added} campaign drafts are in the planner. They still need approval.`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid max-w-3xl gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-2xl",
				children: "Campaigns"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "A multi-day pack: caption, image prompt, and a short video script. Everything lands as a draft."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-3",
				onSubmit: (event) => {
					event.preventDefault();
					run(() => launch());
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformPicker, {
						value: platforms,
						onToggle: toggle
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Theme",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
							required: true,
							rows: 4,
							value: brief,
							onChange: (event) => setBrief(event.target.value),
							placeholder: "Theme for the next several days"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Days",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							type: "number",
							min: 1,
							max: 10,
							value: days,
							onChange: (event) => setDays(Number(event.target.value))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						disabled: busy || !brief.trim(),
						children: busy ? "Working…" : "Launch campaign"
					})
				]
			}),
			schedules.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium",
						children: "Campaign"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted",
						children: row.status
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm",
					children: row.brief
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-xs text-muted",
					children: [
						row.days,
						" days · ",
						row.generated_posts,
						" posts ·",
						" ",
						row.platforms.map((platform) => PLATFORM_LABEL[platform]).join(", "),
						" ·",
						" ",
						formatNairobi(row.created_at)
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "mt-3",
					variant: "ghost",
					disabled: busy,
					onClick: () => run(() => launch(row.id, row.brief, row.days, row.platforms)),
					children: "Run again"
				})
			] }, row.id))
		]
	});
}
function Connections() {
	const brandId = useStudio((state) => state.activeBrandId);
	const brands = useStudio((state) => state.brands);
	const allConnections = useStudio((state) => state.connections);
	const brand = brands.find((item) => item.id === brandId);
	const connections = (0, import_react.useMemo)(() => allConnections.filter((conn) => conn.brand_id === brandId), [allConnections, brandId]);
	const toggleConnection = useStudio((state) => state.toggleConnection);
	const { note } = useActions();
	if (!brand) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeedBrand, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid max-w-3xl gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display text-2xl",
			children: "Connections"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-muted",
			children: "A demo connection only records that you would publish there. It does not sign in to Meta, LinkedIn, TikTok, or WhatsApp, and scheduled posts are never sent."
		})] }), PLATFORMS.map((platform) => {
			const conn = connections.find((item) => item.platform === platform);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium",
					children: PLATFORM_LABEL[platform]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted",
					children: conn ? `Demo · ${conn.account_id}` : "Not connected"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: conn ? "ghost" : "primary",
					onClick: () => {
						const on = toggleConnection(brand.id, platform);
						note(on ? `${PLATFORM_LABEL[platform]} marked as a demo connection.` : `${PLATFORM_LABEL[platform]} removed.`);
					},
					children: conn ? "Remove" : "Mark as demo"
				})]
			}, platform);
		})]
	});
}
function DesignStudio() {
	const brandId = useStudio((state) => state.activeBrandId);
	const brands = useStudio((state) => state.brands);
	const allPosts = useStudio((state) => state.posts);
	const brand = brands.find((item) => item.id === brandId);
	const posts = (0, import_react.useMemo)(() => allPosts.filter((post) => post.brand_id === brandId && (post.design_prompt || post.image_url)), [allPosts, brandId]);
	const { go } = useActions();
	if (!brand) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeedBrand, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid max-w-3xl gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display text-2xl",
			children: "Design studio"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-muted",
			children: "Visuals made from a caption and the brand kit. Generate them on each draft in the planner."
		})] }), posts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: "No design prompts or images yet."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			className: "mt-3",
			variant: "ghost",
			onClick: () => go("planner"),
			children: "Open planner"
		})] }) : posts.map((post) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: PLATFORM_LABEL[post.platform]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm",
				children: post.caption
			}),
			post.design_prompt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-xs text-muted",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium text-ink",
					children: "Prompt. "
				}), post.design_prompt]
			}),
			post.image_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: post.image_url,
				alt: "Generated visual",
				className: "mt-3 w-full rounded-md border border-line"
			})
		] }, post.id))]
	});
}
function Payments() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid max-w-3xl gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-2xl",
				children: "Payments and WhatsApp"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "These are not connected. Nothing is charged and no message is sent."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-display text-xl",
				children: "M-PESA"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Daraja STK push is not set up. A phone number and amount would be required before any request, and this studio will not pretend a payment went through."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-display text-xl",
				children: "WhatsApp Business"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Cloud API sending is not set up. Use the planner to draft a WhatsApp message, then copy it out. Scheduled WhatsApp posts fail on purpose instead of reporting a fake send."
			})] })
		]
	});
}
function PostCard({ post }) {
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
	const [caption, setCaption] = (0, import_react.useState)(post.caption);
	const [when, setWhen] = (0, import_react.useState)("");
	const [armDelete, setArmDelete] = (0, import_react.useState)(false);
	const editable = post.status === "draft" || post.status === "approved";
	(0, import_react.useEffect)(() => {
		setCaption(post.caption);
	}, [post.caption, post.id]);
	if (!brand) return null;
	const noteText = typeof post.result.note === "string" ? post.result.note : "";
	const errorText = typeof post.result.error === "string" ? post.result.error : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "inline-flex h-7 min-w-7 items-center justify-center rounded-sm border border-line px-1.5 text-xs font-medium",
					children: PLATFORM_MARK[post.platform]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm text-muted",
					children: PLATFORM_LABEL[post.platform]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cx("text-xs font-medium", post.status === "failed" && "text-danger", post.status === "published" && "text-ok", post.status !== "failed" && post.status !== "published" && "text-muted"),
				children: STATUS_LABEL[post.status]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
			className: "mt-3",
			rows: 4,
			"aria-label": "Post caption",
			value: caption,
			disabled: !editable || busy,
			onChange: (event) => setCaption(event.target.value),
			onBlur: () => {
				if (caption.trim() !== post.caption) updateCaption(post.id, caption);
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-1 text-right text-xs text-muted tabular-nums",
			children: [caption.length, " characters"]
		}),
		post.design_prompt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-2 text-xs text-muted",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-medium text-ink",
				children: "Design prompt. "
			}), post.design_prompt]
		}),
		post.image_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: post.image_url,
			alt: "Generated visual for this post",
			className: "mt-3 w-full rounded-md border border-line"
		}),
		post.video_script && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
			className: "mt-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
				className: "cursor-pointer text-sm font-medium",
				children: "Video script"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 whitespace-pre-wrap text-xs text-muted",
				children: post.video_script
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3 flex flex-wrap gap-2",
			children: [
				post.status === "draft" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: busy,
					onClick: () => approve(post.id),
					children: "Approve"
				}),
				editable && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						disabled: busy,
						onClick: () => run(async () => {
							const res = await rewriteCaption({ data: {
								brand: toAiBrand(brand),
								caption: post.caption,
								platform: post.platform
							} });
							if (!res.ok) throw new Error(res.error);
							replaceCaption(post.id, res.caption);
							spend(1);
							note("Caption rewritten. It is a draft again.");
						}),
						children: "Regenerate"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						disabled: busy,
						onClick: () => run(async () => {
							const res = await writeDesignPrompt({ data: {
								brand: toAiBrand(brand),
								caption: post.caption,
								platform: post.platform
							} });
							if (!res.ok) throw new Error(res.error);
							setDesign(post.id, res.prompt);
							spend(1);
							note("Design prompt saved.");
						}),
						children: "Design prompt"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						disabled: busy,
						onClick: () => run(async () => {
							const res = await generateImage({ data: { prompt: [`Brand ${brand.name}. Colors: ${brand.profile.colors.join(", ") || "warm neutrals"}.`, post.design_prompt || post.caption].join(" ") } });
							if (!res.ok) throw new Error(res.error);
							setImage(post.id, res.url);
							spend(4);
							note("Image ready. It stays on this draft until you schedule it.");
						}),
						children: "Generate image"
					})
				] }),
				post.status === "scheduled" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					disabled: busy,
					onClick: () => unschedule(post.id),
					children: "Unschedule"
				}),
				post.status === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					disabled: busy,
					onClick: () => returnToDraft(post.id),
					children: "Return to draft"
				}),
				post.status !== "scheduled" && (armDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "danger",
					disabled: busy,
					onClick: () => removePost(post.id),
					children: "Confirm delete"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "quiet",
					onClick: () => setArmDelete(false),
					children: "Cancel"
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "quiet",
					disabled: busy,
					onClick: () => setArmDelete(true),
					children: "Delete"
				}))
			]
		}),
		post.status === "approved" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "mt-3 flex flex-wrap items-end gap-2",
			onSubmit: (event) => {
				event.preventDefault();
				const iso = localInputToUtc(when);
				if (!iso) return;
				schedule(post.id, iso);
				note("Scheduled. It will dry-run publish when that Nairobi time arrives.");
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-w-52 flex-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Publish at (Nairobi time)",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
						type: "datetime-local",
						required: true,
						value: when,
						onChange: (event) => setWhen(event.target.value)
					})
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				disabled: busy,
				children: "Schedule"
			})]
		}),
		post.publish_at && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-3 text-xs text-muted",
			children: [
				"Goes out ",
				formatNairobi(post.publish_at),
				" Nairobi"
			]
		}),
		noteText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-xs text-muted",
			children: noteText
		}),
		errorText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-xs text-danger",
			children: errorText
		})
	] });
}
var FILTERS = [
	{
		id: "all",
		label: "All"
	},
	{
		id: "draft",
		label: STATUS_LABEL.draft
	},
	{
		id: "approved",
		label: STATUS_LABEL.approved
	},
	{
		id: "scheduled",
		label: STATUS_LABEL.scheduled
	},
	{
		id: "published",
		label: STATUS_LABEL.published
	},
	{
		id: "failed",
		label: STATUS_LABEL.failed
	}
];
function Planner() {
	const brandId = useStudio((state) => state.activeBrandId);
	const brands = useStudio((state) => state.brands);
	const allPosts = useStudio((state) => state.posts);
	const brand = brands.find((item) => item.id === brandId);
	const posts = (0, import_react.useMemo)(() => allPosts.filter((post) => post.brand_id === brandId), [allPosts, brandId]);
	const addPosts = useStudio((state) => state.addPosts);
	const loadSample = useStudio((state) => state.loadSample);
	const spend = useStudio((state) => state.spend);
	const { busy, run, note, go, prefill } = useActions();
	const [brief, setBrief] = (0, import_react.useState)(prefill);
	const [days, setDays] = (0, import_react.useState)(7);
	const [platforms, setPlatforms] = (0, import_react.useState)(["facebook", "instagram"]);
	const [filter, setFilter] = (0, import_react.useState)("all");
	(0, import_react.useEffect)(() => {
		if (prefill) setBrief(prefill);
	}, [prefill]);
	if (!brand) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-2xl",
				children: "One brief. A week of posts in the brand’s voice."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Save the voice once. Drafts stay drafts until you approve them. Scheduling uses Nairobi time, and publishing here is a dry run — nothing is sent to a live account."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
				className: "mt-5 grid gap-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "rounded-xl border border-line bg-surface p-4",
						children: "1. Set the brand kit."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "rounded-xl border border-line bg-surface p-4",
						children: "2. Draft from a brief."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "rounded-xl border border-line bg-surface p-4",
						children: "3. Approve, then schedule."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => go("brandkit"),
					children: "Create a brand kit"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: () => {
						loadSample();
						note("Savanna & Soap is ready. Write a brief when you want drafts.");
					},
					children: "Use the Nairobi sample"
				})]
			})
		]
	});
	const daysAhead = upcomingDays(7);
	const counts = /* @__PURE__ */ new Map();
	for (const post of posts) {
		if (!post.publish_at || post.status === "failed") continue;
		const key = nairobiDateKey(post.publish_at);
		counts.set(key, (counts.get(key) ?? 0) + 1);
	}
	const visible = filter === "all" ? posts : posts.filter((post) => post.status === filter);
	function toggle(platform) {
		setPlatforms((current) => {
			if (current.includes(platform)) return current.length === 1 ? current : current.filter((item) => item !== platform);
			return [...current, platform];
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "grid h-fit gap-3 lg:sticky lg:top-6",
			onSubmit: (event) => {
				event.preventDefault();
				run(async () => {
					const res = await draftPosts({ data: {
						brand: toAiBrand(brand),
						brief,
						days,
						platforms
					} });
					if (!res.ok) throw new Error(res.error);
					const count = addPosts(brand.id, res.posts, "generate");
					spend(count);
					note(`${count} draft${count === 1 ? "" : "s"} ready for review.`);
				});
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl",
					children: "What do you want to promote?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: brand.name
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformPicker, {
					value: platforms,
					onToggle: toggle
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Brief",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
						rows: 5,
						required: true,
						value: brief,
						onChange: (event) => setBrief(event.target.value),
						placeholder: "Our skincare range this week. Mention free delivery in Nairobi."
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Number of posts",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
						type: "number",
						min: 1,
						max: 14,
						value: days,
						onChange: (event) => setDays(Number(event.target.value))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					disabled: busy || !brief.trim(),
					children: busy ? "Working…" : "Draft posts"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-7 gap-1",
					children: daysAhead.map((day) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-md border border-line bg-surface px-1 py-2 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted",
								children: weekdayOf(day)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm tabular-nums",
								children: dayNumber(day)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted tabular-nums",
								children: counts.get(day) ?? 0
							})
						]
					}, day))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: FILTERS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: cx("h-11 rounded-md border px-3 text-sm", filter === item.id ? "border-ink bg-accent text-accent-fg" : "border-line bg-surface text-muted"),
						onClick: () => setFilter(item.id),
						children: item.label
					}, item.id))
				}),
				visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: posts.length === 0 ? "No posts yet. Describe a promotion, or open Campaigns for a multi-day run." : "Nothing in this filter."
				}) }) : visible.map((post) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostCard, { post }, post.id))
			]
		})]
	});
}
function Workflows() {
	const brand = useStudio((state) => state.brands.find((item) => item.id === state.activeBrandId));
	const addPosts = useStudio((state) => state.addPosts);
	const spend = useStudio((state) => state.spend);
	const { busy, run, note, go, setPrefill } = useActions();
	const [comment, setComment] = (0, import_react.useState)("");
	const [replyPlatform, setReplyPlatform] = (0, import_react.useState)("facebook");
	const [incoming, setIncoming] = (0, import_react.useState)("");
	const [incomingPlatform, setIncomingPlatform] = (0, import_react.useState)("facebook");
	if (!brand) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeedBrand, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid max-w-3xl gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-2xl",
				children: "Workflows"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Short paths into the same approval queue. Nothing publishes from here."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-display text-xl",
					children: "New product, then a week of posts"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "Drops a product brief into the planner. You still choose platforms and how many days."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "mt-3",
					variant: "ghost",
					onClick: () => {
						setPrefill(`New product from ${brand.name}. Explain who it is for, one concrete benefit, and where to buy it in ${brand.profile.location || "Nairobi"}.`);
						go("planner");
						note("Brief is in the planner. Adjust it, then draft.");
					},
					children: "Use this path"
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-display text-xl",
					children: "Reply to a comment"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "Writes a reply in the brand voice and saves it as a draft for review."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-3 grid gap-3",
					onSubmit: (event) => {
						event.preventDefault();
						run(async () => {
							const res = await draftReply({ data: {
								brand: toAiBrand(brand),
								comment,
								platform: replyPlatform
							} });
							if (!res.ok) throw new Error(res.error);
							addPosts(brand.id, [{
								platform: replyPlatform,
								caption: res.caption
							}], "reply_draft");
							spend(1);
							setComment("");
							note("Reply saved as a draft.");
							go("planner");
						});
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Customer comment",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
								required: true,
								rows: 3,
								value: comment,
								onChange: (event) => setComment(event.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Reply on",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: "h-11 w-full rounded-md border border-line bg-bg px-3 text-sm",
								value: replyPlatform,
								onChange: (event) => {
									if (isPlatform(event.target.value)) setReplyPlatform(event.target.value);
								},
								children: PLATFORMS.map((platform) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: platform,
									children: PLATFORM_LABEL[platform]
								}, platform))
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							disabled: busy || !comment.trim(),
							children: "Draft a reply"
						})
					]
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-display text-xl",
					children: "Incoming draft"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "Paste a caption from another tool. It joins the queue as a draft. Live webhooks are not connected."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-3 grid gap-3",
					onSubmit: (event) => {
						event.preventDefault();
						addPosts(brand.id, [{
							platform: incomingPlatform,
							caption: incoming
						}], "webhook_post");
						setIncoming("");
						note("Draft added.");
						go("planner");
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Caption",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
								required: true,
								rows: 3,
								value: incoming,
								onChange: (event) => setIncoming(event.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Platform",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: "h-11 w-full rounded-md border border-line bg-bg px-3 text-sm",
								value: incomingPlatform,
								onChange: (event) => {
									if (isPlatform(event.target.value)) setIncomingPlatform(event.target.value);
								},
								children: PLATFORMS.map((platform) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: platform,
									children: PLATFORM_LABEL[platform]
								}, platform))
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							disabled: !incoming.trim(),
							children: "Save as draft"
						})
					]
				})
			] })
		]
	});
}
var NAV = [
	{
		id: "planner",
		label: "Planner",
		icon: CalendarDays
	},
	{
		id: "brandkit",
		label: "Brand kit",
		icon: Layers
	},
	{
		id: "campaigns",
		label: "Campaigns",
		icon: Route
	},
	{
		id: "studio",
		label: "Studio",
		icon: Image
	},
	{
		id: "workflows",
		label: "Workflows",
		icon: GitBranch
	},
	{
		id: "connections",
		label: "Connections",
		icon: Link2
	},
	{
		id: "analytics",
		label: "Analytics",
		icon: ChartColumn
	},
	{
		id: "audit",
		label: "Audit",
		icon: ScrollText
	},
	{
		id: "payments",
		label: "Payments",
		icon: Wallet
	}
];
function StudioApp() {
	const ready = useHydrated();
	const [tab, setTab] = (0, import_react.useState)("planner");
	const [err, setErr] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [prefill, setPrefill] = (0, import_react.useState)("");
	const busyRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!ready) return;
		useStudio.getState().sweepDue();
		const timer = window.setInterval(() => useStudio.getState().sweepDue(), 15e3);
		return () => window.clearInterval(timer);
	}, [ready]);
	async function run(work) {
		if (busyRef.current) return;
		busyRef.current = true;
		setBusy(true);
		setErr("");
		setMsg("");
		try {
			await work();
		} catch (error) {
			setErr(error instanceof Error ? error.message : "Request failed");
		} finally {
			busyRef.current = false;
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioActions.Provider, {
		value: {
			busy,
			run,
			note: setMsg,
			go: (next) => {
				setErr("");
				setTab(next);
			},
			prefill,
			setPrefill
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-h-screen bg-bg text-ink lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "border-b border-line bg-surface lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-b-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 px-4 py-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GrowthMark, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xl leading-none",
							children: "MobiGrowth"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-muted",
							children: "Content studio"
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible",
						"aria-label": "Sections",
						children: NAV.map((item) => {
							const Icon = item.icon;
							const on = tab === item.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: cx("inline-flex h-11 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium", on ? "bg-accent text-accent-fg" : "text-muted hover:text-ink"),
								"aria-current": on ? "page" : void 0,
								onClick: () => {
									setErr("");
									setTab(item.id);
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								}), item.label]
							}, item.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "min-w-0 px-4 py-5 sm:px-6 lg:px-8 lg:py-7",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Header, {}),
					err && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banner, {
						tone: "danger",
						children: err
					}),
					msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banner, {
						tone: "ok",
						children: msg
					}),
					busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted",
						children: "Working…"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6",
						children: !ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Restoring your drafts…"
						}) : tab === "planner" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Planner, {}) : tab === "brandkit" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandKit, {}) : tab === "campaigns" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campaigns, {}) : tab === "studio" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DesignStudio, {}) : tab === "workflows" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Workflows, {}) : tab === "connections" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Connections, {}) : tab === "analytics" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnalyticsView, {}) : tab === "audit" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuditView, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Payments, {})
					})
				]
			})]
		})
	});
}
function Header() {
	const brands = useStudio((state) => state.brands);
	const activeId = useStudio((state) => state.activeBrandId);
	const setActiveBrand = useStudio((state) => state.setActiveBrand);
	const credits = useStudio((state) => state.credits);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "flex flex-wrap items-end justify-between gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted",
			children: "Approve first. Publish is a dry run."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-2xl",
			children: "MobiGrowth"
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-3",
			children: [brands.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "grid gap-1 text-xs text-muted",
				children: ["Brand", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "h-11 min-w-40 rounded-md border border-line bg-surface px-3 text-sm text-ink",
					"aria-label": "Active brand",
					value: activeId ?? "",
					onChange: (event) => setActiveBrand(event.target.value),
					children: brands.map((brand) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: brand.id,
						children: brand.name
					}, brand.id))
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted tabular-nums",
				children: [
					"Credits ",
					credits.toLocaleString("en-KE"),
					" / 5,000"
				]
			})]
		})]
	});
}
function Clock() {
	const [label, setLabel] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		const tick = () => {
			setLabel((/* @__PURE__ */ new Date()).toLocaleTimeString("en-KE", {
				timeZone: NAIROBI,
				hour: "2-digit",
				minute: "2-digit"
			}));
		};
		tick();
		const timer = window.setInterval(tick, 3e4);
		return () => window.clearInterval(timer);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "hidden px-4 pb-4 text-xs text-muted tabular-nums lg:block",
		children: ["Nairobi ", label]
	});
}
function GrowthMark() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 24 24",
		className: "h-6 w-6 text-ink",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "2",
				y: "14",
				width: "4",
				height: "8",
				fill: "currentColor"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "10",
				y: "8",
				width: "4",
				height: "14",
				fill: "currentColor"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "18",
				y: "2",
				width: "4",
				height: "20",
				fill: "currentColor"
			})
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioApp, {});
}
//#endregion
export { Home as component };
