// Loads the wizard's OSH nodes into the stores. Ported from MorpheusX's
// loadNodesFromClientServers (vizwiz/services/server.service.ts).
import { useNodeStore } from '@/stores/node.store';
import { useOSHConnectStore } from '@/stores/oshconnect.store';
import { OSHNode, type IOSHNode, type Result } from '@/services/osh-connection.service';

export interface LoadNodesResult {
  /** Nodes created and added to the node store by this call. */
  added: OSHNode[];
  /** Nodes already in the node store, e.g. from an earlier wizard session. Not fetched again. */
  existing: IOSHNode[];
  /** Nodes that could not be created, with the reason. */
  failed: { node: IOSHNode; reason: string }[];
}

/**
 * Creates an OSHNode for every node through OSHConnect.createNode (which checks it is
 * reachable and adds it to the node store), then fetches the systems and datastreams of
 * the new nodes into the system and datastream stores.
 */
export async function loadNodes(nodes: IOSHNode[]): Promise<LoadNodesResult> {
  const oshConnect = useOSHConnectStore().getInstance();
  const nodeStore = useNodeStore();

  const result: LoadNodesResult = { added: [], existing: [], failed: [] };

  await Promise.all(
    nodes.map(async (node) => {
      if (!node?.host) {
        result.failed.push({ node, reason: 'No host' });
        return;
      }

      // Already loaded: keep the systems and datastreams already in the stores.
      if (nodeStore.checkIfNodeNameExists(node.name) || nodeStore.checkIfNodeEndpointExists(node.host, node.port)) {
        result.existing.push(node);
        return;
      }

      const created: OSHNode | Result = await oshConnect.createNode(
        node.uuid,
        node.name || `${node.host}:${node.port}`,
        node.host,
        node.port.toString(),
        node.apiRoot,
        node.username ?? '',
        node.password ?? '',
        !!node.tls,
      );

      if (created instanceof OSHNode) result.added.push(created);
      else result.failed.push({ node, reason: created.message ?? 'Failed to create node' });
    }),
  );

  // Fetch systems and their datastreams. Systems already in the store are skipped.
  if (result.added.length > 0) await oshConnect.fetchSlowResources();

  result.failed.forEach(({ node, reason }) =>
    console.warn(`[VisualizationWizard] Skipped node "${node?.name}": ${reason}`),
  );

  return result;
}
