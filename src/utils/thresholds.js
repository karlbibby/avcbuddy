/**
 * UK Tax Thresholds and Rates for 2025/26 Tax Year
 * England, Wales, and Northern Ireland (not Scotland)
 */

// Income Tax
export const PERSONAL_ALLOWANCE = 12570;
export const PERSONAL_ALLOWANCE_TAPER_START = 100000;
export const PERSONAL_ALLOWANCE_TAPER_RATE = 0.5; // £1 lost per £2 earned
export const BASIC_RATE_THRESHOLD = 50270;
export const HIGHER_RATE_THRESHOLD = 125140;

export const BASIC_RATE = 0.20;
export const HIGHER_RATE = 0.40;
export const ADDITIONAL_RATE = 0.45;

// National Insurance (Class 1 Employee)
export const NI_LOWER_EARNINGS_LIMIT = 12570;
export const NI_UPPER_EARNINGS_LIMIT = 50270;
export const NI_RATE_BELOW_UPPER = 0.12;
export const NI_RATE_ABOVE_UPPER = 0.02;

// Pension
export const PENSION_ANNUAL_ALLOWANCE = 60000;
export const TAPERED_ALLOWANCE_THRESHOLD = 260000; // Not implemented in this version

// High Income Child Benefit Charge (HICBC)
export const HICBC_START_THRESHOLD = 60000;
export const HICBC_FULL_CHARGE_THRESHOLD = 80000;
export const HICBC_TAPER_RATE = 0.01; // 1% per £100 over threshold

// Child Benefit Rates (weekly)
export const CHILD_BENEFIT_ELDEST = 25.60;
export const CHILD_BENEFIT_ADDITIONAL = 16.95;
export const WEEKS_PER_YEAR = 52;

// Student Loan Thresholds and Rates
export const STUDENT_LOAN_PLANS = {
  plan1: {
    threshold: 24990,
    rate: 0.09,
    name: 'Plan 1'
  },
  plan2: {
    threshold: 27295,
    rate: 0.09,
    name: 'Plan 2'
  },
  plan4: {
    threshold: 31395,
    rate: 0.09,
    name: 'Plan 4 (Scotland)'
  },
  plan5: {
    threshold: 25000,
    rate: 0.09,
    name: 'Plan 5 (Post-2023)'
  },
  postgraduate: {
    threshold: 21000,
    rate: 0.06,
    name: 'Postgraduate Loan'
  }
};

// Tax-Free Childcare
export const TAX_FREE_CHILDCARE_THRESHOLD = 100000;
export const TAX_FREE_CHILDCARE_MAX_PER_CHILD = 2000;
export const TAX_FREE_CHILDCARE_MAX_DISABLED = 4000;

// Key thresholds for optimization
export const KEY_THRESHOLDS = [
  { value: 60000, label: 'HICBC Start', description: 'Child benefit charge begins' },
  { value: 80000, label: 'HICBC Full', description: 'Full child benefit charge' },
  { value: 100000, label: 'Critical', description: '60% tax trap + childcare limit' },
  { value: 125140, label: 'Allowance Lost', description: 'Personal allowance fully lost' }
];
