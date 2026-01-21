declare module 'bidi-js' {
	export type BidiInstance = {
		getEmbeddingLevels: (text: string) => {levels: Uint8Array | number[]};
	};
	export default function bidiFactory(): BidiInstance;
}
