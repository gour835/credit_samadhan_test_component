
# Loan EMI Calculator

A responsive React + TypeScript Loan EMI Calculator styled with Tailwind CSS to match a clean emerald-and-navy fintech aesthetic, using a Zod discriminated union schema for input validation and reducing-balance amortization math.

## Features
- **Inputs:** Loan amount (₹) with quick presets, annual interest rate (% p.a.), and tenure in **months** or **years** with unit conversion.
- **Schema Validation:** Declarative validation via `zod` (`z.discriminatedUnion`) handling empty fields, bounds checking, and whole-month constraints.
- **Outputs:** Monthly EMI, principal amount, total interest payable, total repayment amount, and a principal-vs.-interest ratio bar.

