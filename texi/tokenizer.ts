
const texiHeader = /^\\input([^\n])*/;

// groups: s - symbol, w - word command, b - (start) brace, l - line (command), p - (line command parameter) parameter, c - closing brace

const blockRegex = /(?<s>\@[\s!"'&*-./:=?@\\^`{}~])|(?<w>\@(?:refill|tab))|(?<b>@[A-Za-z]+\{)|\n(?<l>\@[A-Za-z]+)|\n/;
const inlineRegex = /(?<s>\@[\s!"'&*-./:=?@\\^`{}~])|(?<w>\@(?:refill|tab))|(?<b>@[A-Za-z]+\{)|(?<c>\})|\n/;

export interface Position {
	line: number; // line number in the original file
	col: number; // column number in the original file
}

export type TokenBase = {
	start: Position; // start position in the original file
	end: Position; // end position in the original file
}

export type TextToken = TokenBase & {
	type: 'text';
	value: string;
}

export type StartBraceToken = TokenBase & {
	type: 'start_brace';
	command: string;
}

export type EndBraceToken = TokenBase & {
	type: 'end_brace';
}

export type LineToken = TokenBase & {
	type: 'line';
	command: string;
}

export type EndLineToken = TokenBase & {
	type: 'end_line';
	command?: string;
}

export type SymbolToken = TokenBase & {
	type: 'symbol';
	value: string;
}

export type InputToken = TokenBase & {
	type: 'input';
	value: string;
}

export type WordCommandToken = TokenBase & {
	type: 'word_command';
	command: string;
}

export type Token = TextToken | StartBraceToken | EndBraceToken | LineToken | SymbolToken | InputToken | WordCommandToken | EndLineToken;

const rawBlocks : Record<string,RegExp> = {
	"verbatim": /\n@end\s+verbatim(?=\n|$)/,
	"ignore": /\n@end\s+ignore(?=\n|$)/,
	"tex": /\n@end\s+tex(?=\n|$)/,
	"html": /\n@end\s+html(?=\n|$)/,
	"docbook": /\n@end\s+docbook(?=\n|$)/,
	"latex": /\n@end\s+latex(?=\n|$)/,
	"xml": /\n@end\s+xml(?=\n|$)/,
}

export class Tokenizer {
	private input: string;
	private offset: number;
	private pos: Position;
	private buffer: Token[];
	private braceLevel: number;
	private inLine: boolean;

	constructor(input: string) {
		this.input = input;
		this.offset = 0;
		this.pos = { line: 1, col: 1 };
		this.buffer = [];
		this.braceLevel = 0;
		this.inLine = false;
	}


	consume(to: number): void {
		console.log(`consume to ${to} from ${this.offset}`);
		let line = this.input.indexOf('\n', this.offset);
		while (line >= 0 && line < to) {
			console.log(`consume line ${line}`);
			this.pos.line++;
			this.pos.col = 1;
			line = this.input.indexOf('\n', line + 1);
		}
		this.pos.col += to - this.offset;
		this.offset = to;
	}

	load(): boolean {
		if (this.offset >= this.input.length) {
			return false;
		}

		if (this.offset === 0) {
			const match = this.input.match(texiHeader);
			if (match) {
				this.offset += match[0].length;

				const start = { ...this.pos };
				this.pos.col += match[0].length;
				this.buffer.push({type: 'input', start, end: {...this.pos}, value: match[0]});

				return true;
			}
		}

		let start = { ...this.pos };
		const source = this.input.slice(this.offset);
		const regex = this.braceLevel ? inlineRegex : blockRegex;
		const match = regex.exec(source);
		if (!match) {
			// final token
			this.pos.col += source.length;
			this.buffer.push({type: 'text', start, end: {...this.pos}, value: source});

			return false;
		}
		
		if (match[0] === '\n') {
			const endoff = this.offset +  (match.index??0) + 1;
			const value = this.input.slice(this.offset, endoff);
			this.offset = endoff;

			if (this.inLine) {
				this.inLine = false;
				if (value !== '\n') {
					this.pos.col += value.length - 1;
					this.buffer.push({type: 'text', start, end: {...this.pos}, value: value.slice(0, -1)});
				}
				start = { ...this.pos };
				this.pos.col = 1;
				this.pos.line++;
				
				this.buffer.push({type: 'end_line', start, end: {...this.pos}});
			} else {
				this.pos.col = 1;
				this.pos.line++;
				this.buffer.push({type: 'text', start, end: {...this.pos}, value});
			}

			return true;
		} else if (match.index) {
			const value = this.input.slice(this.offset, this.offset + match.index);
			this.pos.col += match.index;
			this.offset += match.index;
			this.buffer.push({type: 'text', start, end: {...this.pos}, value});
		}


		const { s, w, b, l, c } = match.groups!;

		start = { ...this.pos };
		this.pos.col += match[0].length;
		this.offset += match[0].length;
		if (s) {
			this.buffer.push({type: 'symbol', start, end: {...this.pos}, value: s.slice(1)});
		} else if (w) {
			this.buffer.push({type: 'word_command', start, end: {...this.pos}, command: w.slice(1)});
		} else if (b) {
			const command = b.slice(1, -1);

			this.braceLevel++;
			this.buffer.push({type: 'start_brace', start, end: {...this.pos}, command});
			start = { ...this.pos };

			if (command === 'verb' && this.offset < this.input.length) {
				const delimiter = this.input[this.offset++];
				let verbEnd = this.input.indexOf(delimiter + '}', this.offset);

				if (verbEnd < 0) {
					verbEnd = this.input.length;
				}

				const value = this.input.slice(this.offset, verbEnd);
				this.consume(verbEnd);
				this.buffer.push({type: 'text', start, end: {...this.pos}, value});

				if (verbEnd < this.input.length) {
					this.offset++;
					this.pos.col++;

					this.buffer.push({type: 'end_brace', start, end: {...this.pos}});
					this.braceLevel--;
					this.pos.col++;
					this.offset++;
				}
			} else if (command === 'inlineraw') {
				let rawEnd = this.input.indexOf('}', this.offset);

				if (rawEnd < 0) {
					rawEnd = this.input.length;
				}

				const value = this.input.slice(this.offset, rawEnd);
				this.consume(rawEnd);
				this.buffer.push({type: 'text', start, end: {...this.pos}, value});
				if (rawEnd < this.input.length) {
					this.buffer.push({type: 'end_brace', start, end: {...this.pos}});
					this.braceLevel--;
					this.pos.col++;
					this.offset++;
				}
			}
		} else if (l) {
			if (this.inLine) {
				this.buffer.push({type: 'end_line', start, end: {...this.pos}});
				start = { ...this.pos };
			} else {
				this.inLine = true;
			}
			this.pos.line++;
			this.pos.col = l.length + 1;
			const command = l.slice(1);
			
			this.buffer.push({type: 'line', start, end: {...this.pos}, command});

			const endRegex = rawBlocks[command];
			if (endRegex) {
				const endCmd = this.input.slice(this.offset).match(endRegex);
				console.log(`command ${command} found with regex ${endRegex}`, endCmd);
				const end = endCmd?.index ? endCmd.index + this.offset : this.input.length;

				const value = this.input.slice(this.offset, end);
				this.consume(end);
				this.buffer.push({type: 'text', start, end: {...this.pos}, value});
				if (endCmd) {
					const command = endCmd[0];
					start = { ...this.pos };
					this.pos.col += command.length;
					this.offset += command.length;
					this.buffer.push({type: 'end_line', start, end: {...this.pos}, command: command});
					this.inLine = false;
				}
			} else if (command === 'c' || command === 'comment') {
				const end = this.input.indexOf('\n', this.offset);
				const value = this.input.slice(this.offset, end);
				this.offset = end;
				this.pos.col += command.length;
				this.buffer.push({type: 'text', start, end: {...this.pos}, value});
				this.inLine = true;
			}
		} else if (c) {
			this.braceLevel--;
			this.buffer.push({type: 'end_brace', start, end: {...this.pos}});
		}

		return true;
	}

	peek(): Token | null {
		if (this.buffer.length === 0 && !this.load()) {
			return null;
		}

		return this.buffer[0];
	}

	next(): Token | null {
		if (this.buffer.length === 0 && !this.load()) {
			return null;
		}

		return this.buffer.shift()!;
	}
}

export function serializeTokens(tokens: Token[]): string {
	let rv = '';

	let prev : Token | null = null;
	for (const token of tokens) {
		switch (token.type) {
			case 'end_brace':
				rv += '}';
				break;
			case 'input':
			case 'text':
				rv += token.value;
				break;
			case 'end_line':
				if (token.command) {
					rv += token.command;
				} else {
					rv += '\n';
				}
				break;
			case 'symbol':
				rv += '@' + token.value;
				break;
			case 'line':
				if (!prev || prev.type !== 'end_line' || prev.command) {
					rv += '\n';
				}
				rv += '@' + token.command;
				break;
			case 'start_brace':
				rv += '@' + token.command + '{';
				break;
			case 'word_command':
				rv += '@' + token.command;
				break;
			default:
				throw new Error('Unknown token type');
		}

		prev = token;
	}

	return rv;
}
