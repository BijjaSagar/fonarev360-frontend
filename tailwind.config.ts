import type { Config } from "tailwindcss";
import flowbite from "flowbite-react/tailwind";
import withMT from "@material-tailwind/react/utils/withMT";

export default withMT({

  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    './node_modules/@material-tailwind/react/**/*.{js,ts,jsx,tsx}',
    flowbite.content(),
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "#007eba",
        secondary: "#7f2360",
        dark: "#323452",
        background: "var(--background)",
        foreground: "var(--foreground)",
        // dark: "#1D2144",
      },
    },
  },
  plugins: [
    flowbite.plugin(),
  ],

} satisfies Config);
