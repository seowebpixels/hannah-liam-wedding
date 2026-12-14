import { onRequestGet as __api_media___path___ts_onRequestGet } from "C:\\Users\\User\\wedding-demo\\functions\\api\\media\\[[path]].ts"
import { onRequestDelete as __api_gallery_ts_onRequestDelete } from "C:\\Users\\User\\wedding-demo\\functions\\api\\gallery.ts"
import { onRequestGet as __api_gallery_ts_onRequestGet } from "C:\\Users\\User\\wedding-demo\\functions\\api\\gallery.ts"
import { onRequestPost as __api_gallery_ts_onRequestPost } from "C:\\Users\\User\\wedding-demo\\functions\\api\\gallery.ts"
import { onRequestPost as __api_rsvp_ts_onRequestPost } from "C:\\Users\\User\\wedding-demo\\functions\\api\\rsvp.ts"

export const routes = [
    {
      routePath: "/api/media/:path*",
      mountPath: "/api/media",
      method: "GET",
      middlewares: [],
      modules: [__api_media___path___ts_onRequestGet],
    },
  {
      routePath: "/api/gallery",
      mountPath: "/api",
      method: "DELETE",
      middlewares: [],
      modules: [__api_gallery_ts_onRequestDelete],
    },
  {
      routePath: "/api/gallery",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_gallery_ts_onRequestGet],
    },
  {
      routePath: "/api/gallery",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_gallery_ts_onRequestPost],
    },
  {
      routePath: "/api/rsvp",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_rsvp_ts_onRequestPost],
    },
  ]