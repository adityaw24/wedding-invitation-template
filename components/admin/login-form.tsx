"use client";

import { ArrowRight, LoaderCircle } from "lucide-react";
import { useActionState } from "react";
import { login } from "@/app/actions/auth";
import { idle } from "@/app/actions/state";
import { FormMessage } from "../form-message";
import { PasswordInput } from "./password-input";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, idle);

  return (
    <form action={action} className="space-y-5">
      <PasswordInput name="password" label="Password" autoComplete="current-password" />
      <button disabled={pending} className="btn btn-solid min-h-13 w-full">
        {pending ? "Memeriksa…" : "Masuk"}
        {pending ? (
          <LoaderCircle aria-hidden className="size-5 animate-spin" />
        ) : (
          <ArrowRight aria-hidden className="size-5" />
        )}
      </button>
      <FormMessage state={state} />
    </form>
  );
}
