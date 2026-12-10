import { defineStore } from 'pinia';
import { ref, Ref } from 'vue';
import { OSHNode } from '../services/osh-connection.service';

export const useNodeStore = defineStore('nodes', () => {
  const nodes: Ref<OSHNode[]> = ref([]);
  const defaultNodeId = ref<string | null>(null);

  const addNode = (node: OSHNode): any => {
    if (checkIfNodeNameExists(node.name) || node.name === undefined) {
      console.error('Node already exists or name is undefined');
      return;
    } else nodes.value.push(node);
  };

  const removeNode = (node: OSHNode): void => {
    nodes.value = nodes.value.filter((n) => n !== node);
  };

  const getNodeByName = (name: string): OSHNode | undefined => {
    return nodes.value.find((node) => node.name === name);
  };

  const checkIfNodeNameExists = (name: string): boolean => {
    return nodes.value.some((node) => node.name === name);
  };

  const checkIfNodeEndpointExists = (
    host: string,
    port: string | number
  ): boolean => {
    return nodes.value.some((node) => node.host === host && node.port == port);
  };

  const updateDefaultNode = (nodeId: string | null) => {
    defaultNodeId.value = nodeId;
  };

  // const getNodeById = (id: string) => {
  //   return nodes.value.find((node) => `${node.host}:${node.port}` === id);
  // };
  return {
    nodes,
    defaultNodeId,
    addNode,
    removeNode,
    getNodeByName,
    checkIfNodeNameExists,
    checkIfNodeEndpointExists,
    updateDefaultNode,
    // getNodeById,
  };
});
