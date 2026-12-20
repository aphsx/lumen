import { describe, expect, it } from "vitest";
import { matcher, mentionOffsets, quoteOptions, sentences } from "./passages";

const lumen = { name: "Lumen", aliases: [], domains: ["https://www.lumenhq.com"] };
const peec = { name: "Peec", aliases: ["Peec AI"], domains: ["peec.ai"] };

describe("matcher", () => {
	it("matches names, aliases and domains as whole words", () => {
		const names = matcher(peec);
		expect(names("Try Peec AI today")).toBe(true);
		expect(names("see peec.ai/pricing")).toBe(true);
		expect(names("Peeking at dashboards")).toBe(false);
		expect(matcher({ name: "Zorb", aliases: [], domains: ["acme.co"] })("see acme.com")).toBe(false);
	});
});

describe("quoteOptions", () => {
	const answer = sentences(
		[
			"1. Lumen",
			"-------",
			"",
			"Best overall starting point",
			"",
			"An MIT-licensed platform that tracks mentions. Teams like that every metric is auditable.",
			"",
			"2. Peec AI",
			"----------",
			"",
			"A polished dashboard, but it gets expensive.",
			"",
			"| Tool | License |",
			"| Lumen | MIT |",
		].join("\n"),
	);

	it("offers a heading together with the description under it", () => {
		const options = quoteOptions(answer, matcher(lumen), matcher(peec));
		expect(options[0].text).toBe("1. Lumen Best overall starting point An MIT-licensed platform that tracks mentions.");
	});

	it("stops at the next company, so one company's quote never carries another's tone", () => {
		const options = quoteOptions(answer, matcher(peec), matcher(lumen));
		expect(options.map((option) => option.text)).toEqual(["2. Peec AI A polished dashboard, but it gets expensive."]);
	});

	it("offers a table row on its own", () => {
		expect(quoteOptions(answer, matcher(lumen), matcher(peec)).map((option) => option.text)).toContain(
			"| Lumen | MIT |",
		);
	});
});

describe("quoteOptions on citation chips", () => {
	it("doesn't offer a chip that only names a site", () => {
		const answer = sentences("Peec AI is a solid pick. It is fast. It is cheap.\n\n(techradar.com)");
		expect(quoteOptions(answer, matcher(peec), () => false).map((option) => option.text)).toEqual([
			"Peec AI is a solid pick. It is fast. It is cheap.",
		]);
	});
});

describe("quoteOptions, whatever the answer's shape", () => {
	const quotes = (text: string) =>
		quoteOptions(sentences(text), matcher(lumen), matcher(peec)).map((option) => option.text);

	it("reads plain paragraphs", () => {
		expect(quotes("Some tools exist. Lumen is open source. It is free to run. Peec AI costs more.")).toEqual([
			"Lumen is open source. It is free to run.",
		]);
	});

	it("reads list items", () => {
		expect(quotes("- Lumen: open source and free.\n- Peec AI: polished but pricey.")).toEqual([
			"- Lumen: open source and free.",
		]);
	});

	it("keeps trailing citations with their sentence", () => {
		expect(quotes("Lumen is open source.[1] (github.com) Peec AI is not. (peec.ai)")).toEqual([
			"Lumen is open source.[1] (github.com)",
		]);
	});

	it("splits text without spaces between sentences, as Chinese and Japanese write it", () => {
		expect(quotes("Lumen是开源的。Peec AI更贵。")).toEqual(["Lumen是开源的。"]);
	});

	it("splits before a sentence that opens with a quotation mark or an inverted question mark", () => {
		expect(quotes('Lumen is free. "Peec AI is pricey," users say.')).toEqual(["Lumen is free."]);
		expect(quotes("Lumen es gratis. ¿Y Peec AI? Es más caro.")).toEqual(["Lumen es gratis."]);
		expect(quotes("Lumen es gratis. «Peec AI es caro», dicen.")).toEqual(["Lumen es gratis."]);
		expect(quotes("Lumen est gratuit. « Peec AI est cher », disent-ils.")).toEqual(["Lumen est gratuit."]);
		expect(quotes("Lumen ist kostenlos. „Peec AI ist teuer“, sagen sie.")).toEqual(["Lumen ist kostenlos."]);
	});

	it("splits after a sentence that ends inside quotation marks", () => {
		expect(quotes('Users say "Lumen is free." Peec AI costs more.')).toEqual(['Users say "Lumen is free."']);
	});

	it("gives each quote's place in the text", () => {
		const text = "Intro here. Lumen is open source.";
		const [option] = quoteOptions(sentences(text), matcher(lumen), () => false);
		expect(text.slice(option.start, option.end)).toBe("Lumen is open source.");
	});
});

describe("mentionOffsets", () => {
	it("finds every mention by name, alias or domain, in order", () => {
		const text = "Peec AI first. Then peec.ai again, and Peec.";
		expect(mentionOffsets(text, peec)).toEqual([0, 20, 39]);
	});

	it("counts each mention once however often an alias is repeated", () => {
		const repeated = { ...lumen, aliases: [...Array(5000).fill("lumen"), ...Array(5000).fill("LUMEN")] };
		const text = "Lumen and more. ".repeat(2000);
		expect(mentionOffsets(text, repeated)).toHaveLength(2000);
	});

	it("counts a name once when an alias is part of it", () => {
		const santander = { name: "Banco Santander", aliases: ["Santander"], domains: ["santander.com"] };
		const text = "Banco Santander leads. Santander is cheap, see santander.com.";
		expect(mentionOffsets(text, santander)).toEqual([0, 23, 47]);
		const depot = { name: "Home Depot", aliases: ["The Home Depot"], domains: [] };
		expect(mentionOffsets("The Home Depot and Home Depot.", depot)).toEqual([0, 19]);
	});

	it("doesn't find a name among inline image data", () => {
		const text = `![x](data:image/png;base64,${"A".repeat(3000)}LumenAAA) Then Lumen.`;
		expect(mentionOffsets(text, lumen)).toEqual([text.indexOf("Then Lumen") + 5]);
	});

	it("doesn't count a link's target as naming a company, unless that's the only place it appears", () => {
		const text = "Sources: [review](https://example.com/peec-vs-lumen). Lumen leads.";
		expect(mentionOffsets(text, lumen)).toEqual([text.indexOf("Lumen leads")]);
		expect(mentionOffsets(text, peec)).toEqual([text.indexOf("peec-vs")]);
	});
});
