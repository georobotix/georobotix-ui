import { defineStore } from 'pinia';
import { OSHConnect } from '../services/osh-connection.service';

export const useOSHConnectStore = defineStore('oshconnect', () => {
  const instance = new OSHConnect();

  function getInstance(): OSHConnect {
    return instance;
  }

  return {
    instance,
    getInstance,
  };
});
