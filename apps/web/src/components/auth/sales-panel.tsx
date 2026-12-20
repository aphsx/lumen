/**
 * The pitch shown beside the sign-in and sign-up forms in local and cloud mode.
 *
 * Sign-in is the highest-intent page either deployment has, so it carries the
 * argument for the product rather than just a card on an empty background: what
 * Lumen does and which engines it reaches.
 *
 * Demo and whitelabel deliberately never see this. A demo visitor has already
 * decided to look, and a whitelabel tenant is not ours to sell to.
 */

import { IconCheck } from "@tabler/icons-react";
import { PLANS, platformTierMembers } from "@workspace/config/plans";
import { cloudPricingUrl, marketingUrl, type ReferralSource } from "@workspace/config/referrals";
import { ModelIcon } from "@workspace/ui/brand/model-icon";
import type { ReactNode } from "react";
import { m } from "@/paraglide/messages";

/** Everything Lumen reaches, named — the coverage claim is the product. */
const ENGINES = [...platformTierMembers("scraped"), ...platformTierMembers("api")];

const GITHUB_URL = "https://github.com/lumenhq/lumen";

/** The comparison the pricing rests on, kept in step with what a plan actually samples. */
const RUNS_PER_DAY = PLANS.basic.standardRunsPerDay;

interface Bullet {
	/** Doubles as the list key. */
	text: string;
	/** Set where the bullet is an invitation rather than a statement. */
	href?: string;
}

interface Pitch {
	headline: string;
	bullets: Bullet[];
}

const CLOUD_PITCH: Pitch = {
	get headline() {
		return m.be_brand_ai_recommends();
	},
	bullets: [
		{
			get text() {
				return m.track_your_ai_visibility();
			},
		},
		{
			get text() {
				return m.benchmark_against_your_competitors();
			},
		},
		{
			get text() {
				return m.analyze_citations_to_find();
			},
		},
		{
			get text() {
				return m.runs_per_day_profounds({ multiple: RUNS_PER_DAY });
			},
		},
	],
};

const SELF_HOSTED_PITCH: Pitch = {
	get headline() {
		return m.self_host_your_aeo();
	},
	bullets: [
		{
			get text() {
				return m.track_your_ai_visibility();
			},
		},
		{
			get text() {
				return m.unlimited_prompts_brands_and();
			},
		},
		{
			get text() {
				return m.bring_your_own_model();
			},
		},
		{
			get text() {
				return m.please_star_us_on();
			},
			href: GITHUB_URL,
		},
	],
};

type SalesPanelVariant = "cloud" | "self-hosted";

export function SalesPanel({ variant }: { variant: SalesPanelVariant }) {
	const pitch = variant === "cloud" ? CLOUD_PITCH : SELF_HOSTED_PITCH;

	return (
		<div className="flex flex-1 flex-col justify-between gap-8">
			<h2 className="text-3xl font-semibold leading-[1.1] tracking-tight text-balance">{pitch.headline}</h2>

			<ul className="space-y-2.5">
				{pitch.bullets.map((bullet) => (
					<li key={bullet.text} className="flex items-start gap-2.5 text-sm">
						<IconCheck className="mt-0.5 size-4 shrink-0 text-primary" />
						{bullet.href ? (
							<a
								href={bullet.href}
								target="_blank"
								rel="noopener noreferrer"
								className="underline underline-offset-2 hover:opacity-80"
							>
								{bullet.text}
							</a>
						) : (
							<span>{bullet.text}</span>
						)}
					</li>
				))}
			</ul>

			<EngineStrip />
		</div>
	);
}

/** The coverage claim, spelled out. Names sit beside logos because three Google surfaces share a mark. */
function EngineStrip() {
	return (
		<div>
			<p className="font-mono text-[10px] uppercase leading-none tracking-[0.2em] text-muted-foreground">
				{m.tracking()}
			</p>
			<ul className="mt-3 flex flex-wrap gap-1.5">
				{ENGINES.map((engine) => (
					<li
						key={engine.model}
						className="inline-flex items-center gap-1.5 rounded-md border bg-card px-2 py-1 text-[11px] leading-none"
					>
						<ModelIcon iconId={engine.iconId} className="size-3 shrink-0 text-muted-foreground" />
						{engine.label}
					</li>
				))}
			</ul>
		</div>
	);
}

export function SalesFooterLinks({ source }: { source: ReferralSource }): ReactNode {
	const linkClass = "hover:text-foreground";
	return (
		<div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2">
			<p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
				<a href={marketingUrl("/docs", source)} className={linkClass}>
					{m.docs()}
				</a>
				<a href={cloudPricingUrl(source)} className={linkClass}>
					{m.pricing()}
				</a>
				<a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
					{m.github()}
				</a>
			</p>
		</div>
	);
}
