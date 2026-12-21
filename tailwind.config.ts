import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: { colors: { ink: "#080d0b", panel: "#101815", emerald: "#20d89a" },
    boxShadow: { glow: "0 0 35px rgba(32,216,154,.12)" } } },
  plugins: []
};
export default config;
