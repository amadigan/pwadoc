import { serializeTokens, Tokenizer } from "./texi/tokenizer.ts";

const text = Deno.readTextFileSync(Deno.args[0]);
const tokenizer = new Tokenizer(text);

const tokens = [];

for (let token = tokenizer.next(); token; token = tokenizer.next()) {
	tokens.push(token);
}

console.log({source: text, tokens});

const resource = serializeTokens(tokens);

console.log(resource);

console.log(resource === text);
