import { AgentTeam } from "./team.js";

function teamStub(env) {
  const id = env.AGENT_TEAM.idFromName("nitto1320-native-android");
  return env.AGENT_TEAM.get(id);
}

export default {
  async fetch(request, env) {
    return teamStub(env).fetch(request);
  },

  async scheduled(controller, env, ctx) {
    // Keep the native-port queue alive even when no human is watching it.
    // The five-minute trigger is deliberately small: it only replenishes work;
    // actual coding agents can claim/complete tasks independently.
    ctx.waitUntil(
      teamStub(env).fetch(
        new Request("https://nitto1320-agents/replenish", { method: "POST" })
      )
    );
  },
};

export { AgentTeam } from "./team.js";
