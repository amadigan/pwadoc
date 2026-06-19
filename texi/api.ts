import { Token } from "./tokenizer.ts";

export type Node = {
	name: Token[];
	next?: Token[];
	previous?: Token[];
	up?: Token[];
	top?: boolean;
	texi: Token[];
	children?: TreeNode[];
	part?: string; // part name in last @part command before the first child
}

export type TexiFile = {
	outputFile?: string;
	copying?: Token[];
	titlePage?: Token[];
	shortTitle?: string;
	root?: boolean; // true if the file starts with \input texinfo
	texi: Token[]; // texi content before the first node
	nodes: Node[];
	part?: string; // part name in last @part command before the first node
}


export type TreeNode = {
	type: 'chapter' | 'section' | 'subsection' | 'subsubsection';
	subtype?: 'unnumbered' | 'appendix';
	name: string;
	children?: TreeNode[];
	texi: Token[];
	part?: string; // part name in last @part command
}

export type Subsubsection = TreeNode & {
	type: 'subsubsection';
	children: undefined;
}

export type Subsection = TreeNode & {
	type: 'subsection';
	children?: Subsubsection[];
}

export type Section = TreeNode & {
	type: 'section';
	children?: Subsection[];
}

export type Chapter = TreeNode & {
	type: 'chapter';
	children?: Section[];
}
