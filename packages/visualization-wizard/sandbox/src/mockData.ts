// Made-up systems and datastreams so the wizard can be tried without an OSH server.
// Only the fields the wizard reads are filled in. Real data is loaded into these stores
// by OSHConnect when a node is connected.
import type { OSHDatastream, OSHSystem } from "@/services/osh-connection.service";
import { useDataStreamStore } from "@/stores/datastream.store";
import { useSystemStore } from "@/stores/system.store";

const systems = [
  { id: "sys-drone-01", name: "Drone 01" },
  { id: "sys-weather-station", name: "Weather Station" },
  { id: "sys-ptz-camera", name: "PTZ Camera" },
];

const datastreams = [
  { id: "ds-drone-location", name: "Drone 01 - Location", parentId: "sys-drone-01" },
  { id: "ds-drone-attitude", name: "Drone 01 - Attitude", parentId: "sys-drone-01" },
  { id: "ds-drone-video", name: "Drone 01 - Video", parentId: "sys-drone-01" },
  { id: "ds-weather-temp", name: "Weather Station - Temperature", parentId: "sys-weather-station" },
  { id: "ds-weather-wind", name: "Weather Station - Wind", parentId: "sys-weather-station" },
  { id: "ds-ptz-video", name: "PTZ Camera - Video", parentId: "sys-ptz-camera" },
  { id: "ds-ptz-orientation", name: "PTZ Camera - Orientation", parentId: "sys-ptz-camera" },
];

export function seedMockData() {
  const systemStore = useSystemStore();
  const datastreamStore = useDataStreamStore();

  for (const system of systems) {
    systemStore.addSystem({ ...system, uuid: system.id } as unknown as OSHSystem);
  }
  for (const datastream of datastreams) {
    datastreamStore.addDataStream({ ...datastream, uuid: datastream.id } as unknown as OSHDatastream);
  }
}
