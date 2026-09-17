// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
// })
// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";

export default defineConfig({
  plugins: [react()],
  server: {
    https: {
      key: fs.readFileSync(
        path.resolve(__dirname, "../Backend/certs/server.key")
      ),
      cert: fs.readFileSync(
        path.resolve(__dirname, "../Backend/certs/server.crt")
      ),
    },
    port: 5173,
  },
  
});
