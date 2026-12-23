"use client"

import { useEffect, useEffectEvent, useState, useTransition } from "react"
import { useRouter } from "next/navigation"

import { IGNORE_VISITS_KEY } from "@/config/visits"

import { unlock } from "./actions"

export function UnlockForm() {
  const router = useRouter()
  const [failed, setFailed] = useState(false)
  const [pending, startTransition] = useTransition()

  function submit(key: string) {
    startTransition(async () => {
      const ok = await unlock(key)
      setFailed(!ok)
      // Whoever opens the panel is the owner: stop counting this browser.
      if (ok) {
        localStorage.setItem(IGNORE_VISITS_KEY, "1")
        // Takes the key out of the address bar.
        router.replace("/visitas")
      }
    })
  }

  // The key travels after the "#", which browsers never send to the server.
  const submitFromLink = useEffectEvent(() => {
    const key = location.hash.slice(1)
    if (key) submit(key)
  })
  useEffect(() => submitFromLink(), [])

  return (
    <form action={(data) => submit(String(data.get("key") ?? "").trim())}>
      <label htmlFor="key" className="font-pixel text-sm uppercase">
        Chave de acesso
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="key"
          name="key"
          type="password"
          required
          autoComplete="current-password"
          aria-describedby={failed ? "key-error" : undefined}
          className="min-w-0 flex-1 border-2 border-frame bg-background px-3 py-2 text-base"
        />
        <button
          disabled={pending}
          className="border-2 border-frame px-4 font-pixel text-sm uppercase hover:text-game disabled:opacity-60"
        >
          {pending ? "Abrindo" : "Entrar"}
        </button>
      </div>
      {failed && (
        <p id="key-error" role="alert" className="mt-2 text-sm">
          Chave errada. Confira o link e tente de novo.
        </p>
      )}
    </form>
  )
}
