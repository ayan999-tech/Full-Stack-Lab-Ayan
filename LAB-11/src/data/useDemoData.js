import { useSyncExternalStore } from "react";
import {
  getDemoServerSnapshot,
  getDemoSnapshot,
  subscribeDemoData,
} from "./localRepository.js";

export function useDemoData() {
  return useSyncExternalStore(
    subscribeDemoData,
    getDemoSnapshot,
    getDemoServerSnapshot,
  );
}
