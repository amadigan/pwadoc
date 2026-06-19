import { HTMLDocument } from "./html.ts";

export function Home() : HTMLDocument {
	return {
		tag: 'html',
		attributes: { lang: 'en' },
		children: [
			{
				tag: 'head',
				children: [
					{ tag: 'meta', attributes: { charset: 'utf-8' } },
					{ tag: 'meta', attributes: { name: 'viewport', content: 'width=device-width, initial-scale=1.0' } },
					{ tag: 'title', rawContent: 'Home Page' },
					{ tag: 'link', attributes: { rel: 'stylesheet', href: '/static/style.css' } }
				]
			},
			{
				tag: 'body',
				children: [
					{ tag: 'h1', children: ['Welcome to the Home Page'] },
					{ tag: 'p', children: ['This is a simple home page.'] }
				]
			}
		]
	};
}
