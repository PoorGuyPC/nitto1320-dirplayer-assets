/**
 * NITTO 1320 — NATIVE ANDROID PORT AGENT TEAM
 * Mandate: True native Android game. No WebView. No Winlator. No "can't".
 */

const MANDATE = {
  goal: "Ship a true native Android APK of Nitto 1320 Challenge that plays start-to-finish",
  forbidden: [
    "WebView-only",
    "Winlator",
    "Wine",
    "Box86",
    "declare impossible",
    "stop on missing API",
  ],
  required: [
    "Kotlin/C++ game loop",
    "extracted assets",
    "reimplemented race logic",
    "touch/gamepad controls",
    "audio",
    "full session verification",
  ],
  mindset:
    "NO PROBLEMS ONLY SOLUTIONS. Aggressive. Persistent. Iterate until playable.",
};

export class AgentTeam {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.sql = state.storage.sql;
  }

  async ensureSchema() {
    this.sql.exec(
      `CREATE TABLE IF NOT EXISTS memory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        agent TEXT NOT NULL,
        kind TEXT NOT NULL,
        content TEXT NOT NULL,
        ts INTEGER NOT NULL
      )`
    );
    this.sql.exec(
      `CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        agent TEXT NOT NULL,
        title TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'open',
        detail TEXT,
        result TEXT,
        ts INTEGER NOT NULL
      )`
    );
    this.sql.exec(
      `CREATE TABLE IF NOT EXISTS decisions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        decision TEXT NOT NULL,
        rationale TEXT,
        ts INTEGER NOT NULL
      )`
    );
  }

  remember(agent, kind, content) {
    this.sql.exec(
      "INSERT INTO memory (agent, kind, content, ts) VALUES (?, ?, ?, ?)",
      agent,
      kind,
      typeof content === "string" ? content : JSON.stringify(content),
      Date.now()
    );
  }

  addTask(agent, title, detail) {
    this.sql.exec(
      "INSERT INTO tasks (agent, title, status, detail, ts) VALUES (?, ?, ?, ?, ?)",
      agent,
      title,
      "open",
      detail || "",
      Date.now()
    );
  }

  decide(decision, rationale) {
    this.sql.exec(
      "INSERT INTO decisions (decision, rationale, ts) VALUES (?, ?, ?)",
      decision,
      rationale || "",
      Date.now()
    );
  }

  snapshot() {
    const memory = [
      ...this.sql.exec(
        "SELECT agent, kind, content, ts FROM memory ORDER BY id DESC LIMIT 50"
      ),
    ].map((r) => ({
      agent: r.agent,
      kind: r.kind,
      content: r.content,
      ts: r.ts,
    }));
    const tasks = [
      ...this.sql.exec(
        "SELECT id, agent, title, status, detail, result, ts FROM tasks ORDER BY id DESC LIMIT 40"
      ),
    ].map((r) => ({
      id: r.id,
      agent: r.agent,
      title: r.title,
      status: r.status,
      detail: r.detail,
      result: r.result,
      ts: r.ts,
    }));
    const decisions = [
      ...this.sql.exec(
        "SELECT decision, rationale, ts FROM decisions ORDER BY id DESC LIMIT 20"
      ),
    ].map((r) => ({
      decision: r.decision,
      rationale: r.rationale,
      ts: r.ts,
    }));
    return { mandate: MANDATE, memory, tasks, decisions, ts: Date.now() };
  }

  bootstrap() {
    this.decide(
      "NATIVE ANDROID PORT IS THE MISSION",
      "WebView/DirPlayer is parallel experimental only. Deliverable is a real Android app: Kotlin + optional NDK. Reimplement game logic from reverse-engineered Director movie. Not an emulator."
    );
    this.remember("orchestrator", "mission", MANDATE);
    this.remember("orchestrator", "source", {
      dcr: "1320v152S.dcr 5.3MB",
      xtras: [
        "Flash Asset",
        "NetLingo",
        "FileIo",
        "DirectSound",
        "MacroMix",
        "Sound Control",
        "INetURL",
        "MD5Hashing",
        "AppSafe",
        "SWADCmpr",
        "NetFile",
      ],
      parallel_web: "https://nitto1320-dirplayer.matthickman28.workers.dev/",
      applicationName_blocker:
        "DirPlayer Lingo gap — native path does not depend on it",
    });

    const seeds = [
      ["reverse_engineer", "Map full DCR structure", "Chunk map: Lscr, Lnam, CAST, BITD, score, sounds, Xtra refs. Document every resource type and count."],
      ["reverse_engineer", "Identify game systems", "Menus, car select, track load, physics, timing, AI, HUD, win/lose. Write system diagram."],
      ["lingo_analyst", "Decompile all Lingo scripts", "ProjectorRays or equivalent. Handlers: prepareMovie, startMovie, enterFrame, input, race loop."],
      ["lingo_analyst", "Catalog symbols and globals", "Every global, property, external call. Feed implementer a symbol table."],
      ["asset_pipeline", "Extract and convert all art", "Bitmaps/sprites/palettes to PNG/WebP. Android asset pack structure."],
      ["asset_pipeline", "Extract and convert audio", "Sounds to OGG. Map to SoundPool/ExoPlayer with cue points."],
      ["android_architect", "Choose engine stack", "Kotlin + OpenGL ES or LibGDX. Must hit race feel and touch steering. Decision locked with rationale."],
      ["android_architect", "Define module map", "app | core-game | assets | input | audio | ui. Zero WebView modules."],
      ["implementer", "Scaffold native Android project", "Game Activity, SurfaceView/GLSurfaceView, asset load, 60fps render loop skeleton."],
      ["implementer", "Port vertical slice", "Boot to title to one interactive control. Prove pipeline before full race."],
      ["qa_tester", "Define acceptance tests", "Cold start, title visible, steering latency measured, one full race no crash."],
      ["qa_tester", "Reject emulator shortcuts", "WebView or Winlator PRs are automatic reject. Native only."],
    ];
    for (const [a, t, d] of seeds) this.addTask(a, t, d);
    this.remember("orchestrator", "status", "Team live. Aggressive native-Android mandate active.");
  }

  async fetch(request) {
    await this.ensureSchema();
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/status" || path === "/") {
      let snap = this.snapshot();
      if (snap.tasks.length === 0) {
        this.bootstrap();
        snap = this.snapshot();
      }
      return Response.json(snap);
    }

    if (path === "/bootstrap" && request.method === "POST") {
      this.bootstrap();
      return Response.json({ ok: true, snapshot: this.snapshot() });
    }

    if (path === "/memory" && request.method === "POST") {
      const body = await request.json();
      this.remember(body.agent || "orchestrator", body.kind || "note", body.content ?? body);
      return Response.json({ ok: true });
    }

    if (path === "/task" && request.method === "POST") {
      const body = await request.json();
      this.addTask(body.agent || "orchestrator", body.title || "untitled", body.detail || "");
      return Response.json({ ok: true, snapshot: this.snapshot() });
    }

    if (path === "/decide" && request.method === "POST") {
      const body = await request.json();
      this.decide(body.decision, body.rationale);
      return Response.json({ ok: true });
    }

    if (path === "/complete" && request.method === "POST") {
      const body = await request.json();
      if (body.id != null) {
        this.sql.exec("UPDATE tasks SET status = 'done', result = ? WHERE id = ?", body.result || "done", body.id);
      }
      return Response.json({ ok: true, snapshot: this.snapshot() });
    }

    if (path === "/mandate") return Response.json(MANDATE);

    return Response.json({
      service: "nitto1320-android-agents",
      endpoints: ["GET /status", "POST /bootstrap", "POST /memory", "POST /task", "POST /decide", "POST /complete", "GET /mandate"],
      goal: MANDATE.goal,
    });
  }
}

export default {
  async fetch(request, env) {
    const id = env.AGENT_TEAM.idFromName("nitto1320-native-android");
    const stub = env.AGENT_TEAM.get(id);
    return stub.fetch(request);
  },
};
