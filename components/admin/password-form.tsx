"use client";

import { KeyRound, LoaderCircle } from "lucide-react";
import { useActionState, useState } from "react";
import { changePassword } from "@/app/actions/auth";
import { idle, type ActionState } from "@/app/actions/state";
import { FormMessage } from "../form-message";
import { PasswordInput } from "./password-input";

const empty = { current: "", next: "", repeat: "" };

export function PasswordForm() {
  // Controlled, so a rejected attempt does not wipe all three fields.
  const [values, setValues] = useState(empty);
  const [state, action, pending] = useActionState(async (prev: ActionState, data: FormData) => {
    const result = await changePassword(prev, data);
    if (result.status === "success") setValues(empty);
    return result;
  }, idle);

  const field = (name: keyof typeof empty) => ({
    name,
    value: values[name],
    onChange: (event: { target: { value: string } }) =>
      setValues({ ...values, [name]: event.target.value }),
  });

  return (
    <form
      action={action}
      className="space-y-5 rounded-2xl border border-line bg-paper p-5 sm:p-8"
    >
      <PasswordInput {...field("current")} label="Password sekarang" autoComplete="current-password" />
      <PasswordInput
        {...field("next")}
        label="Password baru"
        hint="Minimal 10 karakter."
        minLength={10}
        maxLength={200}
        autoComplete="new-password"
      />
      <PasswordInput {...field("repeat")} label="Ulangi password baru" autoComplete="new-password" />
      <FormMessage state={state} />
      <button disabled={pending} className="btn btn-solid min-h-13 w-full">
        {pending ? (
          <LoaderCircle aria-hidden className="size-5 animate-spin" />
        ) : (
          <KeyRound aria-hidden className="size-5" />
        )}
        {pending ? "Menyimpan…" : "Ganti password"}
      </button>
    </form>
  );
}
