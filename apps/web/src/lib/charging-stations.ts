import data from '@/data/charging-stations.json';

export type ChargingStation = (typeof data.stations)[number];
export type ChargingCity = (typeof data.cities)[number];

export const chargingStationsData = data;

export function getAllChargingStations(): ChargingStation[] {
  return data.stations;
}

export function getChargingStation(slug: string): ChargingStation | undefined {
  return data.stations.find((s) => s.slug === slug);
}

export function getChargingCities(): ChargingCity[] {
  return data.cities;
}
