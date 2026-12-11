<script setup lang="ts">
import { ref } from "vue";
import { useColorMode } from "@vueuse/core";
import { Badge, Button, LucideIcons } from "@georobotix/vue";
import VisualizationWizard from "@/wizard/VisualizationWizard.vue";
import type { WizardMode } from "@/wizard/types";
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
const lastEvent = ref("");

function toggleWizardMode() {
  wizardMode.value = wizardMode.value === "create" ? "edit" : "create";
}
</script>

<template>
  <main class="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 p-8">
    <header class="flex items-center gap-3">
      <h1 class="text-2xl font-semibold">Visualization Wizard Sandbox</h1>
      <Badge>dev</Badge>
      <div class="ml-auto flex gap-2">
        <Button variant="outline" @click="toggleWizardMode">
          <LucideIcons.Pencil v-if="wizardMode === 'edit'" />
          <LucideIcons.Plus v-else />
          {{ wizardMode === "create" ? "Create" : "Edit" }} Mode
        </Button>
        <Button variant="outline" @click="changeTheme">
          <LucideIcons.Moon v-if="mode === 'dark'" />
          <LucideIcons.Sun v-else />
          {{ mode === "dark" ? "Dark" : "Light" }} Mode
        </Button>
      </div>
    </header>

    <VisualizationWizard
      :key="wizardMode"
      :mode="wizardMode"
      :nodes="nodes"
      @submit="lastEvent = `submit at ${new Date().toLocaleTimeString()}`"
    />

    <p v-if="lastEvent" class="text-sm text-muted-foreground">Last event: {{ lastEvent }}</p>
  </main>
</template>
