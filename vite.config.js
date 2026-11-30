import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  base: "/carlos-alberto-hernandez/",
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        houseCleaning: resolve(__dirname, "house-cleaning.html"),
        pressureWashing: resolve(__dirname, "pressure-washing.html"),
        serviceArea: resolve(__dirname, "service-area.html"),
        about: resolve(__dirname, "about.html"),
        faq: resolve(__dirname, "faq.html"),
        quote: resolve(__dirname, "quote.html"),
        privacy: resolve(__dirname, "privacy.html"),
        terms: resolve(__dirname, "terms.html"),
        notFound: resolve(__dirname, "404.html"),
        services: resolve(__dirname, "services.html"),
        contact: resolve(__dirname, "contact.html"),
      },
    },
  },
});
