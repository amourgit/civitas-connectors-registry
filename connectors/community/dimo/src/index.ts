import { createConnector, ConnectorAuth, Property } from '@civitas/connector-sdk';
import {
	attestationApiActions,
	deviceDefinitionApiActions,
	identityApiActions,
	telemetryApiActions,
	tokenExchangeApiActions,
    vehicleEventsApiActions,
} from './lib/actions';
import {
	batteryChargingTrigger,
	batteryPowerTrigger,
	chargeLevelTrigger,
	fuelAbsoluteTrigger,
	fuelRelativeTrigger,
	ignitionTrigger,
	odometerTrigger,
	speedTrigger,
	tirePressureTrigger,
} from './lib/triggers';
import { dimoAuth } from './lib/auth';

export const dimo = createConnector({
  requires: ['kv', 'public-url'],
	displayName: 'DIMO',
	description:
		'DIMO is an open protocol using blockchain to establish universal digital vehicle identity, permissions, data transmission, vehicle control, and payments. Developers use DIMO to build apps based on connected vehicles around the world while the vehicle owners benefit from monetizing their vehicle data.',
	auth: dimoAuth,
	logoUrl: 'asset:logos/dimo.png',
	authors: [],
	actions: [
		...attestationApiActions,
		...deviceDefinitionApiActions,
		...tokenExchangeApiActions,
		...identityApiActions,
		...telemetryApiActions,
		...vehicleEventsApiActions,
	],
	triggers: [
		batteryChargingTrigger,
		batteryPowerTrigger,
		chargeLevelTrigger,
		fuelAbsoluteTrigger,
		fuelRelativeTrigger,
		ignitionTrigger,
		odometerTrigger,
		speedTrigger,
		tirePressureTrigger,
	],
});
