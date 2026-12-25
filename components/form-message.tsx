import type { ActionState } from "@/app/actions/state";

export function FormMessage({ state }: { state: ActionState }) {
  return (
    <p
      role="status"
      className={`empty:hidden ${state.status === "error" ? "font-medium text-[#a3161f]" : "text-burgundy"}`}
    >
      {state.message}
    </p>
  );
}
