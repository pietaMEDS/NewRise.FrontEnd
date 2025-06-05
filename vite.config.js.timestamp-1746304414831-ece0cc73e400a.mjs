// vite.config.js
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "file:///G:/NewRise.FrontEnd/node_modules/vite/dist/node/index.js";
import vue from "file:///G:/NewRise.FrontEnd/node_modules/@vitejs/plugin-vue/dist/index.mjs";
import vueDevTools from "file:///G:/NewRise.FrontEnd/node_modules/vite-plugin-vue-devtools/dist/vite.mjs";
import { networkInterfaces } from "node:os";
import vuetify from "file:///G:/NewRise.FrontEnd/node_modules/vite-plugin-vuetify/dist/index.mjs";
var __vite_injected_original_import_meta_url = "file:///G:/NewRise.FrontEnd/vite.config.js";
var nets = networkInterfaces();
var results = /* @__PURE__ */ Object.create({});
for (const name of Object.keys(nets)) {
  for (const net of nets[name]) {
    const familyV4Value = typeof net.family === "string" ? "IPv4" : 4;
    if (net.family === familyV4Value && !net.internal) {
      if (!results[name]) {
        results[name] = [];
      }
      results[name].push(net.address);
    }
  }
}
console.log(`local ip is: ${Object.values(results)}`);
var vite_config_default = defineConfig({
  plugins: [vue(), vueDevTools(), vuetify({ autoImport: true, iconfont: "mdi" })],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", __vite_injected_original_import_meta_url))
    }
  },
  server: {
    host: true,
    proxy: {
      "/api": {
        target: "hi",
        // target: Object.values(results)[1][0],
        changeOrigin: true,
        secure: false
      }
    },
    middlewareMode: false
  },
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL("./index.html", __vite_injected_original_import_meta_url))
      }
    }
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcuanMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJHOlxcXFxOZXdSaXNlLkZyb250RW5kXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJHOlxcXFxOZXdSaXNlLkZyb250RW5kXFxcXHZpdGUuY29uZmlnLmpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9HOi9OZXdSaXNlLkZyb250RW5kL3ZpdGUuY29uZmlnLmpzXCI7aW1wb3J0IHsgZmlsZVVSTFRvUGF0aCwgVVJMIH0gZnJvbSAnbm9kZTp1cmwnXHJcblxyXG5pbXBvcnQgeyBkZWZpbmVDb25maWcgfSBmcm9tICd2aXRlJ1xyXG5pbXBvcnQgdnVlIGZyb20gJ0B2aXRlanMvcGx1Z2luLXZ1ZSdcclxuaW1wb3J0IHZ1ZURldlRvb2xzIGZyb20gJ3ZpdGUtcGx1Z2luLXZ1ZS1kZXZ0b29scydcclxuaW1wb3J0IHsgbmV0d29ya0ludGVyZmFjZXMgfSBmcm9tICdub2RlOm9zJ1xyXG5pbXBvcnQgdnVldGlmeSBmcm9tICd2aXRlLXBsdWdpbi12dWV0aWZ5J1xyXG4vLyBodHRwczovL3ZpdGUuZGV2L2NvbmZpZy9cclxuXHJcbmNvbnN0IG5ldHMgPSBuZXR3b3JrSW50ZXJmYWNlcygpXHJcbmNvbnN0IHJlc3VsdHMgPSBPYmplY3QuY3JlYXRlKHt9KVxyXG5cclxuZm9yIChjb25zdCBuYW1lIG9mIE9iamVjdC5rZXlzKG5ldHMpKSB7XHJcbiAgZm9yIChjb25zdCBuZXQgb2YgbmV0c1tuYW1lXSkge1xyXG4gICAgLy8gU2tpcCBvdmVyIG5vbi1JUHY0IGFuZCBpbnRlcm5hbCAoaS5lLiAxMjcuMC4wLjEpIGFkZHJlc3Nlc1xyXG4gICAgLy8gJ0lQdjQnIGlzIGluIE5vZGUgPD0gMTcsIGZyb20gMTggaXQncyBhIG51bWJlciA0IG9yIDZcclxuICAgIGNvbnN0IGZhbWlseVY0VmFsdWUgPSB0eXBlb2YgbmV0LmZhbWlseSA9PT0gJ3N0cmluZycgPyAnSVB2NCcgOiA0XHJcbiAgICBpZiAobmV0LmZhbWlseSA9PT0gZmFtaWx5VjRWYWx1ZSAmJiAhbmV0LmludGVybmFsKSB7XHJcbiAgICAgIGlmICghcmVzdWx0c1tuYW1lXSkge1xyXG4gICAgICAgIHJlc3VsdHNbbmFtZV0gPSBbXVxyXG4gICAgICB9XHJcbiAgICAgIHJlc3VsdHNbbmFtZV0ucHVzaChuZXQuYWRkcmVzcylcclxuICAgIH1cclxuICB9XHJcbn1cclxuXHJcbmNvbnNvbGUubG9nKGBsb2NhbCBpcCBpczogJHtPYmplY3QudmFsdWVzKHJlc3VsdHMpfWApXHJcblxyXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoe1xyXG4gIHBsdWdpbnM6IFt2dWUoKSwgdnVlRGV2VG9vbHMoKSwgdnVldGlmeSh7IGF1dG9JbXBvcnQ6IHRydWUsIGljb25mb250OiAnbWRpJyB9KSxdLFxyXG4gIHJlc29sdmU6IHtcclxuICAgIGFsaWFzOiB7XHJcbiAgICAgICdAJzogZmlsZVVSTFRvUGF0aChuZXcgVVJMKCcuL3NyYycsIGltcG9ydC5tZXRhLnVybCkpLFxyXG4gICAgfSxcclxuICB9LFxyXG4gIHNlcnZlcjoge1xyXG4gICAgaG9zdDogdHJ1ZSxcclxuICAgIHByb3h5OiB7XHJcbiAgICAgICcvYXBpJzoge1xyXG4gICAgICAgIHRhcmdldDogXCJoaVwiLFxyXG4gICAgICAgIC8vIHRhcmdldDogT2JqZWN0LnZhbHVlcyhyZXN1bHRzKVsxXVswXSxcclxuICAgICAgICBjaGFuZ2VPcmlnaW46IHRydWUsXHJcbiAgICAgICAgc2VjdXJlOiBmYWxzZSxcclxuICAgICAgfSxcclxuICAgIH0sXHJcbiAgICBtaWRkbGV3YXJlTW9kZTogZmFsc2UsXHJcbiAgfSxcclxuICBidWlsZDoge1xyXG4gICAgcm9sbHVwT3B0aW9uczoge1xyXG4gICAgICBpbnB1dDoge1xyXG4gICAgICAgIG1haW46IGZpbGVVUkxUb1BhdGgobmV3IFVSTCgnLi9pbmRleC5odG1sJywgaW1wb3J0Lm1ldGEudXJsKSksXHJcbiAgICAgIH0sXHJcbiAgICB9LFxyXG4gIH0sXHJcbn0pXHJcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBK08sU0FBUyxlQUFlLFdBQVc7QUFFbFIsU0FBUyxvQkFBb0I7QUFDN0IsT0FBTyxTQUFTO0FBQ2hCLE9BQU8saUJBQWlCO0FBQ3hCLFNBQVMseUJBQXlCO0FBQ2xDLE9BQU8sYUFBYTtBQU42SCxJQUFNLDJDQUEyQztBQVNsTSxJQUFNLE9BQU8sa0JBQWtCO0FBQy9CLElBQU0sVUFBVSx1QkFBTyxPQUFPLENBQUMsQ0FBQztBQUVoQyxXQUFXLFFBQVEsT0FBTyxLQUFLLElBQUksR0FBRztBQUNwQyxhQUFXLE9BQU8sS0FBSyxJQUFJLEdBQUc7QUFHNUIsVUFBTSxnQkFBZ0IsT0FBTyxJQUFJLFdBQVcsV0FBVyxTQUFTO0FBQ2hFLFFBQUksSUFBSSxXQUFXLGlCQUFpQixDQUFDLElBQUksVUFBVTtBQUNqRCxVQUFJLENBQUMsUUFBUSxJQUFJLEdBQUc7QUFDbEIsZ0JBQVEsSUFBSSxJQUFJLENBQUM7QUFBQSxNQUNuQjtBQUNBLGNBQVEsSUFBSSxFQUFFLEtBQUssSUFBSSxPQUFPO0FBQUEsSUFDaEM7QUFBQSxFQUNGO0FBQ0Y7QUFFQSxRQUFRLElBQUksZ0JBQWdCLE9BQU8sT0FBTyxPQUFPLENBQUMsRUFBRTtBQUVwRCxJQUFPLHNCQUFRLGFBQWE7QUFBQSxFQUMxQixTQUFTLENBQUMsSUFBSSxHQUFHLFlBQVksR0FBRyxRQUFRLEVBQUUsWUFBWSxNQUFNLFVBQVUsTUFBTSxDQUFDLENBQUU7QUFBQSxFQUMvRSxTQUFTO0FBQUEsSUFDUCxPQUFPO0FBQUEsTUFDTCxLQUFLLGNBQWMsSUFBSSxJQUFJLFNBQVMsd0NBQWUsQ0FBQztBQUFBLElBQ3REO0FBQUEsRUFDRjtBQUFBLEVBQ0EsUUFBUTtBQUFBLElBQ04sTUFBTTtBQUFBLElBQ04sT0FBTztBQUFBLE1BQ0wsUUFBUTtBQUFBLFFBQ04sUUFBUTtBQUFBO0FBQUEsUUFFUixjQUFjO0FBQUEsUUFDZCxRQUFRO0FBQUEsTUFDVjtBQUFBLElBQ0Y7QUFBQSxJQUNBLGdCQUFnQjtBQUFBLEVBQ2xCO0FBQUEsRUFDQSxPQUFPO0FBQUEsSUFDTCxlQUFlO0FBQUEsTUFDYixPQUFPO0FBQUEsUUFDTCxNQUFNLGNBQWMsSUFBSSxJQUFJLGdCQUFnQix3Q0FBZSxDQUFDO0FBQUEsTUFDOUQ7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUNGLENBQUM7IiwKICAibmFtZXMiOiBbXQp9Cg==
