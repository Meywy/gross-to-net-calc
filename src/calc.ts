export const RATES_2026 = {
  social: 0.071,
  health: 0.045,
  tax: {
    low: 0.15,
    high: 0.23,
    threshold: 146_901,
  },
  credits: {
    taxpayer: 2_570,
    child: [1_267, 1_860, 2_320],
  },
} as const;

export interface SalaryInput {
  gross: number;
  taxpayerCredit: boolean;
  children: number;
}

export interface SalaryBreakdown {
  gross: number;
  net: number;
  tax: number;
  social: number;
  health: number;
}

function childCredit(count: number): number {
  const rates = RATES_2026.credits.child;
  const children = Math.max(0, Math.floor(count));

  // první tři děti mají svoje sazby, od čtvrtého dál platí pořád ta třetí
  const firstThree = rates.slice(0, children).reduce((sum, rate) => sum + rate, 0);

  return firstThree + Math.max(0, children - rates.length) * rates[rates.length - 1];
}

function incomeTax(gross: number): number {
  // základ daně se zaokrouhluje na celé stovky nahoru
  const base = Math.ceil(gross / 100) * 100;
  const { low, high, threshold } = RATES_2026.tax;

  if (base <= threshold) return Math.ceil(base * low);

  // 23 % se platí jen z části nad trojnásobkem průměrné mzdy
  return Math.ceil(threshold * low + (base - threshold) * high);
}

export function calculateSalary({ gross, taxpayerCredit, children }: SalaryInput): SalaryBreakdown {
  const social = Math.ceil(gross * RATES_2026.social);
  const health = Math.ceil(gross * RATES_2026.health);
  const credits = (taxpayerCredit ? RATES_2026.credits.taxpayer : 0) + childCredit(children);
  const tax = Math.max(0, incomeTax(gross) - credits);

  return { gross, net: gross - social - health - tax, tax, social, health };
}
