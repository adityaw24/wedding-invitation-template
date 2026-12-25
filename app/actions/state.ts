export type ActionState = { status: "idle" | "success" | "error"; message: string };
export const idle: ActionState = { status: "idle", message: "" };
export const fail = (message: string): ActionState => ({ status: "error", message });
export const done = (message: string): ActionState => ({ status: "success", message });
