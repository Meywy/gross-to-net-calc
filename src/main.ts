import { createIcons, HeartPulse, Landmark, Moon, Sun, Users, Wallet } from "lucide";
import { calculateSalary, type SalaryBreakdown } from "./calc.ts";

const currency = new Intl.NumberFormat("cs-CZ", {
  style: "currency",
  currency: "CZK",
  maximumFractionDigits: 0,
});

function el<T extends Element>(selector: string): T {
  const node = document.querySelector<T>(selector);

  if (!node) throw new Error(`Chybí element ${selector}`);

  return node;
}

const grossInput = el<HTMLInputElement>("#gross");
const taxpayerInput = el<HTMLInputElement>("#taxpayer");
const childrenInput = el<HTMLInputElement>("#children");

const net = el<HTMLElement>("#net");
const tax = el<HTMLElement>("#tax");
const social = el<HTMLElement>("#social");
const health = el<HTMLElement>("#health");

const barKeys = ["net", "tax", "social", "health"] as const satisfies readonly (keyof SalaryBreakdown)[];

const bars: Record<(typeof barKeys)[number], HTMLElement> = {
  net: el<HTMLElement>("#bar-net"),
  tax: el<HTMLElement>("#bar-tax"),
  social: el<HTMLElement>("#bar-social"),
  health: el<HTMLElement>("#bar-health"),
};

const themeToggle = el<HTMLButtonElement>("#theme-toggle");

function applyTheme(dark: boolean): void {
  document.documentElement.classList.toggle("dark", dark);
  localStorage.setItem("theme", dark ? "dark" : "light");
}

const savedTheme = localStorage.getItem("theme");
applyTheme(savedTheme ? savedTheme === "dark" : true);

themeToggle.addEventListener("click", () => {
  applyTheme(!document.documentElement.classList.contains("dark"));
});

function parseAmount(raw: string): number {
  const value = Number(raw.replace(",", "."));
  return Number.isFinite(value) ? Math.round(Math.max(0, value)) : 0;
}

function render(): void {
  const breakdown = calculateSalary({
    gross: parseAmount(grossInput.value),
    taxpayerCredit: taxpayerInput.checked,
    children: parseAmount(childrenInput.value),
  });

  net.textContent = currency.format(breakdown.net);
  tax.textContent = currency.format(breakdown.tax);
  social.textContent = currency.format(breakdown.social);
  health.textContent = currency.format(breakdown.health);

  // ukazuje jaký díl hrubé mzdy ta část vytvoří
  for (const key of barKeys) {
    const value = breakdown[key];
    bars[key].style.width = breakdown.gross > 0 ? `${(value / breakdown.gross) * 100}%` : "0%";
  }
}

for (const input of [grossInput, childrenInput]) {
  input.addEventListener("input", render);
}
taxpayerInput.addEventListener("change", render);

createIcons({
  icons: { Wallet, Landmark, HeartPulse, Users, Moon, Sun },
  attrs: { "stroke-width": "1.8" },
});

render();
