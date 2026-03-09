/**
 * Student Loan Calculator for UK (2025/26)
 * Calculates repayments for Plan 1, 2, 4, 5, and Postgraduate loans
 */

import { STUDENT_LOAN_PLANS } from './thresholds.js';

/**
 * Calculate student loan repayment for a single plan
 * @param {number} grossSalary - Annual gross salary (before pension)
 * @param {string} planType - Type of student loan plan
 * @returns {number} Annual repayment amount
 */
export function calculateLoanRepayment(grossSalary, planType) {
  const plan = STUDENT_LOAN_PLANS[planType];
  
  if (!plan || grossSalary <= plan.threshold) {
    return 0;
  }
  
  const excessIncome = grossSalary - plan.threshold;
  return excessIncome * plan.rate;
}

/**
 * Calculate total student loan repayments for multiple plans
 * @param {number} grossSalary - Annual gross salary (before pension)
 * @param {Array<string>} plans - Array of plan types (e.g., ['plan2', 'postgraduate'])
 * @returns {object} Breakdown of repayments
 */
export function calculateTotalLoanRepayments(grossSalary, plans = []) {
  if (!plans || plans.length === 0) {
    return {
      total: 0,
      breakdown: {},
      totalRate: 0
    };
  }
  
  const breakdown = {};
  let total = 0;
  let totalRate = 0;
  
  plans.forEach(plan => {
    const repayment = calculateLoanRepayment(grossSalary, plan);
    breakdown[plan] = {
      repayment,
      planInfo: STUDENT_LOAN_PLANS[plan]
    };
    total += repayment;
    totalRate += STUDENT_LOAN_PLANS[plan]?.rate || 0;
  });
  
  return {
    total,
    breakdown,
    totalRate
  };
}

/**
 * Calculate student loan savings from salary sacrifice
 * Note: Student loans are calculated on gross salary BEFORE pension deductions
 * So salary sacrifice DOES reduce student loan repayments
 * @param {number} grossSalary - Annual gross salary
 * @param {number} pensionContribution - Pension contribution amount
 * @param {Array<string>} plans - Array of plan types
 * @returns {object} Savings breakdown
 */
export function calculateLoanSavings(grossSalary, pensionContribution, plans = []) {
  if (!plans || plans.length === 0) {
    return {
      savings: 0,
      repaymentBefore: 0,
      repaymentAfter: 0,
      breakdown: {}
    };
  }
  
  const beforePension = calculateTotalLoanRepayments(grossSalary, plans);
  const afterPension = calculateTotalLoanRepayments(grossSalary - pensionContribution, plans);
  
  const savings = beforePension.total - afterPension.total;
  
  return {
    savings,
    repaymentBefore: beforePension.total,
    repaymentAfter: afterPension.total,
    breakdown: {
      before: beforePension.breakdown,
      after: afterPension.breakdown
    }
  };
}

/**
 * Get information about a student loan plan
 * @param {string} planType - Plan type identifier
 * @returns {object} Plan information
 */
export function getPlanInfo(planType) {
  return STUDENT_LOAN_PLANS[planType] || null;
}

/**
 * Get all available student loan plans
 * @returns {Array<object>} Array of all plan information
 */
export function getAllPlans() {
  return Object.entries(STUDENT_LOAN_PLANS).map(([key, value]) => ({
    id: key,
    ...value
  }));
}

/**
 * Calculate the effective rate of student loan savings from AVC
 * @param {number} avcAmount - AVC contribution amount
 * @param {number} loanSavings - Student loan savings from AVC
 * @returns {number} Effective rate as decimal
 */
export function calculateLoanSavingsRate(avcAmount, loanSavings) {
  if (avcAmount === 0) return 0;
  return loanSavings / avcAmount;
}
