import { onRequestPost as __api_rewrite_ts_onRequestPost } from "/Users/dragon/Documents/AIWeb/code/ai-tools/functions/api/rewrite.ts"
import { onRequestPost as __api_transcribe_ts_onRequestPost } from "/Users/dragon/Documents/AIWeb/code/ai-tools/functions/api/transcribe.ts"
import { onRequest as __api_rewrite_ts_onRequest } from "/Users/dragon/Documents/AIWeb/code/ai-tools/functions/api/rewrite.ts"
import { onRequest as __api_transcribe_ts_onRequest } from "/Users/dragon/Documents/AIWeb/code/ai-tools/functions/api/transcribe.ts"
import { onRequest as __googleb81d54863f46ca2a_html_js_onRequest } from "/Users/dragon/Documents/AIWeb/code/ai-tools/functions/googleb81d54863f46ca2a.html.js"

export const routes = [
    {
      routePath: "/api/rewrite",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_rewrite_ts_onRequestPost],
    },
  {
      routePath: "/api/transcribe",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_transcribe_ts_onRequestPost],
    },
  {
      routePath: "/api/rewrite",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_rewrite_ts_onRequest],
    },
  {
      routePath: "/api/transcribe",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_transcribe_ts_onRequest],
    },
  {
      routePath: "/googleb81d54863f46ca2a.html",
      mountPath: "/",
      method: "",
      middlewares: [],
      modules: [__googleb81d54863f46ca2a_html_js_onRequest],
    },
  ]