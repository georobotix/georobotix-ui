import { defineStore } from 'pinia';
import { ref, Ref } from 'vue';
import { OSHDatastream } from '../services/osh-connection.service';
import { fetchDsSchema } from '../services/datasource.service';

export type SchemaStatus = 'loading' | 'loaded' | 'error';

/** One field of a datastream's record schema, at any depth, as listed in a property picker. */
export interface SchemaField {
  /** Dot path from the record root, e.g. `location.lat`. Stored as the picked property. */
  path: string;
  name: string;
  /** Labels from the top-level field down, e.g. `Platform Location › Geodetic Latitude`. */
  label: string;
  /** SWE component type, e.g. Time, Quantity, Vector. */
  type: string;
  uom?: string;
  /** 0 for top-level fields. */
  depth: number;
  /** Inside a Vector, at any depth (e.g. the lat / lon / alt of a location). */
  inVector: boolean;
  /** The SWE component as the schema gives it. */
  component: any;
}

/** Child components of a SWE component: record fields, vector coordinates, choice items, array elements. */
function childComponents(component: any): any[] {
  if (Array.isArray(component?.fields)) return component.fields;
  if (Array.isArray(component?.coordinates)) return component.coordinates;
  if (Array.isArray(component?.items)) return component.items;
  if (component?.elementType) return [component.elementType];
  return [];
}

/** Every component under a record schema's root, depth first in schema order. */
export function flattenSchemaFields(recordSchema: any): SchemaField[] {
  const out: SchemaField[] = [];
  const walk = (component: any, parentPath: string, parentLabel: string, depth: number, inVector: boolean) => {
    const name = component?.name ?? '';
    const path = parentPath ? `${parentPath}.${name}` : name;
    const ownLabel = component?.label ?? name;
    const label = parentLabel ? `${parentLabel} › ${ownLabel}` : ownLabel;
    const type = component?.type ?? '';
    out.push({ path, name, label, type, uom: component?.uom?.code, depth, inVector, component });
    const childrenInVector = inVector || type === 'Vector';
    childComponents(component).forEach((child) => walk(child, path, label, depth + 1, childrenInVector));
  };
  childComponents(recordSchema).forEach((child) => walk(child, '', '', 0, false));
  return out;
}

export const useDataStreamStore = defineStore('datastreams', () => {
  const dataStreams: Ref<OSHDatastream[]> = ref([]);

  const addDataStream = (dataStream: OSHDatastream): void => {
    dataStreams.value.push(dataStream);
  };

  const removeDataStream = (dataStream: OSHDatastream): void => {
    dataStreams.value = dataStreams.value.filter((ds) => ds !== dataStream);
  };

  const getDataStreamByName = (name: string): OSHDatastream | undefined => {
    return dataStreams.value.find((dataStream) => dataStream.name === name);
  };

  const checkIfDataStreamExists = (id: string): boolean => {
    return dataStreams.value.some((dataStream) => dataStream.uuid === id);
  };

  // Using id and not uuid
  const getDataStreamsById = (ids: string[]): OSHDatastream[] => {
    return dataStreams.value.filter((dataStream) =>
      ids.includes(dataStream.id)
    );
  };

  const getDataStreamsBySystemId = (ids: string[]): OSHDatastream[] => {
    return dataStreams.value.filter((dataStream) =>
      ids.includes(dataStream.parentId ? dataStream.parentId : '')
    );
  };

  /* SCHEMAS */
  // Fetched once per datastream id and kept for the session.
  const schemas = ref<Record<string, any>>({});
  const schemaFields = ref<Record<string, SchemaField[]>>({});
  const schemaStatus = ref<Record<string, SchemaStatus>>({});
  // In-flight fetches, so callers asking at the same time share one request.
  const pendingSchemas = new Map<string, Promise<any | null>>();

  /** Fetches a datastream's schema unless it is already loaded or loading. Resolves to null on failure. */
  const loadSchema = (id: string): Promise<any | null> => {
    if (schemaStatus.value[id] === 'loaded') return Promise.resolve(schemas.value[id]);
    const pending = pendingSchemas.get(id);
    if (pending) return pending;

    const ds = getDataStreamsById([id])[0];
    if (!ds?.datastream) {
      schemaStatus.value[id] = 'error';
      return Promise.resolve(null);
    }

    schemaStatus.value[id] = 'loading';
    const request = fetchDsSchema(ds.datastream)
      .then((schema) => {
        if (schema?.recordSchema) {
          schemas.value[id] = schema;
          schemaFields.value[id] = flattenSchemaFields(schema.recordSchema);
          schemaStatus.value[id] = 'loaded';
        } else {
          schemaStatus.value[id] = 'error';
        }
        return schema ?? null;
      })
      .catch((error) => {
        console.error(`[datastream.store] Failed to load schema for ${id}`, error);
        schemaStatus.value[id] = 'error';
        return null;
      })
      .finally(() => pendingSchemas.delete(id));
    pendingSchemas.set(id, request);
    return request;
  };

  /** Every field of a loaded schema's record, nested ones included, or an empty list. */
  const getSchemaFields = (id: string): SchemaField[] => {
    return schemaFields.value[id] ?? [];
  };

  return {
    dataStreams,
    addDataStream,
    removeDataStream,
    getDataStreamByName,
    checkIfDataStreamExists,
    getDataStreamsById,
    getDataStreamsBySystemId,
    schemas,
    schemaFields,
    schemaStatus,
    loadSchema,
    getSchemaFields,
  };
});
