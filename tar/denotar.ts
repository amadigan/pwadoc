import { TarEntry, TarTransform } from "./tar.ts";

export async function OpenTarFsFile(file: Deno.FsFile): Promise<ReadableStream<TarEntry>> {
	// detect gzip
	const buf = new Uint8Array(2);
	await file.read(buf);
	file.seek(0, Deno.SeekMode.Start);

	if (buf[0] === 0x1f && buf[1] === 0x8b) {
		return file.readable.pipeThrough(new DecompressionStream("gzip")).pipeThrough(TarTransform());
	} else {
		return file.readable.pipeThrough(TarTransform());
	}
}
