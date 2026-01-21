import bidiFactory from 'bidi-js';

const bidi = bidiFactory();

/**
 * Reorders a logical string to a visual string for display in an LTR context (like a terminal),
 * handling RTL characters correctly.
 *
 * @param text - The logical text.
 * @returns The visual text.
 */
export function fixRtlText(text: string): string {
	if (!text) return text;

	const {levels} = bidi.getEmbeddingLevels(text);

	// If no RTL characters (all levels are even and essentially 0), return original text.
	// Optimization: check if any level is odd.
	const hasRtl = [...levels].some((level: number) => level % 2 === 1);
	if (!hasRtl) {
		return text;
	}

	// Create runs of same level
	const runs: Array<{start: number; end: number; level: number}> = [];
	if (levels.length > 0) {
		let currentStart = 0;
		let currentLevel = levels[0];

		for (let i = 1; i < levels.length; i++) {
			if (levels[i] !== currentLevel) {
				runs.push({start: currentStart, end: i, level: currentLevel!});
				currentStart = i;
				currentLevel = levels[i];
			}
		}

		runs.push({start: currentStart, end: levels.length, level: currentLevel!});
	}

	const maxLevel = Math.max(...levels);
	const baseLevel = 0; // Assuming base paragraph level is LTR (0) for the terminal.

	const reorderedRuns = [...runs];

	for (let level = maxLevel; level > baseLevel; level--) {
		for (let i = 0; i < reorderedRuns.length; i++) {
			if (reorderedRuns[i]!.level >= level) {
				// Find end of sequence
				let end = i;
				while (
					end < reorderedRuns.length &&
					reorderedRuns[end]!.level >= level
				) {
					end++;
				}

				// Reverse the sequence of runs from i to end-1
				const sequence = reorderedRuns.slice(i, end);
				sequence.reverse();
				reorderedRuns.splice(i, end - i, ...sequence);

				i = end - 1; // Advance i
			}
		}
	}

	let result = '';
	for (const run of reorderedRuns) {
		const substring = text.slice(run.start, run.end);
		result +=
			run.level % 2 === 1 ? [...substring].reverse().join('') : substring;
	}

	return result;
}
