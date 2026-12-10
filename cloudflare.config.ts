import { defineConfig, bindings, exports } from "cf/config";

export default defineConfig({
  worker: {
    name: "choi-arcade",
    compatibilityDate: "2026-11-27",
    entrypoint: "./src/worker.js",
    observability: { enabled: true },
    assets: {
      notFoundHandling: "404-page",
      runWorkerFirst: ["/api/*"],
    },
    exports: {
      Arena: exports.durableObject({ storage: "sqlite" }),
      Hall: exports.durableObject({ storage: "sqlite" }),
    },
    env: {
      ARENA: bindings.durableObject({ worker: "choi-arcade", exportName: "Arena" }),
      HALL: bindings.durableObject({ worker: "choi-arcade", exportName: "Hall" }),
      DB: bindings.d1({ id: "289fc443-7fc8-4a99-9a85-a820d3601dca", name: "choi-arcade-db" }),
      // 우아한남매 공부방과 같이 쓰는 포인트 통장
      POINTS: bindings.d1({ id: "ce0e164f-ce79-45ce-aa33-406eec20c977", name: "wooahmj-db" }),
    },
  },
});
