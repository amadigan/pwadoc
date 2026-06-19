import { OpenTarFsFile } from "./tar/denotar.ts";

const file = await Deno.open(Deno.args[0], { read: true });
const stream = await OpenTarFsFile(file);
for await (const chunk of stream) {
	const header = chunk.header;

	if (header.name === "") {
		continue;
	}

	console.log(header);
}

console.log("End of tar file");
