export interface Element {
	tag: string;
	attributes?: Record<string, string | boolean>;
	children?: Array<Element | string>;
	rawContent?: string;
}

export interface HTMLDocument extends Element {
	tag: 'html';
	attributes?: {
		lang?: string;
	};
	children: Array<Element | string>;
}

function escapeHTML(text: string) : string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;')
		.replace(/`/g, '&grave;');
}

const voidElements = new Set([
	'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
	'keygen', 'link', 'meta', 'param', 'source', 'track', 'wbr'
]);

export function toHTMLFragment(elements : Array<Element | string>) : string {
	return elements.map((element) => {
		if (typeof element === 'string') {
			return escapeHTML(element);
		}
		const { tag, attributes, children, rawContent } = element;
		let attrs = '';

		if (attributes) {
			attrs = Object.entries(attributes)
			.map(([key, value]) => {
				switch (value) {
					case true:
						return key;
					case false:
						return '';
					default:
						return `${key}="${value}"`;
				}
			})
			.join(' ');

			if (attrs) {
				attrs = ' ' + attrs;
			}
		}

		if (voidElements.has(tag)) {
			return `<${tag}${attrs}>`;
		}
		let childrenHTML = '';
		if (rawContent) {
			childrenHTML = rawContent;
		} else if (children) {
			childrenHTML = toHTMLFragment(children);
		}
		return `<${tag}${attrs}>${childrenHTML}</${tag}>`;
	}).join('');
}

export function toHTML(root : HTMLDocument) : string {
	const content = toHTMLFragment([root]);
	return "<!DOCTYPE html>\n" + content;
}
