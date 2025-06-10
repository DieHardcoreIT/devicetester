/*import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})
*/


// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react"; // oder react(), svelte(), etc.
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig(() => {
  // Prüfe, ob unsere Umgebungsvariable gesetzt ist
  const isSingleFileBuild = process.env.VITE_BUILD_SINGLE_FILE === "true";

  // Definiere die Plugins basierend auf der Bedingung
  const plugins = [
    react(), // Dein Haupt-Framework-Plugin
  ];

  if (isSingleFileBuild) {
    plugins.push(viteSingleFile());
  }

  return {
    plugins: plugins,
    build: {
      // Ändere den Ausgabeordner, um Konflikte zu vermeiden
      outDir: isSingleFileBuild ? "dist-single" : "dist",
    },
  };
});