// The app emits a DOM event for every agent interaction. forwardAgentEventsToPendo() sends them on to pendo.trackAgent.
export type AgentEventType = "prompt" | "agent_response" | "user_reaction";
export type AgentEvent = {
  type: AgentEventType; agentKey: string; conversationId: string; messageId: string; content: string;
  modelUsed?: string; suggestedPrompt?: boolean;
};

export function emitAgentEvent(e: AgentEvent) {
  window.dispatchEvent(new CustomEvent<AgentEvent>("nw:agent", { detail: e }));
}
export const uid = (p: string) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// Pendo agent IDs. Industry app agents have keys like "vertical:agent" and share one ID.
const AGENT_IDS: Record<string, string> = {
  copilot: "3E2mQVBzh5qycxVnSHzIVNbn2Rc", reserve: "J7s_bkHrU0fvb_X1MqZokwaSzDU", intake: "PzWshs3Sh-LFZqiKWjMARxfPZMs",
  sentinel: "ISLTCrXSG6w-QCcKA5BPjdv3bi0", coverage: "l4DIVkpsPPYR5cQcPfi5zkTaJzk", dispatch: "s-QyzjKKVp4fZAIC6YEilwfzcG8",
};
const INDUSTRY_AGENT_ID = "UImVrkU4AsKOd-5RmEG4LOykfV8";
const REACTIONS = ["positive", "negative", "mixed", "undo", "retry"];

export function forwardAgentEventsToPendo() {
  window.addEventListener("nw:agent", (ev) => {
    const e = (ev as CustomEvent<AgentEvent>).detail;
    const agentId = AGENT_IDS[e.agentKey] || (e.agentKey.includes(":") ? INDUSTRY_AGENT_ID : undefined);
    // Clearing a thumb emits "unreact", which is not a trackAgent reaction, so it is not forwarded.
    if (!agentId || (e.type === "user_reaction" && !REACTIONS.includes(e.content))) return;
    const meta = { agentId, conversationId: e.conversationId, messageId: e.messageId, content: e.content };
    if (e.type === "prompt") pendo.trackAgent("prompt", { ...meta, suggestedPrompt: !!e.suggestedPrompt, fileUploaded: false });
    else if (e.type === "agent_response") pendo.trackAgent("agent_response", { ...meta, ...(e.modelUsed && { modelUsed: e.modelUsed }) });
    else pendo.trackAgent("user_reaction", meta);
  });
}
