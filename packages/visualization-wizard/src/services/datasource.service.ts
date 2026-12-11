import ConSysApi from 'osh-js/source/core/datasource/consysapi/ConSysApi.datasource.js';
import DataStream from 'osh-js/source/core/consysapi/datastream/DataStream.js';
import ObservationFilter from 'osh-js/source/core/consysapi/observation/ObservationFilter.js';
import { Ref } from 'vue';
import { IConSysApiDataSourceProperties } from '../types/datasource';
import DataStreamFilter from 'osh-js/source/core/consysapi/datastream/DataStreamFilter';
import { useDataStreamStore } from '@/stores/datastream.store';

/**
 * Takes datasource ID as parameter
 * @returns
 */
export function mineDatasourceObsPropsFromDS(dsId: string): {
  ds: any;
  observedProps: any;
} {
  const dataStreamStore = useDataStreamStore();
  const ds = dataStreamStore.getDataStreamsById([dsId])[0];

  if (!ds) {
    console.warn('No datastream given');
  }

  const observedProps = ds.datastream.properties?.observedProperties || [];

  return { ds, observedProps };
}

/**
 * Fetches a datastream's schema in swe+json, whose `recordSchema` lists every field of the
 * record, including its time. Resolves to null when the schema can't be fetched.
 */
export async function fetchDsSchema(datastream: any): Promise<any> {
  const filter = new DataStreamFilter({ obsFormat: 'application/swe+json' });
  return datastream
    .getSchema(filter)
    .then((schemaRes: any) => {
      if (schemaRes) {
        return schemaRes;
      }
    })
    .catch((error: any) => {
      console.error('[fetchDsSchema] Error fetching schema:', error);
      return null;
    });
}

/**
 * Create a ConSysApi datasource from given datasource properties
 *
 * @param dsProps - Array of datasource properties to create ConSysApi object
 * @returns Generated ConSysApi datasource instance
 */
export function createDatasource(dsProps: IConSysApiDataSourceProperties) {
  const dsInstance = new ConSysApi(dsProps.id, {
    endpointUrl: dsProps.endpointUrl,
    resource: dsProps.resource,
    tls: dsProps.tls,
    protocol: dsProps.protocol,
    startTime: dsProps.startTime,
    endTime: dsProps.endTime,
    mode: dsProps.mode,
    responseFormat: dsProps.responseFormat,
    connectorOpts: {
      username: dsProps?.connectorOpts.username ?? '',
      password: dsProps?.connectorOpts.password ?? '',
    },
  });
  return dsInstance;
}

/**
 * Connects ConSysApi datasources
 *
 * @param dsInstances
 */
export function connectDatasources(dsInstances: Ref<(typeof ConSysApi)[]>) {
  const raw = dsInstances.value;

  const dsList = Array.isArray(raw) ? raw : raw ? [raw] : [];
  for (const ds of dsList) {
    ds.connect();
  }
}

/**
 * Disconnects ConSysApi datasources
 *
 * @param dsInstances
 */
export function disconnectDatasources(dsInstances: Ref<(typeof ConSysApi)[]>) {
  const raw = dsInstances.value;

  const dsList = Array.isArray(raw) ? raw : raw ? [raw] : [];
  for (const ds of dsList) {
    ds.disconnect();
  }
}

/**
 * Fetches the latest observation from a datasource
 *
 * @param dsProps - Datasource properties containing endpoint, id, and auth info
 * @returns Promise resolving to the latest observation data, or null if not found
 */
export const getLatestObservation = async (dsProps: {
  id: string;
  endpointUrl: string;
  tls: boolean;
  connectorOpts?: { username: string; password: string };
}): Promise<any | null> => {
  const networkProperties = {
    endpointUrl: dsProps.endpointUrl,
    tls: dsProps.tls,
    connectorOpts: dsProps.connectorOpts ?? { username: '', password: '' },
  };

  const datastream = new DataStream({ id: dsProps.id }, networkProperties);

  const results = await datastream.searchObservations(
    new ObservationFilter({ resultTime: 'latest' }),
    1
  );

  const obsResult = await results.nextPage();
  return obsResult[0];
};
