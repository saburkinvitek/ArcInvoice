"use client";

import { useEffect, useState } from "react";
import { LockKeyhole, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";

type SessionState = {
  admin: boolean;
  configured: boolean;
};

export function AdminLoginForm() {
  const [session, setSession] = useState<SessionState>({
    admin: false,
    configured: true,
  });
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    fetch("/api/admin/session", { cache: "no-store" })
      .then((response) => response.json() as Promise<SessionState>)
      .then((data) => {
        if (active) setSession(data);
      })
      .catch(() => {
        if (active) setMessage("Could not read admin session.");
      });

    return () => {
      active = false;
    };
  }, []);

  const login = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await response.json() as { error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Admin login failed.");
      }

      setSession({ admin: true, configured: true });
      setPassword("");
      setMessage("Admin session active.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Admin login failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const logout = async () => {
    setIsSubmitting(true);
    setMessage("");

    try {
      await fetch("/api/admin/session", { method: "DELETE" });
      setSession((current) => ({ ...current, admin: false }));
      setMessage("Admin session ended.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!session.configured) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
        Admin password is not configured on this deployment. Set
        <span className="font-mono"> ARCINVOICE_ADMIN_PASSWORD </span>
        and restart the app.
      </div>
    );
  }

  if (session.admin) {
    return (
      <div className="space-y-4 rounded-lg border border-emerald-100 bg-emerald-50/70 p-5">
        <div className="flex items-start gap-3">
          <span className="rounded-md border border-emerald-100 bg-white p-2 text-emerald-700">
            <LockKeyhole size={18} aria-hidden />
          </span>
          <div>
            <p className="font-semibold text-slate-950">Admin session active</p>
            <p className="mt-1 text-sm text-slate-600">
              You can approve invoices, reopen reviews, settle payments, and reset demo data.
            </p>
          </div>
        </div>
        <Button variant="secondary" onClick={logout} disabled={isSubmitting}>
          <LogOut size={18} aria-hidden />
          Log out
        </Button>
        {message ? <p className="text-sm text-emerald-800">{message}</p> : null}
      </div>
    );
  }

  return (
    <form className="space-y-4 rounded-lg border border-sky-100 bg-white p-5 shadow-sm" onSubmit={login}>
      <div>
        <Label htmlFor="adminPassword">Admin password</Label>
        <Input
          id="adminPassword"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2"
          autoComplete="current-password"
          required
        />
      </div>
      <Button type="submit" disabled={isSubmitting}>
        <LockKeyhole size={18} aria-hidden />
        {isSubmitting ? "Signing in..." : "Sign in"}
      </Button>
      {message ? <p className="text-sm text-amber-700">{message}</p> : null}
    </form>
  );
}
