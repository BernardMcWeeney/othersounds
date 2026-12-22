import { bindings, defineConfig, exports, triggers } from "cf/config";

const name = "othersounds-v2";

export default defineConfig({
  worker: {
    name,
    compatibilityDate: "2026-12-17",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./src/worker.ts",
    domains: ["othersounds.ie"],
    workersDev: false,
    previewUrls: false,
    observability: {
      enabled: true,
      redactQueryString: true,
      traces: { enabled: true, headSamplingRate: 0.05 },
    },
    triggers: [triggers.scheduled({ schedule: "* * * * *" })],
    env: {
      DB: bindings.d1({ name, id: "12f432a3-81dd-4cb9-9f09-72a404056e09" }),
      SESSION: bindings.kv({ id: "b63604efc361429ab4b739fff1a880c9" }),
      OTHERSOUNDS_SETUP_KEY: bindings.secret(),
      EMDASH_ENCRYPTION_KEY: bindings.secret(),
      MEDIA: bindings.r2({ name: name + "-media" }),
      EMDASH_ROOMS: bindings.durableObject({ worker: name, exportName: "EmDashRoom" }),
    },
    exports: {
      EmDashRoom: exports.durableObject({ storage: "sqlite" }),
    },
  },
});
