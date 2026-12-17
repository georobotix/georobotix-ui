<script setup lang="ts">
// Detail editor for one layer in the Layers step: name, type, and its Config and Style tabs.
// Edits go straight to the layer, which is the vizwiz store's own object.
import { computed, nextTick, ref, toRef, watchEffect } from "vue";
import {
  createRoleBinding,
  getMultipleProperties,
  getPropertyFields,
  setMultipleProperties,
  type LayerConfig,
  type RoleBinding,
} from "@georobotix/visualizations";
import {
  Button,
  Checkbox,
  Field,
  FieldLabel,
  Input,
  Label,
  LucideIcons,
  MultiSelect,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@georobotix/vue";
import { useDataStreamStore } from "@/stores/datastream.store";
import { useVizWizStore } from "@/stores/vizwiz.store";
import { useVisualizationRegistry } from "@/composables/useVisualizationRegistry";
import LayerStyle from "./LayerStyle.vue";

const props = defineProps<{
  layer: LayerConfig;
}>();
const layer = toRef(props, "layer");

const emit = defineEmits<{
  (event: "duplicate"): void;
  (event: "delete"): void;
}>();

const vizwizStore = useVizWizStore();
const datastreamStore = useDataStreamStore();

const registry = useVisualizationRegistry();
const option = computed(() => registry.getLayer(layer.value.layer));
const tab = ref("config");

// Renaming: the pencil swaps the name for an input until Enter or blur.
const renaming = ref(false);
const nameInput = ref<InstanceType<typeof Input> | null>(null);
async function startRename() {
  renaming.value = true;
  await nextTick();
  (nameInput.value?.$el as HTMLInputElement | undefined)?.focus();
}
function endRename() {
  if (!layer.value.name.trim()) layer.value.name = option.value?.label ?? "Layer";
  renaming.value = false;
}

// Load the schema of every datastream picked for an enabled role, so its properties can be
// listed. The store fetches each datastream's schema only once.
watchEffect(() => {
  for (const binding of Object.values(layer.value.roles)) {
    if (binding.datastreamId) datastreamStore.loadSchema(binding.datastreamId);
  }
});

// Turning a role on adds an empty binding; turning it off removes the binding.
function setRoleEnabled(roleKey: string, enabled: boolean) {
  if (enabled) layer.value.roles[roleKey] ??= createRoleBinding();
  else delete layer.value.roles[roleKey];
}

// Picking another datastream clears the role's properties, which belonged to the old schema.
function setDatastream(roleKey: string, datastreamId: unknown) {
  const state = layer.value.roles[roleKey];
  if (!state || typeof datastreamId !== "string" || state.datastreamId === datastreamId) return;
  state.datastreamId = datastreamId;
  state.properties = {};
}

/** Placeholder for a role's property pickers, explaining why they are empty when they are. */
function propertyPlaceholder(datastreamId?: string, multiple = false) {
  if (!datastreamId) return "Select a datastream first";
  const status = datastreamStore.schemaStatus[datastreamId];
  if (status === "error") return "Couldn't load properties";
  if (status !== "loaded") return "Loading properties…";
  if (!datastreamStore.getSchemaFields(datastreamId).length) return "No properties";
  return multiple ? "Select properties" : "Select property";
}

const hasProperties = (datastreamId?: string) =>
  !!datastreamId && datastreamStore.getSchemaFields(datastreamId).length > 0;

/**
 * The properties a role's pickers list. The parts of a vector (e.g. a location's lat / lon / alt)
 * are listed only when the role is split into separate fields (roles with a `split` offer the
 * switch); otherwise the vector is picked as a whole.
 */
function propertyOptions(binding: RoleBinding) {
  const fields = binding.datastreamId ? datastreamStore.getSchemaFields(binding.datastreamId) : [];
  return binding.split ? fields : fields.filter((field) => !field.inVector);
}

/** The property paths of a datastream, for a role that takes several properties. */
const propertyPaths = (binding: RoleBinding) => propertyOptions(binding).map((field) => field.path);

/** The display label of a property path (the path itself until the schema is loaded). */
function propertyLabel(datastreamId: string | undefined, path: string) {
  if (!datastreamId) return path;
  return datastreamStore.getSchemaFields(datastreamId).find((field) => field.path === path)?.label ?? path;
}

// TODO: placeholder. Fills every datastream role that is on with the first datastream until
// auto-mapping is built. Properties are left for the user to pick.
function autoMap() {
  const first = vizwizStore.datastreamIds[0];
  if (!first || !option.value) return;
  for (const role of option.value.config) {
    const binding = layer.value.roles[role.role];
    if (binding && role.type === "ds") binding.datastreamId ??= first;
  }
}

const roleId = (role: string, part: string) => `${layer.value.id}-${role}-${part}`;

const tonalButton =
  "h-10 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary dark:hover:bg-primary/20";
const tabTrigger =
  "h-12 flex-none rounded-none border-0 border-b-2 border-transparent px-4 text-muted-foreground data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none dark:text-muted-foreground dark:data-[state=active]:border-primary dark:data-[state=active]:bg-transparent dark:data-[state=active]:text-primary";
</script>

<template>
  <div class="flex min-w-0 flex-1 flex-col gap-3 pl-6">
    <!-- HEADER -->
    <div class="flex items-center gap-1">
      <div class="flex min-w-0 flex-1 flex-col">
        <div v-if="!renaming" class="flex min-w-0 items-center gap-2">
          <p class="truncate text-[22px] leading-7">{{ layer.name }}</p>
          <Button variant="ghost" size="icon-xs" aria-label="Rename layer" @click="startRename">
            <LucideIcons.Pencil class="size-4 text-muted-foreground" />
          </Button>
        </div>
        <Input
          v-else
          ref="nameInput"
          v-model="layer.name"
          aria-label="Layer name"
          class="h-8 max-w-xs text-base"
          @keydown.enter="endRename"
          @blur="endRename"
        />
        <p class="text-xs text-muted-foreground">{{ option?.label }} layer</p>
      </div>

      <Tooltip>
        <TooltipTrigger as-child>
          <Button variant="ghost" size="icon" class="rounded-[10px]" aria-label="Duplicate layer" @click="emit('duplicate')">
            <LucideIcons.Copy class="size-5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Duplicate layer</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger as-child>
          <Button variant="ghost" size="icon" class="rounded-[10px]" aria-label="Delete layer" @click="emit('delete')">
            <LucideIcons.Trash2 class="size-5 text-muted-foreground" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Delete layer</TooltipContent>
      </Tooltip>
    </div>

    <!-- TABS -->
    <Tabs v-model="tab" class="gap-0">
      <TabsList class="h-auto w-full justify-start rounded-none border-b bg-transparent p-0">
        <TabsTrigger value="config" :class="tabTrigger">Config</TabsTrigger>
        <TabsTrigger value="style" :class="tabTrigger">Style</TabsTrigger>
      </TabsList>

      <TabsContent value="config" class="flex flex-col gap-3 pt-4">
        <div>
          <Button variant="ghost" :class="tonalButton" @click="autoMap">
            <LucideIcons.WandSparkles class="size-4.5" />
            Auto Map Streams
          </Button>
        </div>

        <!-- ROLES -->
        <div class="flex flex-col">
          <div v-for="role in option?.config" :key="role.role" class="flex flex-col pb-2">
            <div class="flex h-10 items-center gap-3 pl-3">
              <Checkbox
                :id="roleId(role.role, 'enabled')"
                class="size-5"
                :model-value="!!layer.roles[role.role]"
                :disabled="role.required"
                @update:model-value="setRoleEnabled(role.role, $event === true)"
              />
              <Label :for="roleId(role.role, 'enabled')" class="text-base font-normal text-muted-foreground">
                {{ role.label }}
              </Label>
              <Tooltip>
                <TooltipTrigger as-child>
                  <Button variant="ghost" size="icon-xs" class="rounded-full" :aria-label="`About ${role.label}`">
                    <LucideIcons.Info class="size-4 text-muted-foreground" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent class="max-w-xs">{{ role.description }}</TooltipContent>
              </Tooltip>
            </div>

            <div v-if="layer.roles[role.role]" class="flex flex-col gap-4 pt-2 pb-2">
              <div v-if="role.split" class="flex items-center gap-3 pl-3">
                <Switch
                  :id="roleId(role.role, 'split')"
                  v-model="layer.roles[role.role]!.split"
                />
                <Label :for="roleId(role.role, 'split')" class="text-base font-normal text-muted-foreground">
                  {{ role.split.label }}
                </Label>
              </div>

              <Field>
                <FieldLabel :for="roleId(role.role, 'datastream')">Datastream</FieldLabel>
                <Select
                  :model-value="layer.roles[role.role]!.datastreamId"
                  @update:model-value="setDatastream(role.role, $event)"
                >
                  <SelectTrigger :id="roleId(role.role, 'datastream')" class="w-full">
                    <SelectValue placeholder="Select datastream" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="ds in vizwizStore.selectedDatastreams" :key="ds.id" :value="ds.id">
                      {{ ds.name }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              <!-- A role that takes several properties: one list, saved in the order picked -->
              <Field v-if="role.multiple && !layer.roles[role.role]!.split">
                <FieldLabel :for="roleId(role.role, 'properties')">Properties</FieldLabel>
                <MultiSelect
                  :id="roleId(role.role, 'properties')"
                  :model-value="getMultipleProperties(layer.roles[role.role]!)"
                  :items="propertyPaths(layer.roles[role.role]!)"
                  :item-key="(path: string) => path"
                  :item-title="(path: string) => propertyLabel(layer.roles[role.role]!.datastreamId, path)"
                  :placeholder="propertyPlaceholder(layer.roles[role.role]!.datastreamId, true)"
                  :disabled="!hasProperties(layer.roles[role.role]!.datastreamId)"
                  @update:model-value="setMultipleProperties(layer.roles[role.role]!, $event)"
                />
              </Field>

              <div v-else class="flex gap-3">
                <Field
                  v-for="field in getPropertyFields(role, layer.roles[role.role]!)"
                  :key="field.key"
                  class="min-w-0 flex-1"
                >
                  <FieldLabel :for="roleId(role.role, field.key)">
                    {{ field.label }}{{ field.optional ? " (optional)" : "" }}
                  </FieldLabel>
                  <Select
                    v-model="layer.roles[role.role]!.properties[field.key]"
                    :disabled="!hasProperties(layer.roles[role.role]!.datastreamId)"
                  >
                    <SelectTrigger :id="roleId(role.role, field.key)" class="w-full">
                      <SelectValue :placeholder="propertyPlaceholder(layer.roles[role.role]!.datastreamId)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem
                        v-for="prop in propertyOptions(layer.roles[role.role]!)"
                        :key="prop.path"
                        :value="prop.path"
                        :style="{ paddingLeft: `${0.5 + prop.depth * 1}rem` }"
                      >
                        {{ prop.label }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
            </div>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="style" class="pt-4">
        <LayerStyle v-if="option" :layer="layer" :descriptor="option" />
      </TabsContent>
    </Tabs>
  </div>
</template>
