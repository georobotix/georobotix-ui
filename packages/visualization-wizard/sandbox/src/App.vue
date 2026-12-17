<script setup lang="ts">
import { computed, ref } from "vue";
import { useClipboard, useColorMode, useLocalStorage } from "@vueuse/core";
import { Badge, Button, LucideIcons } from "@georobotix/vue";
import VisualizationWizard from "@/wizard/VisualizationWizard.vue";
import { useVizWizStore } from "@/stores/vizwiz.store";
import type { IconOption, WizardMode } from "@/wizard/types";
import type { VisualizationConfig } from "@georobotix/visualizations";
import {IOSHNode} from "@/services/osh-connection.service";

// Test node
const nodes: IOSHNode[] = [
  {
    uuid: '1',
    name: 'api.georobotix.io',
    host: 'api.georobotix.io',
    port: 443,
    apiRoot: 'ogc/t18/api',
    username: 'admin',
    password: 'admin@t18',
    tls: true,
  }
]

// Test icons, as an app would give them from its own icon library. The previews are inline SVGs;
// the asset IDs are what an app's adapter would turn into URLs.
function svgPreview(shape: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#3b82f6">${shape}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
const icons: IconOption[] = [
  { value: { kind: "asset", assetId: "markers/circle.svg", format: "svg" }, label: "Circle", group: "Markers", previewUrl: svgPreview('<circle cx="12" cy="12" r="9"/>') },
  { value: { kind: "asset", assetId: "markers/square.svg", format: "svg" }, label: "Square", group: "Markers", previewUrl: svgPreview('<rect x="4" y="4" width="16" height="16" rx="2"/>') },
  { value: { kind: "asset", assetId: "markers/arrow.png", format: "png" }, label: "Arrow", group: "Markers", previewUrl: svgPreview('<path d="M12 2 20 20 12 16 4 20z"/>') },
  { value: { kind: "asset", assetId: "vehicles/quadcopter.png", format: "png" }, label: "Quadcopter", group: "Vehicles", previewUrl: svgPreview('<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><rect x="9" y="9" width="6" height="6"/>') },
  { value: { kind: "asset", assetId: "models/truck.glb", format: "glb" }, label: "Truck (3D)", group: "Models" },
  { value: { kind: "asset", assetId: "vehicles/broken.png", format: "png" }, label: "Broken preview", group: "Vehicles", previewUrl: "/does-not-exist.png" },
];

// Toggles the "dark" class on <html>, which switches the theme tokens to their dark values.
const mode = useColorMode({
  attribute: "class",
  modes: {
    light: "",
    dark: "dark",
  },
});

function changeTheme() {
  mode.value = mode.value === "dark" ? "light" : "dark";
}

const wizardMode = ref<WizardMode>("create");

// The last visualization the wizard built, shown below it. Edit mode edits it.
const output = ref<{ config: VisualizationConfig; at: string } | null>(null);
const outputJson = computed(() => (output.value ? JSON.stringify(output.value.config, null, 2) : ""));
const { copy: copyOutput, copied: outputCopied } = useClipboard({ copiedDuring: 1500 });

// Raised each time edit mode is entered, so the wizard restarts from the latest output.
// Submitting an edit only replaces the output, so the wizard keeps its place.
const editSession = ref(0);
const wizardKey = computed(() => (wizardMode.value === "edit" ? `edit-${editSession.value}` : "create"));

function onSubmit(config: VisualizationConfig) {
  output.value = { config, at: new Date().toLocaleTimeString() };
}

/** Opens the last output in the wizard in edit mode. Needs a visualization built first. */
function editOutput() {
  if (!output.value) return;
  editSession.value++;
  wizardMode.value = "edit";
}

function toggleWizardMode() {
  if (wizardMode.value === "edit") wizardMode.value = "create";
  else editOutput();
}

/** Clears the output. Edit mode has nothing left to edit, so it goes back to create mode. */
function clearOutput() {
  output.value = null;
  wizardMode.value = "create";
}

// Live view of the wizard's store, for testing. It is the same store instance the wizard uses.
// Whether the panel is open is kept in localStorage, so it survives reloads.
const vizwizStore = useVizWizStore();
const showStore = useLocalStorage("vizwiz-sandbox:show-store", true);
const storeJson = computed(() => JSON.stringify(vizwizStore.$state, null, 2));
const { copy, copied } = useClipboard({ copiedDuring: 1500 });
</script>

<template>
  <main
    class="mx-auto flex min-h-screen flex-col gap-6 p-8"
    :class="showStore ? 'max-w-7xl' : 'max-w-4xl'"
  >
    <header class="flex items-center gap-3">
      <h1 class="text-2xl font-semibold">Visualization Wizard Sandbox</h1>
      <Badge>dev</Badge>
      <div class="ml-auto flex gap-2">
        <Button variant="outline" :aria-pressed="showStore" @click="showStore = !showStore">
          <LucideIcons.PanelRightClose v-if="showStore" />
          <LucideIcons.PanelRightOpen v-else />
          {{ showStore ? "Hide" : "Show" }} Store
        </Button>
        <!-- The span keeps the tooltip working while the button is disabled. -->
        <span :title="output ? undefined : 'Create a visualization first'">
          <Button variant="outline" :disabled="!output && wizardMode === 'create'" @click="toggleWizardMode">
            <LucideIcons.Pencil v-if="wizardMode === 'edit'" />
            <LucideIcons.Plus v-else />
            {{ wizardMode === "create" ? "Create" : "Edit" }} Mode
          </Button>
        </span>
        <Button variant="outline" @click="changeTheme">
          <LucideIcons.Moon v-if="mode === 'dark'" />
          <LucideIcons.Sun v-else />
          {{ mode === "dark" ? "Dark" : "Light" }} Mode
        </Button>
      </div>
    </header>

    <div class="grid items-start gap-6" :class="showStore ? 'lg:grid-cols-[minmax(0,1fr)_24rem]' : ''">
      <div class="flex min-w-0 flex-col gap-6">
        <VisualizationWizard
          :key="wizardKey"
          :mode="wizardMode"
          :visualization="wizardMode === 'edit' ? output?.config : undefined"
          :nodes="nodes"
          :icons="icons"
          @submit="onSubmit"
        />

        <!-- Output: the visualization the wizard emitted on its last submit -->
        <section class="flex flex-col overflow-hidden rounded-xl border bg-card">
          <div class="flex items-center gap-2 border-b px-4 py-2">
            <span class="text-sm font-semibold">Output</span>
            <code class="text-xs text-muted-foreground">VisualizationConfig</code>
            <span v-if="output" class="text-xs text-muted-foreground">· built {{ output.at }}</span>
            <div v-if="output" class="ml-auto flex gap-1">
              <Button variant="ghost" size="sm" @click="editOutput">
                <LucideIcons.Pencil />
                Edit
              </Button>
              <Button variant="ghost" size="sm" @click="copyOutput(outputJson)">
                <LucideIcons.Check v-if="outputCopied" />
                <LucideIcons.Copy v-else />
                {{ outputCopied ? "Copied" : "Copy" }}
              </Button>
              <Button variant="ghost" size="sm" @click="clearOutput">
                <LucideIcons.X />
                Clear
              </Button>
            </div>
          </div>
          <pre v-if="output" class="max-h-[40rem] overflow-auto p-4 font-mono text-xs leading-relaxed">{{ outputJson }}</pre>
          <p v-else class="p-4 text-sm text-muted-foreground">Submit the wizard to see what it outputs here.</p>
        </section>
      </div>

      <!-- Store panel: stays in view while the page scrolls -->
      <aside
        v-if="showStore"
        class="flex max-h-[calc(100vh-4rem)] flex-col overflow-hidden rounded-xl border bg-card lg:sticky lg:top-8"
      >
        <div class="flex items-center gap-2 border-b px-4 py-2">
          <span class="text-sm font-semibold">Store</span>
          <code class="text-xs text-muted-foreground">vizwiz</code>
          <div class="ml-auto flex gap-1">
            <Button variant="ghost" size="sm" @click="copy(storeJson)">
              <LucideIcons.Check v-if="copied" />
              <LucideIcons.Copy v-else />
              {{ copied ? "Copied" : "Copy" }}
            </Button>
            <Button variant="ghost" size="sm" @click="vizwizStore.reset()">
              <LucideIcons.RotateCcw />
              Reset
            </Button>
          </div>
        </div>
        <pre class="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed">{{ storeJson }}</pre>
      </aside>
    </div>
  </main>
</template>
