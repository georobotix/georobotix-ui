<script setup lang="ts" generic="T">
// Picks one icon from a list, shown as a grid of previews in a popover (like the color picker).
// - Options can be grouped; a search box appears once the list is long.
// - Clearing the icon leaves the value undefined, which means "the default marker".
// - A value that matches no option (e.g. an icon the app has since removed) is kept, and shown
//   as missing, so it comes back if the icon does.
// Previews are always <img> elements, so scripts inside an SVG never run.
import { computed, reactive, ref, useId, watch } from 'vue';
import { ChevronDown, ImageOff, Shapes, TriangleAlert, X } from '@lucide/vue';
import { Button, Input, Label, Popover, PopoverContent, PopoverTrigger } from '@/components/ui';
import type { IconControlOption } from './iconControl';

const props = withDefaults(
  defineProps<{
    label?: string;
    options: IconControlOption<T>[];
    /** The same key for two values naming the same icon (values may be copies). */
    valueKey: (value: T) => string;
    /** Shown when no icon is picked. */
    placeholder?: string;
    /** The search box appears when there are more options than this. */
    searchThreshold?: number;
    invalid?: boolean;
    error?: string;
  }>(),
  {
    label: 'Icon',
    placeholder: 'Default marker',
    searchThreshold: 12,
    invalid: false,
  },
);

const model = defineModel<T | undefined>();

const id = useId();
const open = ref(false);
const search = ref('');

watch(open, (isOpen) => {
  if (!isOpen) search.value = '';
});

const selectedKey = computed(() => (model.value === undefined ? undefined : props.valueKey(model.value)));
const selected = computed(() => props.options.find((option) => props.valueKey(option.value) === selectedKey.value));
const isMissing = computed(() => model.value !== undefined && !selected.value);

const showSearch = computed(() => props.options.length > props.searchThreshold);

/** The options matching the search, by group, in the order each group first appears. */
const groups = computed(() => {
  const term = search.value.trim().toLowerCase();
  const byGroup = new Map<string, IconControlOption<T>[]>();
  for (const option of props.options) {
    if (term && !option.label.toLowerCase().includes(term)) continue;
    const group = option.group ?? '';
    if (!byGroup.has(group)) byGroup.set(group, []);
    byGroup.get(group)!.push(option);
  }
  return [...byGroup].map(([name, options]) => ({ name, options }));
});

// Previews that failed to load show a placeholder instead of a broken image.
const failedPreviews = reactive(new Set<string>());
function hasPreview(option: IconControlOption<T> | undefined): option is IconControlOption<T> & { previewUrl: string } {
  return !!option?.previewUrl && !failedPreviews.has(option.previewUrl);
}

function pick(option: IconControlOption<T>) {
  model.value = option.value;
  open.value = false;
}

function clear() {
  model.value = undefined;
  open.value = false;
}
</script>

<template>
  <div class="grid gap-2">
    <div class="flex items-center gap-2">
      <Label :for="id">{{ label }}</Label>
      <slot name="label-append" />
    </div>

    <Popover v-model:open="open">
      <PopoverTrigger as-child>
        <button
          :id="id"
          type="button"
          :aria-invalid="invalid"
          class="flex h-9 w-full items-center gap-2 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive dark:bg-input/30"
        >
          <template v-if="isMissing">
            <TriangleAlert class="size-5 shrink-0 text-destructive" />
            <span class="truncate text-destructive">Missing icon</span>
          </template>
          <template v-else-if="selected">
            <img
              v-if="hasPreview(selected)"
              :src="selected.previewUrl"
              alt=""
              class="size-5 shrink-0 object-contain"
              @error="failedPreviews.add(selected.previewUrl!)"
            />
            <ImageOff v-else class="size-5 shrink-0 text-muted-foreground" />
            <span class="truncate">{{ selected.label }}</span>
          </template>
          <template v-else>
            <Shapes class="size-5 shrink-0 text-muted-foreground" />
            <span class="truncate text-muted-foreground">{{ placeholder }}</span>
          </template>
          <ChevronDown class="ml-auto size-4 shrink-0 opacity-50" />
        </button>
      </PopoverTrigger>

      <PopoverContent align="start" class="w-80 p-0">
        <div v-if="showSearch" class="border-b p-2">
          <Input v-model="search" placeholder="Search icons..." aria-label="Search icons" class="h-8" />
        </div>

        <div class="max-h-72 overflow-y-auto p-2">
          <p v-if="!options.length" class="p-4 text-center text-sm text-muted-foreground">No icons available</p>
          <p v-else-if="!groups.length" class="p-4 text-center text-sm text-muted-foreground">No icons match</p>

          <div v-for="group in groups" :key="group.name" class="flex flex-col gap-1 not-first:mt-3">
            <p v-if="group.name" class="px-1 text-xs font-medium text-muted-foreground">{{ group.name }}</p>
            <div class="grid grid-cols-4 gap-1">
              <button
                v-for="option in group.options"
                :key="valueKey(option.value)"
                type="button"
                :title="option.label"
                :aria-pressed="valueKey(option.value) === selectedKey"
                class="flex flex-col items-center gap-1 rounded-md border border-transparent p-2 text-xs outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:bg-accent"
                @click="pick(option)"
              >
                <img
                  v-if="hasPreview(option)"
                  :src="option.previewUrl"
                  alt=""
                  class="size-8 object-contain"
                  @error="failedPreviews.add(option.previewUrl!)"
                />
                <ImageOff v-else class="size-8 p-1 text-muted-foreground" />
                <span class="w-full truncate text-center">{{ option.label }}</span>
              </button>
            </div>
          </div>
        </div>

        <div v-if="model !== undefined" class="border-t p-2">
          <Button variant="ghost" size="sm" class="w-full" @click="clear">
            <X />
            Use {{ placeholder.toLowerCase() }}
          </Button>
        </div>
      </PopoverContent>
    </Popover>

    <p v-if="invalid && error" class="text-sm text-destructive">
      {{ error }}
    </p>
  </div>
</template>
