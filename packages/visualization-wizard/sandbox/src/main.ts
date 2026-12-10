import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import { seedMockData } from "./mockData";
import "./style.css";

const app = createApp(App);
app.use(createPinia());
seedMockData();
app.mount("#app");
