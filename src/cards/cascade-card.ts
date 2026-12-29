import { DataDto, sunsynkPowerFlowCardConfig } from '../types';
import { renderCascadeGridElements } from '../components/cascade/grid-elements';
import { compactCard } from './compact-card';

const VIEW_BOX_X = -195;
const VIEW_BOX_WIDTH = 683;
const LOAD_BOTTOM = 385;
const BATTERY_OFFSET = 45;

/**
 * The lite layout, extended to the left to make room for both meters and the
 * load between them.
 */
export const cascadeCard = (
	config: sunsynkPowerFlowCardConfig,
	inverterImg: string,
	data: DataDto,
) =>
	compactCard(
		config,
		inverterImg,
		{
			...data,
			batteryOffset: BATTERY_OFFSET,
			viewBoxXLite: String(VIEW_BOX_X),
			viewBoxWidthLite: String(VIEW_BOX_WIDTH),
			viewBoxHeightLite: String(
				Math.max(
					Number(data.viewBoxHeightLite),
					LOAD_BOTTOM - Number(data.viewBoxYLite),
				),
			),
		},
		renderCascadeGridElements,
	);
