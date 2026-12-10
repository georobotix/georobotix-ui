import { defineStore } from 'pinia';
import { ref } from 'vue';
import { OSHSystem } from '../services/osh-connection.service';

export const useSystemStore = defineStore('systems', () => {
  const systems = ref<OSHSystem[]>([]);

  const addSystem = (system: OSHSystem) => {
    // Check if the system already exists
    if (checkIfSystemExists(system.id) || system.id === undefined) {
      console.log('System already exists or id is undefined', system);
      return;
    }
    systems.value.push(system);
  };

  const removeSystem = (system: OSHSystem) => {
    systems.value = systems.value.filter((s) => s !== system);
  };

  const getSystemByName = (name: string) => {
    return systems.value.find((system) => system.name === name);
  };

  const checkIfSystemExists = (id: string) => {
    return systems.value.some((system) => system.id === id);
  };

  const getSystemById = (id: string) => {
    return systems.value.find((system) => system.id === id);
  };

  return {
    systems,
    addSystem,
    removeSystem,
    getSystemByName,
    checkIfSystemExists,
    getSystemById,
  };
});
