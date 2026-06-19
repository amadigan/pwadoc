import { Element } from "../web/html.ts";
import { serializeTokens, Token } from "./tokenizer.ts";

export function renderHTML(tokens: Token[]): Array<Element | string> {
	// placeholder, just wraps in a <pre> tag for now
	const texiSource = serializeTokens(tokens);
	const tags = [];

	tags.push({
		tag: 'pre',
		rawContent: texiSource,
	})

	return tags;
}
