/**
 * AVC Optimizer - Finds optimal pension contribution
 * Considers multiple thresholds and cliff-edges
 */

import { calculateTaxPosition, calculateSavings } from './taxCalculator.js';
import { calculateTotalLoanRepayments } from './studentLoanCalculator.js';
import {
  HICBC_START_THRESHOLD,
  HICBC_FULL_CHARGE_THRESHOLD,
  PERSONAL_ALLOWANCE_TAPER_START,
  TAX_FREE_CHILDCARE_THRESHOLD,
  BASIC_RATE_THRESHOLD,
  PENSION_ANNUAL_ALLOWANCE
} from './thresholds.js';

/**
 * Find optimal AVC percentage considering all thresholds
 * @param {number} grossSalary - Annual gross salary
 * @param {number} currentPensionPercent - Current pension %
 * @param {number} numberOfChildren - Number of children
 * @param {boolean} receivesChildBenefit - Receives child benefit
 * @param {boolean} usesTaxFreeChildcare - Uses tax-free childcare
 * @param {string} studentLoanPlan - Student loan plan
 * @param {boolean} postgraduateLoan - Has postgraduate loan
 * @param {number} greenCarAmount - Annual green car scheme deduction
 * @param {number} shareIncentiveAmount - Annual share incentive deduction
 * @returns {object} Recommendation with reasoning
 */
export function findOptimalAVC(
  grossSalary,
  currentPensionPercent = 0,
  numberOfChildren = 0,
  receivesChildBenefit = false,
  usesTaxFreeChildcare = false,
  studentLoanPlan = '',
  postgraduateLoan = false,
  greenCarAmount = 0,
  shareIncentiveAmount = 0
) {
  const params = {
    grossSalary,
    currentPensionPercent,
    avcPercent: 0,
    numberOfChildren,
    receivesChildBenefit,
    usesTaxFreeChildcare,
    studentLoanPlan,
    postgraduateLoan,
    greenCarAmount,
    shareIncentiveAmount
  };
  
  const currentPension = grossSalary * (currentPensionPercent / 100);
  const maxAvcAmount = PENSION_ANNUAL_ALLOWANCE - currentPension;
  const maxAvcPercent = (maxAvcAmount / grossSalary) * 100;
  
  // Calculate current position
  const currentPosition = calculateTaxPosition(params);
  const adjustedNetIncome = currentPosition.adjustedNetIncome;
  
  // Array of optimization opportunities
  const opportunities = [];
  
  // Priority 1: Personal Allowance Taper (£100k-£125.14k) - 60% trap
  if (adjustedNetIncome > PERSONAL_ALLOWANCE_TAPER_START) {
    const targetIncome = PERSONAL_ALLOWANCE_TAPER_START;
    const requiredAVC = Math.max(0, adjustedNetIncome - targetIncome);
    const requiredPercent = Math.min((requiredAVC / grossSalary) * 100, maxAvcPercent);
    
    if (requiredPercent > 0) {
      opportunities.push({
        priority: 1,
        type: 'personal_allowance',
        targetAvcPercent: requiredPercent,
        reason: 'Restore full personal allowance (avoid 60% tax trap)',
        threshold: PERSONAL_ALLOWANCE_TAPER_START,
        potentialSaving: 'Very High'
      });
    }
  }
  
  // Priority 2: Tax-Free Childcare (£100k cliff)
  if (usesTaxFreeChildcare && numberOfChildren > 0 && 
      adjustedNetIncome >= TAX_FREE_CHILDCARE_THRESHOLD) {
    const targetIncome = TAX_FREE_CHILDCARE_THRESHOLD - 1;
    const requiredAVC = Math.max(0, adjustedNetIncome - targetIncome);
    const requiredPercent = Math.min((requiredAVC / grossSalary) * 100, maxAvcPercent);
    
    if (requiredPercent > 0) {
      opportunities.push({
        priority: 2,
        type: 'tax_free_childcare',
        targetAvcPercent: requiredPercent,
        reason: `Regain tax-free childcare eligibility (£${numberOfChildren * 2000})`,
        threshold: TAX_FREE_CHILDCARE_THRESHOLD,
        potentialSaving: 'High'
      });
    }
  }
  
  // Priority 3: HICBC (£60k-£80k)
  if (receivesChildBenefit && numberOfChildren > 0 && 
      adjustedNetIncome > HICBC_START_THRESHOLD) {
    const targetIncome = HICBC_START_THRESHOLD;
    const requiredAVC = Math.max(0, adjustedNetIncome - targetIncome);
    const requiredPercent = Math.min((requiredAVC / grossSalary) * 100, maxAvcPercent);
    
    if (requiredPercent > 0 && adjustedNetIncome < HICBC_FULL_CHARGE_THRESHOLD + 10000) {
      opportunities.push({
        priority: 3,
        type: 'hicbc',
        targetAvcPercent: requiredPercent,
        reason: 'Avoid child benefit charge',
        threshold: HICBC_START_THRESHOLD,
        potentialSaving: 'Medium'
      });
    }
  }
  
  // Priority 4: Stay in basic rate band
  if (adjustedNetIncome > BASIC_RATE_THRESHOLD && 
      adjustedNetIncome < BASIC_RATE_THRESHOLD + 20000) {
    const targetIncome = BASIC_RATE_THRESHOLD;
    const requiredAVC = adjustedNetIncome - targetIncome;
    const requiredPercent = Math.min((requiredAVC / grossSalary) * 100, maxAvcPercent);
    
    if (requiredPercent > 0) {
      opportunities.push({
        priority: 4,
        type: 'basic_rate',
        targetAvcPercent: requiredPercent,
        reason: 'Remain in basic rate tax band (20% vs 40%)',
        threshold: BASIC_RATE_THRESHOLD,
        potentialSaving: 'Medium'
      });
    }
  }
  
  // Sort opportunities by priority
  opportunities.sort((a, b) => a.priority - b.priority);
  
  // Select the best opportunity (highest priority within annual allowance)
  let recommendedAvcPercent = 0;
  let reasons = [];
  let targetThreshold = null;
  
  if (opportunities.length > 0) {
    // Check if we can hit multiple targets with one contribution
    const highestPriorityTarget = opportunities[0];
    recommendedAvcPercent = highestPriorityTarget.targetAvcPercent;
    targetThreshold = highestPriorityTarget.threshold;
    
    // Add primary reason
    reasons.push(highestPriorityTarget.reason);
    
    // Check if hitting this target also achieves other goals
    const testPosition = calculateTaxPosition({ 
      ...params, 
      avcPercent: recommendedAvcPercent 
    });
    const testAdjustedIncome = testPosition.adjustedNetIncome;
    
    opportunities.slice(1).forEach(opp => {
      if (testAdjustedIncome <= opp.threshold) {
        reasons.push(opp.reason);
      }
    });
  } else {
    // No specific threshold target, use a reasonable default
    // Suggest 5% for tax relief benefit
    recommendedAvcPercent = Math.min(5, maxAvcPercent);
    reasons.push('General tax relief benefit');
  }
  
  // Ensure within annual allowance
  recommendedAvcPercent = Math.min(recommendedAvcPercent, maxAvcPercent);
  
  // Calculate the actual savings
  const savingsAnalysis = calculateSavings(
    { ...params, avcPercent: recommendedAvcPercent },
    0
  );
  
  // Add student loan savings
  let studentLoanSavings = 0;
  // Build array of student loan plans
  const loanPlans = [];
  if (studentLoanPlan) loanPlans.push(studentLoanPlan);
  if (postgraduateLoan) loanPlans.push('postgraduate');
  
  if (loanPlans.length > 0) {
    const loanBefore = calculateTotalLoanRepayments(grossSalary, loanPlans);
    const loanAfter = calculateTotalLoanRepayments(
      grossSalary - (grossSalary * recommendedAvcPercent / 100),
      loanPlans
    );
    studentLoanSavings = loanBefore.total - loanAfter.total;
    
    if (studentLoanSavings > 100) {
      reasons.push(`Save £${Math.round(studentLoanSavings)} on student loans`);
    }
  }
  
  const totalBenefit = savingsAnalysis.totalSavings + studentLoanSavings;
  
  // Check if exceeds annual allowance
  const totalPension = currentPension + savingsAnalysis.avcCost;
  const exceedsAllowance = totalPension > PENSION_ANNUAL_ALLOWANCE;
  
  return {
    recommendedAvcPercent: Math.round(recommendedAvcPercent * 10) / 10,
    recommendedAvcAmount: savingsAnalysis.avcCost,
    reasons,
    totalBenefit,
    effectiveReturn: savingsAnalysis.effectiveReturn,
    opportunities,
    targetThreshold,
    exceedsAllowance,
    maxAvcPercent: Math.round(maxAvcPercent * 10) / 10,
    savingsBreakdown: {
      tax: savingsAnalysis.taxSaved,
      ni: savingsAnalysis.niSaved,
      childBenefit: savingsAnalysis.childBenefitSaved,
      taxFreeChildcare: savingsAnalysis.taxFreeChildcareBenefit,
      studentLoan: studentLoanSavings
    }
  };
}

/**
 * Calculate benefit at specific AVC percentage
 * @param {number} grossSalary - Annual gross salary
 * @param {number} currentPensionPercent - Current pension %
 * @param {number} avcPercent - AVC percentage to test
 * @param {number} numberOfChildren - Number of children
 * @param {boolean} receivesChildBenefit - Receives child benefit
 * @param {boolean} usesTaxFreeChildcare - Uses tax-free childcare
 * @param {string} studentLoanPlan - Student loan plan
 * @param {boolean} postgraduateLoan - Has postgraduate loan
 * @param {number} greenCarAmount - Annual green car scheme deduction
 * @param {number} shareIncentiveAmount - Annual share incentive deduction
 * @returns {object} Benefit analysis
 */
export function calculateBenefitAtPercent(
  grossSalary,
  currentPensionPercent,
  avcPercent,
  numberOfChildren = 0,
  receivesChildBenefit = false,
  usesTaxFreeChildcare = false,
  studentLoanPlan = '',
  postgraduateLoan = false,
  greenCarAmount = 0,
  shareIncentiveAmount = 0
) {
  const withoutAVC = calculateTaxPosition({
    grossSalary,
    currentPensionPercent,
    avcPercent: 0,
    numberOfChildren,
    receivesChildBenefit,
    usesTaxFreeChildcare,
    studentLoanPlan,
    postgraduateLoan,
    greenCarAmount,
    shareIncentiveAmount
  });
  
  const withAVC = calculateTaxPosition({
    grossSalary,
    currentPensionPercent,
    avcPercent,
    numberOfChildren,
    receivesChildBenefit,
    usesTaxFreeChildcare,
    studentLoanPlan,
    postgraduateLoan,
    greenCarAmount,
    shareIncentiveAmount
  });
  
  const taxSaved = withoutAVC.incomeTax - withAVC.incomeTax;
  const niSaved = withoutAVC.employeeNI - withAVC.employeeNI;
  const childBenefitSaved = withoutAVC.hicbcCharge - withAVC.hicbcCharge;
  const studentLoanSavings = withoutAVC.studentLoanRepayments - withAVC.studentLoanRepayments;
  
  // Tax-free childcare: if it changes from ineligible to eligible
  const taxFreeChildcareBenefit = (!withoutAVC.taxFreeChildcareEligible && withAVC.taxFreeChildcareEligible)
    ? withAVC.taxFreeChildcareValue : 0;
  
  const avcAmount = withAVC.avcContribution;
  const totalSavings = taxSaved + niSaved + childBenefitSaved + taxFreeChildcareBenefit + studentLoanSavings;
  const netCost = avcAmount - totalSavings;
  const effectiveReturnPercent = avcAmount > 0 ? (totalSavings / avcAmount) * 100 : 0;
  
  return {
    avcAmount,
    taxSaved,
    niSaved,
    childBenefitSaved,
    taxFreeChildcareBenefit,
    studentLoanSavings,
    totalSavings,
    netCost,
    effectiveReturnPercent
  };
}
