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