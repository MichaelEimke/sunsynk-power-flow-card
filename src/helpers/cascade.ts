/**
 * Two meters in series: grid - Z1 - controllable load - Z2 - house.
 * Power is positive when importing and negative when exporting.
 */

const SAMPLE_COUNT = 5;
const SAMPLE_WINDOW_MS = 10000;

interface MeterSample {
	meter1: number;
	meter2: number;
	time: number;
}

/**
 * The meters report at different moments, so a load switching between two
 * readings shows up as a spike in Z1 - Z2. The median of the latest
 * differences hides those spikes.
 */
export class CascadeLoadFilter {
	private samples: MeterSample[] = [];

	update(meter1: number, meter2: number, now: number): number {
		const last = this.samples[this.samples.length - 1];
		if (!last || last.meter1 !== meter1 || last.meter2 !== meter2) {
			this.samples.push({ meter1, meter2, time: now });
		}
		// The newest sample is the current reading and never expires
		this.samples = this.samples
			.slice(-SAMPLE_COUNT)
			.filter(
				(sample, index, all) =>
					index === all.length - 1 || now - sample.time < SAMPLE_WINDOW_MS,
			);

		const sorted = this.samples
			.map((sample) => sample.meter1 - sample.meter2)
			.sort((a, b) => a - b);
		const middle = Math.floor(sorted.length / 2);
		const median =
			sorted.length % 2 === 1
				? sorted[middle]
				: (sorted[middle - 1] + sorted[middle]) / 2;
		return Math.max(Math.round(median), 0);
	}

	/** Milliseconds until older samples expire, or 0 when none are left. */
	settleTime(now: number): number {
		return this.samples.length > 1
			? Math.max(this.samples[0].time + SAMPLE_WINDOW_MS - now, 1)
			: 0;
	}

	reset(): void {
		this.samples = [];
	}
}

/** Splits the load power into the part bought from the grid and the part supplied by the house. */
export const splitCascadeLoad = (meter1: number, load: number) => {
	const grid = Math.min(Math.max(meter1, 0), load);
	return { grid, solar: load - grid };
};

/** Difference of two energy counters, null when one of them is missing. */
export const energyDifference = (
	total: number | null,
	part: number | null,
): number | null =>
	total === null || part === null ? null : Math.max(total - part, 0);

/**
 * Splits one load by the ratio of all loads. The meters only see the sum, so
 * the source of a single load is an estimate as soon as there are two.
 */
export const shareCascadeLoad = (
	load: number | null,
	totalGrid: number | null,
	total: number | null,
): { grid: number | null; solar: number | null } => {
	if (load === null || totalGrid === null || total === null) {
		return { grid: null, solar: null };
	}
	const grid = total > 0 ? Math.round((load * totalGrid) / total) : 0;
	return { grid, solar: load - grid };
};
