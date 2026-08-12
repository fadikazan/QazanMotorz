import { ChargingStationsClient } from '@/components/charging-stations-client';
import { chargingStationsData } from '@/lib/charging-stations';

export default function ChargingStationsPage() {
  return (
    <ChargingStationsClient
      stations={chargingStationsData.stations}
      cities={chargingStationsData.cities}
      chargeKinds={chargingStationsData.chargeKinds}
      plugTypes={chargingStationsData.plugTypes}
    />
  );
}
