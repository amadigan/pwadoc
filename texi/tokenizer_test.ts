import { assertEquals } from "@std/assert/equals";
import { Tokenizer, Token, serializeTokens } from "./tokenizer.ts";

function parse(input: string): Token[] {
	const tokenizer = new Tokenizer(input);
	const tokens = [];
	let token;

	while ((token = tokenizer.next())) {
		tokens.push(token);
	}
	return tokens;
}

const inputs : {name: string, source: string, tokens: Token[]}[] = [
	{
		name: "symbol",
		source: "\\input texinfo.tex\n" +
			"@titlepage\n" +
			"@title Texinfo @@ 40\n" +
			"Welcome to @code{Texinfo}!\n" +
			"\n" +
			"@end titlepage\n" +
			"@bye\n",
		tokens: [
			{
				type: "input",
				start: { line: 1, col: 1 },
				end: { line: 1, col: 19 },
				value: "\\input texinfo.tex"
			},
			{
				type: "line",
				start: { line: 1, col: 19 },
				end: { line: 2, col: 11 },
				command: "titlepage"
			},
			{
				type: "end_line",
				start: { line: 2, col: 11 },
				end: { line: 2, col: 18 }
			},
			{
				type: "line",
				start: { line: 2, col: 18 },
				end: { line: 3, col: 7 },
				command: "title"
			},
			{
				type: "text",
				start: { line: 3, col: 7 },
				end: { line: 3, col: 16 },
				value: " Texinfo "
			},
			{
				type: "symbol",
				start: { line: 3, col: 16 },
				end: { line: 3, col: 18 },
				value: "@"
			},
			{
				type: "text",
				start: { line: 3, col: 18 },
				end: { line: 3, col: 21 },
				value: " 40"
			},
			{
				type: "end_line",
				start: { line: 3, col: 21 },
				end: { line: 4, col: 1 }
			},
			{
				type: "text",
				start: { line: 4, col: 1 },
				end: { line: 4, col: 12 },
				value: "Welcome to "
			},
			{
				type: "start_brace",
				start: { line: 4, col: 12 },
				end: { line: 4, col: 18 },
				command: "code"
			},
			{
				type: "text",
				start: { line: 4, col: 18 },
				end: { line: 4, col: 25 },
				value: "Texinfo"
			},
			{
				type: "end_brace",
				start: { line: 4, col: 25 },
				end: { line: 4, col: 26 }
			},
			{
				type: "text",
				start: { line: 4, col: 26 },
				end: { line: 5, col: 1 },
				value: "!\n"
			},
			{
				type: "line",
				start: { line: 5, col: 1 },
				end: { line: 6, col: 5 },
				command: "end"
			},
			{
				type: "text",
				start: { line: 6, col: 5 },
				end: { line: 6, col: 15 },
				value: " titlepage"
			},
			{
				type: "end_line",
				start: { line: 6, col: 15 },
				end: { line: 6, col: 20 }
			},
			{
				type: "line",
				start: { line: 6, col: 20 },
				end: { line: 7, col: 5 },
				command: "bye"
			},
			{
				type: "end_line",
				start: { line: 7, col: 5 },
				end: { line: 8, col: 1 }
			}
		]
	}
]

for (const { name, source, tokens } of inputs) {
	Deno.test(name, () => {
		const result = parse(source);
		assertEquals(result, tokens);
		const resource = serializeTokens(tokens);
		assertEquals(source, resource);
	});
}
