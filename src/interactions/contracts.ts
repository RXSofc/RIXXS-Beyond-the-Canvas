import type { LocationId, Vec3 } from "@/types/experience";

/**
 * Interactive objects reveal portfolio information. The contract is
 * fixed now; raycasting, proximity prompts, and panels arrive with
 * The Awakening so the foundation does not fake interactions.
 */
export interface Interactable {
  id: string;
  location: LocationId;
  title: string;
  position: Vec3;
  /** Distance at which the prompt becomes available in Free Roam. */
  activationRadius: number;
  /** Key into the portfolio data that the panel will render. */
  contentKey: string;
  /** Prompt verb shown to the visitor, e.g. "INSPECT" / "DISCOVER". */
  prompt: string;
}
