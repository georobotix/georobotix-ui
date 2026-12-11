<script setup lang="ts">
// "Configure View" step: the visualization's name, then the static options of each of its views.
// Views are kept in the vizwiz store, one per view of the chosen visualization, in its order.
// A visualization with several views shows one tab per view.
import { computed, ref } from "vue";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TextControl,
  TooltipProvider,
} from "@georobotix/vue";
import { useComponentValidation } from "@/composables/useComponentValidation";
import { useVisualizationRegistry } from "@/composables/useVisualizationRegistry";
import { useVizWizStore } from "@/stores/vizwiz.store";
import CustomizeForm from "../customize/CustomizeForm.vue";
import type { WizardStepEmits } from "../types";

const emit = defineEmits<WizardStepEmits>();

const vizwizStore = useVizWizStore();
const registry = useVisualizationRegistry();

const name = computed({
  get: () => vizwizStore.name,
  set: (val: string) => vizwizStore.setName(val),
});
const nameMissing = computed(() => !name.value.trim());

// Each view config with its descriptor. A view the registry does not know is left out.
const views = computed(() =>
  vizwizStore.views.flatMap((config) => {
    const descriptor = registry.getView(config.view);
    return descriptor ? [{ config, descriptor }] : [];
  }),
);

const tab = ref(vizwizStore.views[0]?.view ?? "");

const tabTrigger =
  "h-12 flex-none rounded-none border-0 border-b-2 border-transparent px-4 text-muted-foreground data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none dark:text-muted-foreground dark:data-[state=active]:border-primary dark:data-[state=active]:bg-transparent dark:data-[state=active]:text-primary";
const sectionLabel = "text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase";

// Every view option has a default, so only the name can be missing.
const isValid = computed(() => !nameMissing.value);
useComponentValidation(isValid, emit);
</script>

<template>
  <TooltipProvider>
    <div class="flex flex-col gap-6">
      <TextControl
        v-model="name"
        label="Visualization Name"
        placeholder="Name this visualization"
        :invalid="nameMissing"
        error="Every visualization needs a name"
      />

      <!-- One view: its options under a heading -->
      <section v-if="views.length === 1" class="flex flex-col gap-4">
        <p :class="sectionLabel">{{ views[0]!.descriptor.label }} view options</p>
        <CustomizeForm :entries="views[0]!.descriptor.customize" :values="views[0]!.config.customize" />
        <p v-if="!views[0]!.descriptor.customize.length" class="text-sm text-muted-foreground">
          This view has no options.
        </p>
      </section>

      <!-- Several views: one tab each -->
      <Tabs v-else-if="views.length > 1" v-model="tab" class="gap-0">
        <TabsList class="h-auto w-full justify-start rounded-none border-b bg-transparent p-0">
          <TabsTrigger v-for="view in views" :key="view.config.view" :value="view.config.view" :class="tabTrigger">
            <component :is="view.descriptor.icon" class="size-4" />
            {{ view.descriptor.label }}
          </TabsTrigger>
        </TabsList>
        <TabsContent v-for="view in views" :key="view.config.view" :value="view.config.view" class="pt-4">
          <CustomizeForm :entries="view.descriptor.customize" :values="view.config.customize" />
          <p v-if="!view.descriptor.customize.length" class="text-sm text-muted-foreground">
            This view has no options.
          </p>
        </TabsContent>
      </Tabs>
    </div>
  </TooltipProvider>
</template>
