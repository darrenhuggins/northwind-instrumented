import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useVertical } from "./vertical";

export type User = { id: string; name: string; role: string; region: string; team: string };
export const PERSONAS: User[] = [
  { id: "u-adjuster", name: "Jordan Reyes", role: "Claims Adjuster", region: "East", team: "Auto Claims" },
  { id: "u-manager", name: "Priya Patel", role: "Claims Manager", region: "South", team: "Property Claims" },
  { id: "u-siu", name: "Mara Quist", role: "SIU Analyst", region: "Central", team: "Special Investigations" },
  { id: "u-finance", name: "Marcus Dalton", role: "Finance", region: "West", team: "Claims Finance" },
  { id: "u-admin", name: "Lena Fischer", role: "Administrator", region: "East", team: "Platform" },
];
const KEY = "nw.user";
// Set by signIn so the identify effect sends "Persona signed in" once, after the visitor is identified (not on session restore).
let pendingSignIn = false;
const Ctx = createContext<{ user: User | null; signIn: (u: User) => void; signOut: () => void }>({ user: null, signIn() {}, signOut() {} });

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; } });
  const { vkey } = useVertical();
  const signIn = (u: User) => { try { localStorage.setItem(KEY, JSON.stringify(u)); } catch { /* ignore */ } pendingSignIn = true; setUser(u); };
  const signOut = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } pendo.clearSession?.(); setUser(null); };
  // The snippet stub has no clearSession, so the optional call keeps sign-out working if the agent never loaded.
  // Identify on sign-in and when a saved session is restored from localStorage.
  useEffect(() => {
    if (!user) return;
    pendo.identify({ visitor: { id: user.id, full_name: user.name, role: user.role, region: user.region, team: user.team } });
    // Track event: a persona session starts and the visitor is identified.
    if (pendingSignIn) { pendingSignIn = false; pendo.track("Persona signed in", { role: user.role, region: user.region, team: user.team, industry: vkey || "unknown" }); }
  }, [user]);
  return <Ctx.Provider value={{ user, signIn, signOut }}>{children}</Ctx.Provider>;
}
export const useUser = () => useContext(Ctx);
