<script setup lang="ts" generic="T">
// Searchable multi-select with removable chips. Each item is shown with a checkbox,
// with an optional "Select All" row. Similar to Vuetify's <v-autocomplete multiple chips clearable>.
// Note: every CommandItem must be inside a CommandGroup.
import { computed, ref, watch } from "vue";
import { Check, ChevronDown, Minus, X } from "@lucide/vue";
import {
  Badge,
  Checkbox,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui";

const props = withDefaults(
  defineProps<{
    items: T[];
    /** Unique key for an item. */
    itemKey: (item: T) => string;
    /** Text shown for an item. */
    itemTitle: (item: T) => string;
    id?: string;
    placeholder?: string;
    searchPlaceholder?: string;
    disabled?: boolean;
    invalid?: boolean;
    /** Adds a "Select All" row at the top of the list. */
    selectAll?: boolean;
    clearable?: boolean;
  }>(),
  {
    placeholder: "Select...",
    searchPlaceholder: "Search...",
    disabled: false,
    invalid: false,
    selectAll: false,
    clearable: true,
  },
);

const model = defineModel<T[]>({ required: true });

const emit = defineEmits<{
  /** The list was closed after being opened, like an input losing focus. */
  (e: "blur"): void;
}>();

const open = ref(false);
watch(open, (isOpen, wasOpen) => {
  if (wasOpen && !isOpen) emit("blur");
});

const selectedKeys = computed(() => new Set(model.value.map(props.itemKey)));
const isSelected = (item: T) => selectedKeys.value.has(props.itemKey(item));

const allSelected = computed(
  () => props.items.length > 0 && props.items.every(isSelected),
);
const someSelected = computed(() => props.items.some(isSelected));
const selectAllState = computed<boolean | "indeterminate">(() =>
  allSelected.value ? true : someSelected.value ? "indeterminate" : false,
);

function toggle(item: T) {
  const key = props.itemKey(item);
  model.value = isSelected(item)
    ? model.value.filter((selected) => props.itemKey(selected) !== key)
    : [...model.value, item];
}

function toggleAll() {
  model.value = allSelected.value ? [] : [...props.items];
}

function remove(item: T) {
  const key = props.itemKey(item);
  model.value = model.value.filter((selected) => props.itemKey(selected) !== key);
}

function clear() {
  model.value = [];
  emit("blur");
}

const checkboxClass =
  "pointer-events-none data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground";
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child :disabled="disabled">
      <button
        :id="id"
        type="button"
        role="combobox"
        :aria-expanded="open"
        :aria-invalid="invalid || undefined"
        :disabled="disabled"
        class="flex min-h-9 w-full items-center gap-2 rounded-md border border-input bg-transparent px-3 py-1.5 text-left text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30"
      >
        <span class="flex flex-1 flex-wrap gap-1">
          <span v-if="!model.length" class="text-muted-foreground">{{ placeholder }}</span>
          <Badge
            v-for="item in model"
            :key="itemKey(item)"
            variant="secondary"
            class="gap-1 pr-1"
          >
            {{ itemTitle(item) }}
            <span
              role="button"
              :aria-label="`Remove ${itemTitle(item)}`"
              class="rounded-full p-0.5 hover:bg-secondary-foreground/20"
              @pointerdown.stop
              @click.stop="remove(item)"
            >
              <X class="size-3" />
            </span>
          </Badge>
        </span>
        <span
          v-if="clearable && model.length && !disabled"
          role="button"
          aria-label="Clear selection"
          class="rounded-sm p-0.5 text-muted-foreground hover:text-foreground"
          @pointerdown.stop
          @click.stop="clear"
        >
          <X class="size-4" />
        </span>
        <ChevronDown class="size-4 shrink-0 opacity-50" />
      </button>
    </PopoverTrigger>

    <PopoverContent align="start" class="w-(--reka-popover-trigger-width) p-0">
      <Command>
        <CommandInput :placeholder="searchPlaceholder" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <template v-if="selectAll && items.length">
            <CommandGroup>
              <CommandItem value="__select-all__" @select="toggleAll">
                <Checkbox
                  as="span"
                  tabindex="-1"
                  aria-hidden="true"
                  :model-value="selectAllState"
                  :class="checkboxClass"
                >
                  <template #default="{ state }">
                    <Minus v-if="state === 'indeterminate'" class="size-3.5" />
                    <Check v-else class="size-3.5" />
                  </template>
                </Checkbox>
                Select All
              </CommandItem>
            </CommandGroup>
            <CommandSeparator class="mx-0" />
          </template>
          <CommandGroup>
            <CommandItem
              v-for="item in items"
              :key="itemKey(item)"
              :value="itemKey(item)"
              @select="toggle(item)"
            >
              <Checkbox
                as="span"
                tabindex="-1"
                aria-hidden="true"
                :model-value="isSelected(item)"
                :class="checkboxClass"
              />
              {{ itemTitle(item) }}
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </PopoverContent>
  </Popover>
</template>
