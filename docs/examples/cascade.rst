##################
Cascade (2 meters)
##################

Two meters in series with a heat pump between them. The names of the solar and inverter sensors depend on your inverter.

.. code-block:: yaml
  :linenos:

  type: custom:sunsynk-power-flow-card
  cardstyle: cascade
  show_solar: true
  show_battery: false
  solar:
    show_daily: true
    mppts: 1
  grid:
    show_daily_buy: true
    show_daily_sell: true
  cascade:
    load_name: Heat Pump
    load_icon: mdi:heat-pump
    show_daily: true
  entities:
    grid_ct_power_172: sensor.z1_active_power
    grid_power_169: sensor.z2_active_power
    day_grid_import_76: sensor.z1_energy_in_today
    day_grid_export_77: sensor.z1_energy_out_today
    day_meter2_import: sensor.z2_energy_in_today
    day_meter2_export: sensor.z2_energy_out_today
    pv1_power_186: sensor.pv_power
    day_pv_energy_108: sensor.pv_energy_today
