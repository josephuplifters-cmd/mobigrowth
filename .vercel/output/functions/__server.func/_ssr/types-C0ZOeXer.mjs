//#region node_modules/.nitro/vite/services/ssr/assets/types-C0ZOeXer.js
var PLATFORMS = [
	"facebook",
	"instagram",
	"linkedin",
	"tiktok",
	"whatsapp"
];
var PLATFORM_LABEL = {
	facebook: "Facebook",
	instagram: "Instagram",
	linkedin: "LinkedIn",
	tiktok: "TikTok",
	whatsapp: "WhatsApp"
};
var PLATFORM_MARK = {
	facebook: "Fb",
	instagram: "Ig",
	linkedin: "In",
	tiktok: "Tk",
	whatsapp: "Wa"
};
var STATUS_LABEL = {
	draft: "Draft",
	approved: "Approved",
	scheduled: "Scheduled",
	published: "Published",
	failed: "Failed"
};
function toAiBrand(brand) {
	const p = brand.profile;
	return {
		name: brand.name,
		profile: {
			description: p.description,
			industry: p.industry,
			location: p.location,
			audience: p.audience,
			voice: p.voice,
			tone: p.tone,
			colors: p.colors,
			fonts: p.fonts,
			keywords: p.keywords,
			tone_notes: p.tone_notes
		}
	};
}
function isPlatform(value) {
	return PLATFORMS.includes(value);
}
function splitList(value, max = 12) {
	return value.split(",").map((part) => part.trim()).filter(Boolean).slice(0, max);
}
function safeHttpUrl(value) {
	try {
		const url = new URL(value);
		if (url.protocol === "https:" || url.protocol === "http:") return url.toString();
	} catch {}
	return "";
}
function safeHex(value) {
	return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value) ? value : "";
}
function brandScore(brand) {
	return [
		brand.name,
		brand.profile.description,
		brand.profile.audience,
		brand.profile.tone.length > 0 || brand.profile.voice,
		brand.profile.colors.length > 0
	].filter(Boolean).length * 20;
}
var ACTION_LABEL = {
	create_brand: "Brand created",
	update_brand: "Brand updated",
	delete_brand: "Brand deleted",
	generate: "Drafts created",
	regenerate: "Caption regenerated",
	edit: "Caption edited",
	approve: "Post approved",
	schedule: "Post scheduled",
	unschedule: "Schedule cleared",
	delete_post: "Post deleted",
	design_prompt: "Design prompt written",
	generate_image: "Image generated",
	ra_schedule: "Campaign drafted",
	connect: "Demo connection saved",
	disconnect: "Connection removed",
	published: "Dry-run publish",
	publish_failed: "Publish failed",
	webhook_post: "Incoming draft",
	reply_draft: "Reply drafted",
	return_draft: "Returned to draft"
};
//#endregion
export { STATUS_LABEL as a, safeHex as c, toAiBrand as d, PLATFORM_MARK as i, safeHttpUrl as l, PLATFORMS as n, brandScore as o, PLATFORM_LABEL as r, isPlatform as s, ACTION_LABEL as t, splitList as u };
