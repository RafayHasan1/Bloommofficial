export const rs = (n: number) => "Rs " + Number(n).toLocaleString("en-PK");

// Accepts 03XXXXXXXXX, +923XXXXXXXXX, 923XXXXXXXXX (spaces and dashes allowed)
export function isValidPkMobile(v: string): boolean {
  return /^(\+92|0092|92|0)?3\d{9}$/.test(v.replace(/[\s-]/g, ""));
}

export function normalizePkMobile(v: string): string {
  const d = v.replace(/[\s-]/g, "").replace(/^(\+92|0092|92)/, "0");
  return d.startsWith("0") ? d : "0" + d;
}

export const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v);
