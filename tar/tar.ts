export class TarHeader {
	name: string;
	mode: number;
	uid: number;
	gid: number;
	size: number;
	mtime: number;
	checksum: number;
	typeflag: string;
	linkname: string;
	magic: string;
	version: string;
	uname: string;
	gname: string;
	devmajor: number;
	devminor: number;

	constructor(Uint8Array: Uint8Array) {
		const decoder = new TextDecoder();
		this.name = decoder.decode(Uint8Array.slice(345, 500)).replace(/\0/g, '') + decoder.decode(Uint8Array.slice(0, 100)).replace(/\0/g, '');
		this.mode = parseInt(decoder.decode(Uint8Array.slice(100, 108)).replace(/\0/g, ''), 8);
		this.uid = parseInt(decoder.decode(Uint8Array.slice(108, 116)).replace(/\0/g, ''), 8);
		this.gid = parseInt(decoder.decode(Uint8Array.slice(116, 124)).replace(/\0/g, ''), 8);
		this.size = parseInt(decoder.decode(Uint8Array.slice(124, 136)).replace(/\0/g, ''), 8) || 0;
		this.mtime = parseInt(decoder.decode(Uint8Array.slice(136, 148)).replace(/\0/g, ''), 8);
		this.checksum = parseInt(decoder.decode(Uint8Array.slice(148, 156)).replace(/\0/g, ''), 8);
		this.typeflag = decoder.decode(Uint8Array.slice(156, 157)).replace(/\0/g, '');
		this.linkname = decoder.decode(Uint8Array.slice(157, 257)).replace(/\0/g, '');
		this.magic = decoder.decode(Uint8Array.slice(257, 263)).replace(/\0/g, '');
		this.version = decoder.decode(Uint8Array.slice(263, 265)).replace(/\0/g, '');
		this.uname = decoder.decode(Uint8Array.slice(265, 297)).replace(/\0/g, '');
		this.gname = decoder.decode(Uint8Array.slice(297, 329)).replace(/\0/g, '');
		this.devmajor = parseInt(decoder.decode(Uint8Array.slice(329, 337)).replace(/\0/g, ''), 8);
		this.devminor = parseInt(decoder.decode(Uint8Array.slice(337, 345)).replace(/\0/g, ''), 8);
	}
}

export interface TarEntry {
	header: TarHeader;
	data?: Uint8Array;
}

function concat(a: Uint8Array | null, b: Uint8Array): Uint8Array<ArrayBuffer> {
	const aLen = a?.length ?? 0;
	const c = new Uint8Array(aLen + b.length);

	if (a !== null) {
		c.set(a);
		c.set(b, a.length);
	} else {
		c.set(b);
	}

	return c;
}

export function TarTransform(): TransformStream<Uint8Array, TarEntry> {
	let buf: Uint8Array | null = null;
	let hdr: TarHeader | null = null;
	let skip = 0;
	return new TransformStream({
		transform: (chunk: Uint8Array<ArrayBuffer>, _controller: TransformStreamDefaultController<TarEntry>)=>{
			buf = concat(buf, chunk);
			
			while (true) {
				if (skip > 0) {
					if (skip > buf.length) {
						return;
					}

					buf = buf.slice(skip);
					skip = 0;
				}
				if (hdr !== null) {
					if (buf.length < hdr.size) {
						return;
					}

					const data = buf.slice(0, hdr.size);
					buf = buf.slice(hdr.size);
					_controller.enqueue({ header: hdr, data });
					if (hdr.size % 512 !== 0) {
						skip = 512 - (hdr.size % 512);

						if (buf.length < skip) {
							return;
						}

						buf = buf.slice(skip);
						skip = 0;
					}
					hdr = null;
				}

				if (buf.length < 512) {
					return;
				}

				hdr = new TarHeader(buf.slice(0, 512));
				buf = buf.slice(512);

				if (hdr.size === 0) {
					_controller.enqueue({ header: hdr });
					hdr = null;
				}
			}
		}
	})
}

export async function OpenTarBlob(blob: Blob): Promise<ReadableStream<TarEntry>> {
	const magic = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
	if (magic[0] === 0x1f && magic[1] === 0x8b) {
		return blob.stream().pipeThrough(new DecompressionStream("gzip")).pipeThrough(TarTransform());
	} else {
		return blob.stream().pipeThrough(TarTransform());
	}
}
