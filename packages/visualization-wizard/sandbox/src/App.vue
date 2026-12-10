<script setup lang="ts">
import { ref } from "vue";
import { useColorMode } from "@vueuse/core";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  LucideIcons,
} from "@georobotix/vue";
// Import wizard components from "@/..." here as they are built.

const name = ref("");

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
</script>

<template>
  <main class="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 p-8">
    <header class="flex items-center gap-3">
      <h1 class="text-2xl font-semibold">Visualization Wizard Sandbox</h1>
      <Badge>dev</Badge>
      <Button variant="outline" class="ml-auto" @click="changeTheme">
        <LucideIcons.Moon v-if="mode === 'dark'" />
        <LucideIcons.Sun v-else />
        {{ mode === "dark" ? "Dark" : "Light" }} Mode
      </Button>
    </header>

    <Card>
      <CardHeader>
        <CardTitle>Wizard playground</CardTitle>
        <CardDescription>
          Render wizard components here to try out their UI and behavior.
        </CardDescription>
      </CardHeader>
      <CardContent class="flex flex-col gap-4">
        <div class="flex flex-col gap-2">
          <Label for="sandbox-name">Visualization name</Label>
          <Input id="sandbox-name" v-model="name" placeholder="My visualization" />
        </div>
        <div class="flex gap-2">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
        </div>
      </CardContent>
    </Card>
  </main>
</template>
