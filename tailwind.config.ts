import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#12151B",
        paper: "#FAFAF9",
        line: "#E4E4E1",
        rain: {
          DEFAULT: "#FF3366",
          dim: "#FFE4EA",
        },
        mono: "#5B5F66",
      },
      fontFamily: {
        display: ["ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        body: ["ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        code: ["ui-monospace", "'SFMono-Regular'", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
