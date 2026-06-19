import { Node, TexiFile } from "./api.ts";
import { Token, TokenBase, Tokenizer } from "./tokenizer.ts";

// the line commands that can end a node
const END_NODE_COMMANDS = new Set(['node', 'unnumbered', 'appendix', 'chapter', 'section', 'subsection', 'subsubsection']);

export function parseNode(tokenizer: Tokenizer): Node {
	// initial state: the @node line token has just been read, parameters are here to end_line token
	const parts = split(readLine(tokenizer), /,/);

	const tokens: Token[] = [];
	for (let token = tokenizer.peek(); token != null; token = tokenizer.peek()) {
		// TODO other commands can end the node
		if (token.type === "line" && token.command === "node") {
			break;
		}

		tokens.push(token);
		tokenizer.next();
	}
	
	const node: Node = {
		name: parts[0],
		texi: tokens
	}
	
	if (parts[1].length) {
		node.next = parts[1];
	}

	if (parts[2].length) {
		node.previous = parts[2];
	}

	if (parts[3].length) {
		node.up = parts[3];
	}

}

function readLine(tokenizer: Tokenizer): Token[] {
	const tokens: Token[] = [];

	while (true) {
		const token = tokenizer.next();

		if (token == null) {
			// this should not be reachable, end_line should be synthesized by the tokenizer
			throw new Error("Unexpected end of input");
		} else if (token.type === "end_line") {
			break; // swallow the end_line token
		}

		tokens.push(token);
	}

	return tokens;
}

function split(tokens: Token[], delim: RegExp): Token[][] {
	const result: Token[][] = [];
	let current: Token[] = [];

	for (const token of tokens) {
		if (token.type === "text" && delim.test(token.value)) {
			// if the token is exactly the delimiter, just start the next group
			if (token.value === delim.source) {
				result.push(current);
				current = [];
				continue;
			}

			const parts = token.value.split(delim);
			for (const part of parts) {
				if (part !== "") {
					current.push({
						type: "text",
						value: part,
						start: token.start,
						// this logic is only correct if the input represents a single line
						end: {...token.start, col: token.start.col + part.length},
					});
					result.push(current);
					current = [];
				}
			}
		} else {
			current.push(token);
		}
	}

	result.push(current);
	return result;
}
