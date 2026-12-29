import { DataDto, sunsynkPowerFlowCardConfig } from '../types';
import { renderCascadeGridElements } from '../components/cascade/grid-elements';
import { compactCard } from './compact-card';

const VIEW_BOX_X = -195;
const VIEW_BOX_WIDTH = 683;
const LOAD_BOTTOM = 385;
const BATTERY_OFFSET = 45;
const SOLAR_OFFSET = -70;
const SECOND_LOAD_TOP = 50;

/**
 * The lite layout, extended to the left to make room for both meters and the
 * load between them. A second load takes the space above the line, without it
 * the solar section moves there.
 */
export const cascadeCard = (
	config: sunsynkPowerFlowCardConfig,
	inverterImg: string,
	data: DataDto,
) => {
	const hasSecondLoad = (data.cascade?.loads.length ?? 0) > 1;
	const top = Number(data.viewBoxYLite);
	const bottom = Math.max(top + Number(data.viewBoxHeightLite), LOAD_BOTTOM);
	const viewBoxY = hasSecondLoad ? Math.min(top, SECOND_LOAD_TOP) : top;

	return compactCard(
		config,
		inverterImg,
		{
			...data,
			batteryOffset: BATTERY_OFFSET,
			solarOffset: hasSecondLoad ? 0 : SOLAR_OFFSET,
			viewBoxXLite: String(VIEW_BOX_X),
			viewBoxWidthLite: String(VIEW_BOX_WIDTH),
			viewBoxYLite: String(viewBoxY),
			viewBoxHeightLite: String(bottom - viewBoxY),
		},
		renderCascadeGridElements,
	);
};
