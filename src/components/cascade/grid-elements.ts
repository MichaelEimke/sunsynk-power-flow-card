import { html, svg } from 'lit';
import { localize } from '../../localize/localize';
import { Utils } from '../../helpers/utils';
import { CascadeLoad, DataDto, sunsynkPowerFlowCardConfig } from '../../types';
import { UnitOfEnergy, UnitOfPower } from '../../const';
import { createTextWithPopup, renderText } from '../../helpers/text-utils';
import { renderPath } from '../../helpers/render-path';
import { renderCircle } from '../../helpers/render-circle';
import { renderIcon } from '../../helpers/render-icon';
import { renderGridIcons } from '../compact/grid/grid-elements';

const NO_VALUE = '–';
const GRID_X = -190;
const METER1_X = -93;
const METER2_X = 103;
const NODE_X = 40;
const LOAD_TEXT_X = -3;
// The first load hangs below the line, the second one mirrors it above
const LOAD_LAYOUTS = [
	{
		id: 'cascade',
		lineEnd: 265,
		box: 265,
		bar: 298,
		icon: 303,
		name: 374,
		daily: 318,
	},
	{
		id: 'cascade2',
		lineEnd: 171,
		box: 141,
		bar: 135,
		icon: 68,
		name: 62,
		daily: 80,
	},
];

const renderValue = (
	id: string,
	x: number,
	y: number,
	className: string,
	fill: string,
	text: string,
	entity?: string,
) =>
	entity && entity !== 'none'
		? createTextWithPopup(id, x, y, true, className, fill, text, (e) =>
				Utils.handlePopup(e, entity),
			)
		: renderText(id, x, y, true, className, fill, text);

const renderMeterBox = (x: number, colour: string) => svg`
	<rect x="${x}" y="203.5" width="70" height="30" rx="4.5" ry="4.5"
		fill="none" stroke="${colour}" pointer-events="all"/>
`;

export const renderCascadeGridElements = (
	data: DataDto,
	config: sunsynkPowerFlowCardConfig,
) => {
	const { cascade, gridColour, decimalPlaces, decimalPlacesEnergy } = data;
	if (!cascade) return html``;

	const { entities, grid } = config;
	const valueClass = `${data.largeFont !== true ? 'st14' : 'st4'} st8`;

	const formatPower = (power: number | null, absolute = false): string => {
		if (power === null) return NO_VALUE;
		const value = absolute ? Math.abs(power) : power;
		return grid.auto_scale
			? Utils.convertValue(value, decimalPlaces)
			: `${value} ${UnitOfPower.WATT}`;
	};
	const formatEnergy = (wattHours: number | null): string =>
		wattHours === null
			? NO_VALUE
			: String(
					Utils.convertValueNew(
						wattHours / 1000,
						UnitOfEnergy.KILO_WATT_HOUR,
						decimalPlacesEnergy,
					),
				);
	const dotRadius = (lineWidth: number) =>
		Math.min(2 + lineWidth + Math.max(data.minLineWidth - 2, 0), 8);

	const renderFlow = (
		id: string,
		path: string,
		power: number | null,
		colour: string,
		lineWidth: number,
		duration: number,
	) => svg`
		${renderPath(id, path, true, colour, lineWidth)}
		${renderCircle(
			`${id}-dot`,
			dotRadius(lineWidth),
			power ? colour : 'transparent',
			duration,
			(power ?? 0) < 0 ? '1;0' : '0;1',
			`#${id}`,
			grid.invert_flow === true,
		)}
	`;

	const gridIcons = svg`
		<g transform="translate(${GRID_X}, 0)">${renderGridIcons(data, config)}</g>
		${renderIcon(
			undefined,
			data.customGridIcon,
			'grid-icon',
			GRID_X,
			187.5,
			70,
			70,
			Boolean(grid.import_icon || grid.disconnected_icon || grid.export_icon),
		)}
	`;

	const energyCostKey =
		data.totalGridPower >= 0 ? 'energy_cost_buy' : 'energy_cost_sell';
	const stateEnergyCost =
		data.totalGridPower >= 0
			? data.stateEnergyCostBuy
			: data.stateEnergyCostSell;

	const hasSecondLoad = cascade.loads.length > 1;

	const renderLoad = (load: CascadeLoad, index: number) => {
		const layout = LOAD_LAYOUTS[index];
		const { id } = layout;
		const power = load.power ?? 0;
		const gridShareWidth = power > 0 ? (70 * (load.gridPower ?? 0)) / power : 0;
		const name =
			index === 0
				? config.cascade.load_name || localize('common.heat_pump')
				: config.cascade.load2_name || localize('common.wallbox');
		const icon =
			index === 0 ? config.cascade.load_icon : config.cascade.load2_icon;
		const showDaily =
			config.cascade.show_daily && (index === 0 || entities.day_cascade_load2);

		return svg`
			<svg id="${id}-flow" style="overflow: visible">
				${renderFlow(
					`${id}-line`,
					`M ${NODE_X} 218 L ${NODE_X} ${layout.lineEnd}`,
					load.power,
					load.colour,
					load.lineWidth,
					data.durationCur[id],
				)}
			</svg>
			<rect x="${NODE_X - 35}" y="${layout.box}" width="70" height="30" rx="4.5" ry="4.5"
				fill="none" stroke="${load.colour}" pointer-events="all"/>
			${renderValue(
				`${id}_load_power`,
				NODE_X,
				layout.box + 15.7,
				valueClass,
				load.colour,
				formatPower(load.power),
				index === 0 ? undefined : entities.cascade_load2_power,
			)}
			${
				power > 0
					? svg`
					<rect x="${NODE_X - 35}" y="${layout.bar}" width="${gridShareWidth}" height="3" fill="${cascade.gridColour}"/>
					<rect x="${NODE_X - 35 + gridShareWidth}" y="${layout.bar}" width="${70 - gridShareWidth}" height="3" fill="${cascade.solarColour}"/>`
					: ''
			}
			${renderText(
				`${id}_load_solar`,
				LOAD_TEXT_X,
				layout.box + 8,
				true,
				'st3 right-align',
				cascade.solarColour,
				`${localize('common.from_solar')} ${formatPower(load.solarPower)}`,
			)}
			${renderText(
				`${id}_load_grid`,
				LOAD_TEXT_X,
				layout.box + 22,
				true,
				'st3 right-align',
				cascade.gridColour,
				`${localize('common.from_grid')} ${formatPower(load.gridPower)}`,
			)}
			${renderIcon(undefined, icon, `${id}-icon`, NODE_X - 32, layout.icon, 64, 64)}
			${renderText(
				`${id}_load_name`,
				NODE_X,
				layout.name,
				true,
				'st3 st8',
				load.colour,
				name,
			)}
			${
				showDaily
					? svg`
					${renderValue(
						`day_${id}_load_value`,
						LOAD_TEXT_X,
						layout.daily,
						'st10 right-align',
						load.colour,
						formatEnergy(load.day),
						index === 0 ? undefined : entities.day_cascade_load2,
					)}
					${renderText(
						`day_${id}_load`,
						LOAD_TEXT_X,
						layout.daily + 14,
						true,
						'st3 right-align',
						load.colour,
						localize('common.daily_use'),
					)}
					${renderValue(
						`day_${id}_load_solar`,
						LOAD_TEXT_X,
						layout.daily + 30,
						'st3 right-align',
						cascade.solarColour,
						`${localize('common.from_solar')} ${formatEnergy(load.daySolar)}`,
						hasSecondLoad ? undefined : entities.day_cascade_load_solar,
					)}
					${renderValue(
						`day_${id}_load_grid`,
						LOAD_TEXT_X,
						layout.daily + 43,
						'st3 right-align',
						cascade.gridColour,
						`${localize('common.from_grid')} ${formatEnergy(load.dayGrid)}`,
						hasSecondLoad ? undefined : entities.day_cascade_load_grid,
					)}`
					: ''
			}
		`;
	};

	return html`
		<!-- Cascade Elements -->
		<svg id="Grid" style="overflow: visible">
			<svg id="grid-flow" style="overflow: visible">
				${renderFlow(
					'grid-line',
					'M -125 218 L -93 218',
					cascade.meter1Power,
					gridColour,
					data.gridLineWidth,
					data.durationCur['grid'],
				)}
				${renderFlow(
					'grid-line1',
					`M -23 218 L ${NODE_X} 218`,
					cascade.meter1Power,
					gridColour,
					data.gridLineWidth,
					data.durationCur['grid'],
				)}
			</svg>
			<svg id="meter2-flow" style="overflow: visible">
				${renderFlow(
					'meter2-line',
					`M ${NODE_X} 218 L 103 218`,
					cascade.meter2Power,
					cascade.meter2Colour,
					cascade.meter2LineWidth,
					data.durationCur['meter2'],
				)}
				${renderFlow(
					'meter2-line1',
					'M 173 218 L 214 218',
					cascade.meter2Power,
					cascade.meter2Colour,
					cascade.meter2LineWidth,
					data.durationCur['meter2'],
				)}
			</svg>
			<circle cx="${NODE_X}" cy="218" r="3" fill="${gridColour}" />

			<!-- Grid -->
			${
				grid.navigate
					? svg`<a href="#" @click=${(e) => Utils.handleNavigation(e, grid.navigate)}>${gridIcons}</a>`
					: entities.grid_connected_status_194
						? svg`<a href="#" @click=${(e) => Utils.handlePopup(e, entities.grid_connected_status_194)}>${gridIcons}</a>`
						: gridIcons
			}
			${
				data.gridShowDailySell
					? svg`
					${renderValue(
						'daily_grid_sell_value',
						GRID_X,
						165,
						'st10 left-align',
						gridColour,
						data.stateDayGridExport.toPowerString(true, decimalPlacesEnergy),
						entities.day_grid_export_77,
					)}
					${renderText(
						'daily_grid_sell',
						GRID_X,
						179,
						true,
						'st3 left-align',
						gridColour,
						grid.label_daily_grid_sell || localize('common.daily_grid_sell'),
					)}`
					: ''
			}
			${
				data.gridShowDailyBuy
					? svg`
					${renderValue(
						'daily_grid_buy_value',
						GRID_X,
						267.9,
						'st10 left-align',
						gridColour,
						data.stateDayGridImport.toPowerString(true, decimalPlacesEnergy),
						entities.day_grid_import_76,
					)}
					${renderText(
						'daily_grid_buy',
						GRID_X,
						282.1,
						true,
						'st3 left-align',
						gridColour,
						grid.label_daily_grid_buy || localize('common.daily_grid_buy'),
					)}`
					: ''
			}
			${renderText(
				'grid_name',
				GRID_X,
				data.gridShowDailyBuy ? 294 : 267,
				true,
				'st3 st8 left-align',
				gridColour,
				grid.grid_name || localize('common.grid_name'),
			)}
			${
				entities.max_sell_power
					? renderValue(
							'max_sell_power',
							GRID_X,
							150,
							'st3 left-align',
							['off', '0'].includes(data.stateSolarSell.state)
								? 'grey'
								: gridColour,
							`${localize('common.limit')}: ${data.stateMaxSellPower.toPowerString(grid.auto_scale, decimalPlaces)}`,
							entities.max_sell_power,
						)
					: ''
			}

			<!-- Meter 1 -->
			${renderMeterBox(METER1_X, gridColour)}
			${renderValue(
				'grid_total_power',
				METER1_X + 35,
				219.2,
				valueClass,
				gridColour,
				formatPower(cascade.meter1Power, grid.show_absolute),
				(config.inverter.three_phase && entities.grid_ct_power_total) ||
					entities.grid_ct_power_172,
			)}
			${renderText(
				'meter1_name',
				METER1_X + 35,
				242,
				true,
				'st3',
				gridColour,
				config.cascade.meter1_name || 'Z1',
			)}
			${
				entities[energyCostKey]
					? renderValue(
							'energy_cost',
							METER1_X + 2,
							195,
							'st3 left-align',
							gridColour,
							`${Utils.formatNumberLocale(data.energyCost, 2)} ${stateEnergyCost.getUOM()}`,
							entities[energyCostKey],
						)
					: ''
			}

			<!-- Meter 2 -->
			${renderMeterBox(METER2_X, cascade.meter2Colour)}
			${renderValue(
				'grid_power_169',
				METER2_X + 35,
				219.2,
				valueClass,
				cascade.meter2Colour,
				formatPower(cascade.meter2Power, grid.show_absolute),
				entities.grid_power_169,
			)}
			${renderText(
				'meter2_name',
				METER2_X + 35,
				242,
				true,
				'st3',
				cascade.meter2Colour,
				config.cascade.meter2_name || 'Z2',
			)}
			${
				config.cascade.show_daily && entities.day_meter2_import
					? svg`
					${renderValue(
						'day_meter2_import_value',
						77,
						180,
						'st10 left-align',
						cascade.gridColour,
						formatEnergy(cascade.dayMeter2Import),
						entities.day_meter2_import,
					)}
					${renderText(
						'day_meter2_import',
						77,
						194,
						true,
						'st3 left-align',
						cascade.gridColour,
						localize('common.daily_house_grid'),
					)}`
					: ''
			}

			<!-- Loads between the meters -->
			${cascade.loads.map(renderLoad)}
		</svg>
	`;
};
