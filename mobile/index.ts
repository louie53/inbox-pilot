import "expo-sqlite/localStorage/install"; // gives the app localStorage, like a browser has
import { registerRootComponent } from "expo";
import { App } from "./src/App";

registerRootComponent(App);
