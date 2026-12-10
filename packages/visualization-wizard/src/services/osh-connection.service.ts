import { randomUUID } from 'osh-js/source/core/utils/Utils';
import Systems from 'osh-js/source/core/consysapi/system/Systems.js';
import SystemFilter from 'osh-js/source/core/consysapi/system/SystemFilter.js';
import System from 'osh-js/source/core/consysapi/system/System.js';
import DataSynchronizer from 'osh-js/source/core/timesync/DataSynchronizer.js';
import SamplingFeatureFilter from 'osh-js/source/core/consysapi/samplingfeature/SamplingFeatureFilter.js';
import { useNodeStore } from '@/stores/node.store';
import { useSystemStore } from '@/stores/system.store';
import { useDataStreamStore } from '@/stores/datastream.store';

export interface Result {
  success: boolean;
  message?: string;
}

let sharedStores: any = null;

function getSharedStores() {
  if (!sharedStores) {
    sharedStores = {
      nodeStore: useNodeStore(),
      systemStore: useSystemStore(),
      datastreamStore: useDataStreamStore(),
    };
  }
  return sharedStores;
}

export class OSHConnect {
  nodeStore: any;

  constructor() {
    const stores = getSharedStores();
    this.nodeStore = stores.nodeStore;
  }

  async createNode(
    uuid: string,
    name: string,
    host: string,
    port: string | number,
    endpoint: string,
    username: string,
    password: string,
    tls: boolean = false
  ): Promise<OSHNode | Result> {
    const newNode = new OSHNode(
      uuid,
      name,
      host,
      port,
      endpoint,
      username,
      password,
      tls,
      this
    );
    const isReachable = await this.checkNodeReachable(newNode);
    const nodeExists = this.checkIfNodeExists(newNode);
    if (!isReachable.success) {
      return isReachable;
    } else if (!nodeExists.success) {
      return nodeExists;
    } else {
      this.nodeStore.addNode(newNode);
      return newNode;
    }
  }

  async checkNodeReachable(node: OSHNode): Promise<Result> {
    const endpoint = `${node.tls ? 'https' : 'http'}://${node.getEndpointUrl()}`;
    const encoded = btoa(`${node.username}:${node.password}`);
    const options: RequestInit = {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${encoded}`,
      },
      mode: 'cors',
    };

    try {
      const response = await fetch(endpoint, options);
      if (response.ok) {
        return {
          success: true,
        };
      } else {
        console.error('Node is not reachable.');
        return {
          success: false,
          message: 'Node is not reachable.',
        };
      }
    } catch (error) {
      console.error('Failed to connect to node:', error);
      return {
        success: false,
        message: 'Failed to connect to node.',
      };
    }
  }

  checkIfNodeExists(node: OSHNode): Result {
    if (this.nodeStore.checkIfNodeNameExists(node.name))
      return { success: false, message: 'Node name already exists.' };
    if (this.nodeStore.checkIfNodeEndpointExists(node.host, node.port))
      return { success: false, message: 'Node endpoint already exists.' };
    else return { success: true };
  }

  // Fetch all resources that are relatively static
  async fetchSlowResources(): Promise<void> {
    console.log('Fetching slow resources...');
    // fetch all systems of all nodes'
    const nodes = this.nodeStore.nodes;
    const promises = nodes.map((node: OSHNode) =>
      node
        .collectAndStoreSystems()
        .then((systems: OSHSystem[]) => {
          console.log(
            `Collected ${systems.length} systems for node ${node.name}`
          );
        })
        .catch((error: any) => {
          console.error(
            `Error collecting systems for node ${node.name}:`,
            error
          );
        })
    );
    await Promise.all(promises);
  }

  // TODO: Not used in project
  fetchDataStreamsOfSystem(system: OSHSystem): void {
    const datastreamStore = getSharedStores().datastreamStore;
    system
      .getDataStreams()
      .then((dataStreams: any[]) => {})
      .catch((error: any) => {
        console.error(
          `Error collecting data streams for system ${system.name}:`,
          error
        );
      });
  }
}

export interface IOSHNode {
  uuid: string;
  name: string;
  host: string;
  port: string | number;
  apiRoot: string;
  username: string;
  password: string;
  tls: boolean;
}

export class OSHNode {
  uuid: string;
  name: string;
  host: string = '';
  port: string | number = '';
  username: string = '';
  password: string = '';
  apiRoot: string = '';
  systems: OSHSystem[] = [];
  oshConnect: OSHConnect;
  tls: boolean;

  constructor(
    uuid: string,
    name: string,
    host: string,
    port: number | string,
    apiRoot: string,
    username: string,
    password: string,
    tls: boolean,
    oshConnect: OSHConnect
  ) {
    this.uuid = uuid;
    this.name = name;
    this.host = host;
    this.port = port;
    this.apiRoot = apiRoot;
    this.username = username;
    this.password = password;
    this.tls = tls;
    this.systems = [];
    this.oshConnect = oshConnect;
  }

  async collectAndStoreSystems(): Promise<OSHSystem[]> {
    // make request
    const systems: any = new Systems({
      endpointUrl: this.getEndpointUrl(),
      tls: this.tls,
      connectorOpts: { username: this.username, password: this.password },
    });
    let retrievedSystems: any[] = [];
    const results: typeof System = await systems.searchSystems(
      new SystemFilter(),
      100
    );

    // collect all results
    while (results.hasNext()) {
      const items: any[] = await results.nextPage();
      retrievedSystems.push(...items);
    }

    const systemStore = getSharedStores().systemStore;

    // transform results into OSHSystem objects for state management and keep OSH-JS references
    const mappedSystems: OSHSystem[] = await Promise.all(
      retrievedSystems.map(async (sys: any) => {
        if (!systemStore?.checkIfSystemExists?.(sys.properties.id)) {
          const newSys = new OSHSystem(sys, this);

          //@ts-ignore
          await Promise.allSettled([
            newSys.getDataStreams(),
            newSys.getSamplingFeatures(),
          ]);

          systemStore?.addSystem?.(newSys);
          return newSys;
        }
        return systemStore.getSystemById(sys.properties.id);
      })
    );

    this.systems = mappedSystems;
    return mappedSystems;
  }

  getEndpointUrl(): string {
    return `${this.host}:${this.port}/${this.apiRoot}`;
  }
}

export class OSHSystem {
  uuid: string; // Random unique ID
  id: string; // OSH ID
  name: string; // Name of system
  type: string; // Type of system
  parentId: string | null; // Parent ID, if applicable
  system: typeof System; // osh-js System object
  parentNode: OSHNode; // OSHNode parent node
  children: string[]; // IDs of system's children (datastreams and controlstreams)
  datastreams: OSHDatastream[] = []; // Datastreams associated with this system
  subsystems: string[] = []; // TODO: Not implemented
  samplingFeatures: any[] = [];

  constructor(system: any, parentNode: OSHNode) {
    this.uuid = randomUUID();
    this.id = system.properties.id;
    this.name = system.properties.properties.name;
    this.type = system.properties.type;
    this.parentId = system.properties.parentId || null;
    this.system = system;
    this.parentNode = parentNode;
    this.children = [];
    this.datastreams = [];

    console.log(
      `[OSHConnect-System] Created system: ${this.name} (ID: ${this.id})`
    );
  }

  async getDataStreams(): Promise<any[]> {
    const result: any = await this.system.searchDataStreams(undefined, 100);
    let dataStreams: any[] = [];

    const datastreamStore = getSharedStores().datastreamStore;

    while (result.hasNext()) {
      const items: any[] = await result.nextPage();

      // create new OSHDatastream objects for each item
      items.forEach((item: any) => {
        const newStream = new OSHDatastream(
          item.properties.name,
          item,
          this.id
        );
        datastreamStore?.addDataStream?.(newStream);
        this.children.push(newStream.uuid); // Push to children
        this.datastreams.push(newStream); // Push OSHDatastream object
      });
    }
    return dataStreams;
  }

  async getSamplingFeatures(): Promise<any[]> {
    const result: any = await this.system.searchSamplingFeatures(
      new SamplingFeatureFilter(),
      100
    );
    let samplingFeatures: any[] = [];

    while (result.hasNext()) {
      const items: any[] = await result.nextPage();
      samplingFeatures.push(...items);
    }
    this.samplingFeatures = samplingFeatures;
    return samplingFeatures;
  }

  // Get datastreams from this system
  getDSChildren(): OSHDatastream[] {
    const datastreamStore = getSharedStores().datastreamStore;
    return datastreamStore.getDataStreamsById(this.children);
  }

  // Get TLS value for parent node
  getTls(): boolean {
    return this.parentNode.tls;
  }
}

export class OSHDatastream {
  uuid: string;
  name: string;
  id: string;
  parentId: string | null;
  datastream: any;
  children: string[] = [];

  constructor(name: string, datastream: any, parentId: string) {
    this.uuid = randomUUID();
    this.name = name;
    this.parentId = parentId;
    this.datastream = datastream;
    this.id = datastream.properties.id;
  }

  registerWithSynchronizer(synchronizer: typeof DataSynchronizer): void {
    synchronizer.addDataSource(this.datastream);
  }

  getParentSystem(): OSHSystem {
    const systemStore = getSharedStores().systemStore;
    return systemStore.getSystemById(this.parentId);
  }

  getParentNode(): OSHNode {
    const system = this.getParentSystem();
    return system.parentNode;
  }
}
