import type { Config } from "tailwindcss";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const animatePlugin = require("tailwindcss-animate");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const svgToDataUri = require("mini-svg-data-uri");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { default: flattenColorPalette } = require("tailwindcss/lib/util/flattenColorPalette");

type PluginAPI = {
  addBase: (styles: Record<string, unknown>) => void;
  matchUtilities: (
    utilities: Record<string, (value: string) => Record<string, string>>,
    options?: { values?: Record<string, string>; type?: string }
  ) => void;
  theme: (path: string) => unknown;
};

// This plugin adds each Tailwind color as a global CSS variable, e.g. var(--gray-200).
function addVariablesForColors({ addBase, theme }: PluginAPI) {
  const allColors = theme("colors") as Record<string, unknown>;
  const newVars = Object.fromEntries(
    Object.entries(allColors).flatMap(([color, val]) => {
      if (typeof val === "string") {
        return [[`--${color}`, val]];
      }
      return Object.entries(val as Record<string, string>).map(([key, value]) => [
        `--${color}-${key}`,
        value,
      ]);
    })
  );

  addBase({
    ":root": newVars,
  });
}

function addSvgPatterns({ matchUtilities, theme }: PluginAPI) {
  matchUtilities(
    {
      "bg-grid": (value: string) => ({
        backgroundImage: `url("${svgToDataUri(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="${value}"><path d="M0 .5H31.5V32"/></svg>`
        )}")`,
      }),
      "bg-grid-small": (value: string) => ({
        backgroundImage: `url("${svgToDataUri(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" width="8" height="8" fill="none" stroke="${value}"><path d="M0 .5H7.5V8"/></svg>`
        )}")`,
      }),
      "bg-dot": (value: string) => ({
        backgroundImage: `url("${svgToDataUri(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="16" height="16" fill="none"><circle fill="${value}" id="pattern-circle" cx="10" cy="10" r="1.6257413380501518"></circle></svg>`
        )}")`,
      }),
    },
    { values: flattenColorPalette(theme("backgroundColor")) as Record<string, string>, type: "color" }
  );
}

export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        heading: ["Inter", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
        sora: ["Sora", "sans-serif"],
        manrope: ["Manrope", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        lightBlue: "var(--light-blue)",
        lightGreen: "var(--light-green)",
        lightRed: "var(--light-red)",
        lightPurple: "var(--light-purple)",
        whiteGreen: "var(--white-green)",
        lightYellow: "var(--light-yellow)",
        lightPink: "var(--light-pink)",
        lightOrenge: "var(--light-orenge)",
        lightOrange: "var(--light-orange)",
        
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        planner: {
          bg: "hsl(var(--planner-bg))",
          surface: "hsl(var(--planner-surface))",
          elevated: "hsl(var(--planner-surface-elevated))",
          border: "hsl(var(--planner-border))",
          'border-focus': "hsl(var(--planner-border-focus))",
          'text-primary': "hsl(var(--planner-text-primary))",
          'text-secondary': "hsl(var(--planner-text-secondary))",
          'text-muted': "hsl(var(--planner-text-muted))",
          accent: "hsl(var(--planner-accent))",
          'accent-muted': "hsl(var(--planner-accent-muted))",
          success: "hsl(var(--planner-success))",
          warning: "hsl(var(--planner-warning))",
          error: "hsl(var(--planner-error))",
        },
        black: "var(--black)",
        darkBlack: "var(--dark-black)",
        blueBlack: "var(--blue-black)",
        white: "var(--white)",
        lightWhite: "var(--light-white)",
        red: "var(--red-color)",
        borderColor: "var(--border-color)",
        inowix: {
          bg: "hsl(var(--theme-bg-primary))",
          surface: "hsl(var(--theme-bg-secondary))",
          elevated: "hsl(var(--theme-bg-elevated))",
          "com-ai": "hsl(var(--accent-com-ai))",
          beacon: "hsl(var(--accent-beacon))",
          "red-cli": "hsl(var(--accent-red-cli))",
        },
        // The global white/black tokens point at undefined CSS variables, so the landing page uses literal hex values.
        lp: {
          navy: "#0A0F24",
          "navy-2": "#111836",
          blue: "#3B5BFF",
          violet: "#7C3AED",
          white: "#FFFFFF",
          ink: "#0B1020",
          body: "#475069",
          muted: "#6B7390",
          line: "#E3E7F0",
          mist: "#F5F7FB",
          success: "#16A34A",
          wa: "#25D366",
        },
        // Same reason as `lp`: global white/red point at undefined variables, so use hc-white / hc-danger.
        hc: {
          white: "#FFFFFF",
          danger: "#DC2626",
          navy: "#0B1530",
          "navy-2": "#13204A",
          teal: "#14B8A6",
          blue: "#3B5BFF",
          ink: "#0B1530",
          body: "#44506B",
          muted: "#6B7690",
          line: "#E2E8F2",
          mist: "#F2F7FD",
          sky: "#E6F0FC",
          success: "#0F9F6E",
          amber: "#B45309",
          wa: "#25D366",
        },
      },
      spacing: {
        'section': 'var(--section-padding)',
      },
      maxWidth: {
        'container': 'var(--container-max)',
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        fadeInUp: {
          from: { opacity: "0", transform: "translateY(30px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        spotlight: {
          "0%": {
            opacity: "0",
            transform: "translate(-72%, -62%) scale(0.5)",
          },
          "100%": {
            opacity: "1",
            transform: "translate(-50%,-40%) scale(1)",
          },
        },
        scroll: {
          to: {
            transform: "translate(calc(-50% - 0.5rem))",
          },
        },
        gradient: {
          "0%, 100%": {
            "background-position": "0% 50%",
          },
          "50%": {
            "background-position": "100% 50%",
          },
        },
        "lp-glow": {
          "0%, 100%": { opacity: "0.55", transform: "scale(1)" },
          "50%": { opacity: "0.8", transform: "scale(1.06)" },
        },
        "hc-glow": {
          "0%, 100%": { opacity: "0.5", transform: "scale(1)" },
          "50%": { opacity: "0.75", transform: "scale(1.08)" },
        },
      },
      animation: {
        'marquee': 'marquee var(--marquee-duration) linear infinite',
        'marquee-reverse': 'marquee-reverse var(--marquee-duration) linear infinite',
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in-up': 'fadeInUp 0.6s ease-out forwards',
        spotlight: "spotlight 2s ease .75s 1 forwards",
        scroll: "scroll var(--animation-duration, 40s) var(--animation-direction, forwards) linear infinite",
        gradient: "gradient 3s ease infinite",
        "lp-glow": "lp-glow 8s ease-in-out infinite",
        "hc-glow": "hc-glow 9s ease-in-out infinite",
      },

    },
  },
  plugins: [
    animatePlugin,
    addVariablesForColors,
    addSvgPatterns,
  ],
} satisfies Config;
