import { useMemo, useState } from "react";

type TenureUnit = "months" | "years";

interface ValidationErrors {
  amount?: string;
  rate?: string;
  tenure?: string;
}

const formatINR = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? Math.round(value) : 0);

function validateInputs(
  amount: number,
  rate: number,
  tenureValue: number,
  unit: TenureUnit
): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!Number.isFinite(amount) || amount < 10_000 || amount > 50_000_000) {
    errors.amount = "Enter an amount between ₹10,000 and ₹5,00,00,000.";
  }
  if (!Number.isFinite(rate) || rate < 0 || rate > 40) {
    errors.rate = "Enter an annual rate between 0% and 40%.";
  }
  if (unit === "months") {
    if (!Number.isInteger(tenureValue) || tenureValue < 1 || tenureValue > 360) {
      errors.tenure = "Enter tenure between 1 and 360 months.";
    }
  } else {
    if (!Number.isFinite(tenureValue) || tenureValue <= 0 || tenureValue > 30) {
      errors.tenure = "Enter tenure between 0.5 and 30 years.";
    }
  }
  return errors;
}

export default function LoanEmiCalculator() {
  const [amountInput, setAmountInput] = useState("500000");
  const [rateInput, setRateInput] = useState("10.5");
  const [tenureInput, setTenureInput] = useState("36");
  const [tenureUnit, setTenureUnit] = useState<TenureUnit>("months");

  const amount = Number(amountInput);
  const rate = Number(rateInput);
  const tenureRaw = Number(tenureInput);

  const errors = useMemo(
    () => validateInputs(amount, rate, tenureRaw, tenureUnit),
    [amount, rate, tenureRaw, tenureUnit]
  );

  const isValid = Object.keys(errors).length === 0;

  const breakdown = useMemo(() => {
    if (!isValid) return null;

    const months =
      tenureUnit === "months" ? tenureRaw : Math.round(tenureRaw * 12);
    const monthlyRate = rate / 12 / 100;

    let emi = 0;
    if (monthlyRate === 0) {
      emi = amount / months;
    } else {
      const factor = Math.pow(1 + monthlyRate, months);
      emi = (amount * monthlyRate * factor) / (factor - 1);
    }

    const totalPayable = emi * months;
    const totalInterest = Math.max(0, totalPayable - amount);
    const principalShare =
      totalPayable > 0 ? (amount / totalPayable) * 100 : 100;
    const interestShare = 100 - principalShare;

    return {
      months,
      emi,
      totalInterest,
      totalPayable,
      principalShare,
      interestShare,
    };
  }, [isValid, amount, rate, tenureRaw, tenureUnit]);

  const handleReset = () => {
    setAmountInput("500000");
    setRateInput("10.5");
    setTenureInput("36");
    setTenureUnit("months");
  };

  return (
    <section className="min-h-screen bg-white px-4 py-12 font-sans text-slate-700 antialiased sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Centered Header matching Credit Samadhaan hero section */}
        <div className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            PLAN YOUR REPAYMENT
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-blue-950 sm:text-4xl">
            Smart Loan EMI Calculator
          </h1>
         
        </div>

        {/* Main Card */}
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
          <div className="grid lg:grid-cols-12">
            {/* Left Column: Inputs */}
            <div className="space-y-6 p-6 sm:p-8 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <span className="text-sm font-bold text-blue-950">
                  Loan Details
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-full border border-blue-200 px-4 py-1.5 text-xs font-semibold text-blue-700 transition hover:border-blue-600 hover:bg-blue-50"
                >
                  Reset Defaults
                </button>
              </div>

              {/* 01 Loan Amount */}
              <div>
                <div className="mb-2 flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-xs font-bold text-emerald-600">
                    01
                  </span>
                  <label
                    htmlFor="loan-amount"
                    className="text-sm font-bold text-blue-950"
                  >
                    Loan Amount (₹)
                  </label>
                </div>
                <input
                  id="loan-amount"
                  type="number"
                  min={10000}
                  max={50000000}
                  step={1000}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm font-medium text-blue-950 transition focus:outline-none focus:ring-2 ${
                    errors.amount
                      ? "border-red-300 bg-red-50/40 focus:border-red-500 focus:ring-red-100"
                      : "border-slate-200 bg-slate-50/50 focus:border-emerald-600 focus:bg-white focus:ring-emerald-100"
                  }`}
                />
                {errors.amount ? (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.amount}
                  </p>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[100000, 500000, 1000000, 2500000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAmountInput(String(preset))}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                          amount === preset
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                        }`}
                      >
                        {formatINR(preset)}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 02 Interest Rate */}
              <div>
                <div className="mb-2 flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-xs font-bold text-emerald-600">
                    02
                  </span>
                  <label
                    htmlFor="interest-rate"
                    className="text-sm font-bold text-blue-950"
                  >
                    Interest Rate (% p.a.)
                  </label>
                </div>
                <input
                  id="interest-rate"
                  type="number"
                  min={0}
                  max={40}
                  step={0.1}
                  value={rateInput}
                  onChange={(e) => setRateInput(e.target.value)}
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm font-medium text-blue-950 transition focus:outline-none focus:ring-2 ${
                    errors.rate
                      ? "border-red-300 bg-red-50/40 focus:border-red-500 focus:ring-red-100"
                      : "border-slate-200 bg-slate-50/50 focus:border-emerald-600 focus:bg-white focus:ring-emerald-100"
                  }`}
                />
                {errors.rate && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.rate}
                  </p>
                )}
              </div>

              {/* 03 Tenure */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-xs font-bold text-emerald-600">
                      03
                    </span>
                    <label
                      htmlFor="loan-tenure"
                      className="text-sm font-bold text-blue-950"
                    >
                      Loan Tenure
                    </label>
                  </div>

                  {/* Pill Toggle matching top navbar CTAs */}
                  <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-0.5 text-xs">
                    {(["months", "years"] as const).map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => setTenureUnit(unit)}
                        className={`rounded-full px-3.5 py-1 font-semibold capitalize transition ${
                          tenureUnit === unit
                            ? "bg-emerald-600 text-white shadow-xs"
                            : "text-slate-600 hover:text-blue-950"
                        }`}
                      >
                        {unit}
                      </button>
                    ))}
                  </div>
                </div>

                <input
                  id="loan-tenure"
                  type="number"
                  min={tenureUnit === "months" ? 1 : 0.5}
                  max={tenureUnit === "months" ? 360 : 30}
                  step={tenureUnit === "months" ? 1 : 0.5}
                  value={tenureInput}
                  onChange={(e) => setTenureInput(e.target.value)}
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm font-medium text-blue-950 transition focus:outline-none focus:ring-2 ${
                    errors.tenure
                      ? "border-red-300 bg-red-50/40 focus:border-red-500 focus:ring-red-100"
                      : "border-slate-200 bg-slate-50/50 focus:border-emerald-600 focus:bg-white focus:ring-emerald-100"
                  }`}
                />
                {errors.tenure && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.tenure}
                  </p>
                )}
              </div>
            </div>

            {/* Right Column: Deep Green Summary Card (matching bottom banner card in screenshot) */}
            <div className="flex flex-col justify-between bg-emerald-800 p-6 text-white sm:p-8 lg:col-span-5">
              {breakdown ? (
                <>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-emerald-200">
                      MONTHLY EMI ({breakdown.months} MONTHS)
                    </p>
                    <div className="mt-2 text-4xl font-extrabold tracking-tight text-white">
                      {formatINR(breakdown.emi)}
                    </div>
                    <p className="mt-1 text-xs text-emerald-100/80">
                      Fixed reducing-balance monthly installment
                    </p>
                  </div>

                  <div className="my-8 space-y-3.5 border-y border-emerald-700/80 py-5 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-emerald-100">Principal Amount</span>
                      <span className="font-semibold text-white">
                        {formatINR(amount)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-emerald-100">Total Interest</span>
                      <span className="font-semibold text-amber-300">
                        {formatINR(breakdown.totalInterest)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1 text-base">
                      <span className="font-medium text-emerald-50">
                        Total Payable
                      </span>
                      <span className="font-bold text-white">
                        {formatINR(breakdown.totalPayable)}
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex justify-between text-xs font-medium text-emerald-100">
                      <span>
                        Principal ({breakdown.principalShare.toFixed(0)}%)
                      </span>
                      <span>
                        Interest ({breakdown.interestShare.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-emerald-950/60">
                      <div
                        style={{ width: `${breakdown.principalShare}%` }}
                        className="bg-white transition-all duration-300"
                      />
                      <div
                        style={{ width: `${breakdown.interestShare}%` }}
                        className="bg-amber-400 transition-all duration-300"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <span className="rounded-full bg-emerald-700/70 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-200">
                    Input Required
                  </span>
                  <p className="mt-3 text-sm text-emerald-100">
                    Enter valid loan parameters on the left to view your EMI
                    and interest breakdown.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}