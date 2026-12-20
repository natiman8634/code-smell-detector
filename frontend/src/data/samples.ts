export interface SamplePreset {
  id: string;
  label: string;
  code: string;
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: "nesting-params",
    label: "Deep Nesting & Params",
    code: `function processOrder(a, b, c, d, e, f) {
  let total = 0;
  if (a) {
    if (b) {
      if (c) {
        if (d) {
          total = e * f;
        }
      }
    }
  }
  return total;
}`,
  },
  {
    id: "duplicate-code",
    label: "Duplicate Functions",
    code: `function calculateDiscountA(price: number, rate: number) {
  if (price <= 0) return 0;
  const discount = price * rate;
  const finalPrice = price - discount;
  return Number(finalPrice.toFixed(2));
}

function calculateDiscountB(price: number, rate: number) {
  if (price <= 0) return 0;
  const discount = price * rate;
  const finalPrice = price - discount;
  return Number(finalPrice.toFixed(2));
}`,
  },
  {
    id: "high-complexity",
    label: "High Complexity",
    code: `function evaluateAccess(
  role: string,
  active: boolean,
  verified: boolean,
  plan: string,
  flags: { a?: boolean; b?: boolean; c?: boolean }
) {
  if (!active || !verified) return false;
  if (role === "admin" || (role === "manager" && plan !== "free")) {
    return true;
  }
  if (plan === "pro" && (flags.a || flags.b) && !flags.c) {
    return true;
  }
  if (role === "editor" && plan === "team") {
    return flags.a ? true : false;
  }
  return false;
}`,
  },
];