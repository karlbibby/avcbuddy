/**
 * UK Tax Calculator for 2025/26
 * Calculates income tax, NI, HICBC, and related values
 */

import {
  PERSONAL_ALLOWANCE,
  PERSONAL_ALLOWANCE_TAPER_START,
  PERSONAL_ALLOWANCE_TAPER_RATE,
  BASIC_RATE_THRESHOLD,
  HIGHER_RATE_THRESHOLD,
  BASIC_RATE,
  HIGHER_RATE,
  ADDITIONAL_RATE,
  NI_LOWER_EARNINGS_LIMIT,
  NI_UPPER_EARNINGS_LIMIT,
  NI_RATE_BELOW_UPPER,
  NI_RATE_ABOVE_UPPER,
  HICBC_START_THRESHOLD,
  HICBC_FULL_CHARGE_THRESHOLD,
  HICBC_TAPER_RATE,
  CHILD_BENEFIT_ELDEST,
  CHILD_BENEFIT_ADDITIONAL,
  WEEKS_PER_YEAR,
  TAX_FREE_CHILDCARE_THRESHOLD,
  TAX_FREE_CHILDCARE_MAX_PER_CHILD
} from './thresholds.js';

import { calculateTotalLoanRepayments } from './studentLoanCalculator.js';

/**
 * Calculate personal allowance after taper
 * @param {number} adjustedNetIncome - Gross income minus pension contributions
 * @returns {number} Personal allowance amount
 */
export function calculatePersonalAllowance(adjustedNetIncome) {
  if (adjustedNetIncome <= PERSONAL_ALLOWANCE_TAPER_START) {
    return PERSONAL_ALLOWANCE;
  }
  
  const excessIncome = adjustedNetIncome - PERSONAL_ALLOWANCE_TAPER_START;
  const reduction = Math.floor(excessIncome * PERSONAL_ALLOWANCE_TAPER_RATE);
  const allowance = Math.max(0, PERSONAL_ALLOWANCE - reduction);
  
  return allowance;
}

/**
 * Calculate income tax
 * @param {number} grossSalary - Annual gross salary
 * @param {number} pensionContribution - Total annual pension contributions
 * @returns {object} Tax breakdown
 */
export function calculateIncomeTax(grossSalary, pensionContribution) {
  const adjustedNetIncome = grossSalary - pensionContribution;
  const personalAllowance = calculatePersonalAllowance(adjustedNetIncome);
  const taxableIncome = Math.max(0, adjustedNetIncome - personalAllowance);
  
  let tax = 0;
  let taxInBasicRate = 0;
  let taxInHigherRate = 0;
  let taxInAdditionalRate = 0;
  
  // Basic rate (20%)
  const basicRateBand = BASIC_RATE_THRESHOLD - personalAllowance;
  if (taxableIncome > 0) {
    const basicRateIncome = Math.min(taxableIncome, basicRateBand);
    taxInBasicRate = basicRateIncome * BASIC_RATE;
    tax += taxInBasicRate;
  }
  
  // Higher rate (40%)
  if (taxableIncome > basicRateBand) {
    const higherRateBand = HIGHER_RATE_THRESHOLD - BASIC_RATE_THRESHOLD;
    const higherRateIncome = Math.min(taxableIncome - basicRateBand, higherRateBand);
    taxInHigherRate = higherRateIncome * HIGHER_RATE;
    tax += taxInHigherRate;
  }
  
  // Additional rate (45%)
  if (taxableIncome > (HIGHER_RATE_THRESHOLD - personalAllowance)) {
    const additionalRateIncome = taxableIncome - (HIGHER_RATE_THRESHOLD - personalAllowance);
    taxInAdditionalRate = additionalRateIncome * ADDITIONAL_RATE;
    tax += taxInAdditionalRate;
  }
  
  // Calculate effective marginal rate (including 60% trap)
  const isInTaperZone = adjustedNetIncome > PERSONAL_ALLOWANCE_TAPER_START && 
                        adjustedNetIncome < PERSONAL_ALLOWANCE_TAPER_START + (PERSONAL_ALLOWANCE * 2);
  const effectiveMarginalRate = isInTaperZone ? 0.60 : 
                                (taxableIncome > (HIGHER_RATE_THRESHOLD - personalAllowance)) ? ADDITIONAL_RATE :
                                (taxableIncome > basicRateBand) ? HIGHER_RATE : BASIC_RATE;
  
  return {
    totalTax: tax,
    taxableIncome,
    personalAllowance,
    adjustedNetIncome,
    taxInBasicRate,
    taxInHigherRate,
    taxInAdditionalRate,
    effectiveMarginalRate,
    isIn60PercentTrap: isInTaperZone
  };
}

/**
 * Calculate National Insurance contributions
 * @param {number} grossSalary - Annual gross salary (before pension deduction if salary sacrifice)
 * @returns {object} NI breakdown
 */
export function calculateNationalInsurance(grossSalary) {
  if (grossSalary <= NI_LOWER_EARNINGS_LIMIT) {
    return {
      totalNI: 0,
      niBelow: 0,
      niAbove: 0
    };
  }
  
  let ni = 0;
  
  // 12% between lower and upper limits
  const earningsInBand = Math.min(grossSalary, NI_UPPER_EARNINGS_LIMIT) - NI_LOWER_EARNINGS_LIMIT;
  const niBelow = Math.max(0, earningsInBand * NI_RATE_BELOW_UPPER);
  ni += niBelow;
  
  // 2% above upper limit
  const niAbove = Math.max(0, (grossSalary - NI_UPPER_EARNINGS_LIMIT) * NI_RATE_ABOVE_UPPER);
  ni += niAbove;
  
  return {
    totalNI: ni,
    niBelow,
    niAbove
  };
}

/**
 * Calculate High Income Child Benefit Charge
 * @param {number} adjustedNetIncome - Gross income minus pension contributions
 * @param {number} numberOfChildren - Number of children
 * @returns {object} HICBC breakdown
 */
export function calculateHICBC(adjustedNetIncome, numberOfChildren) {
  if (numberOfChildren === 0) {
    return {
      charge: 0,
      childBenefit: 0,
      netBenefit: 0,
      chargePercentage: 0
    };
  }
  
  // Calculate annual child benefit
  const childBenefit = (CHILD_BENEFIT_ELDEST + 
                       (CHILD_BENEFIT_ADDITIONAL * Math.max(0, numberOfChildren - 1))) * 
                       WEEKS_PER_YEAR;
  
  // No charge below the threshold, full child benefit retained
  if (adjustedNetIncome <= HICBC_START_THRESHOLD) {
    return {
      charge: 0,
      childBenefit,
      netBenefit: childBenefit,
      chargePercentage: 0
    };
  }

  // Calculate charge
  let chargePercentage = 0;
  if (adjustedNetIncome >= HICBC_FULL_CHARGE_THRESHOLD) {
    chargePercentage = 1;
  } else if (adjustedNetIncome > HICBC_START_THRESHOLD) {
    const excessIncome = adjustedNetIncome - HICBC_START_THRESHOLD;
    chargePercentage = Math.min(1, (Math.floor(excessIncome / 100) * HICBC_TAPER_RATE));
  }
  
  const charge = childBenefit * chargePercentage;
  const netBenefit = childBenefit - charge;
  
  return {
    charge,
    childBenefit,
    netBenefit,
    chargePercentage
  };
}

/**
 * Check tax-free childcare eligibility
 * @param {number} adjustedNetIncome - Gross income minus pension contributions
 * @param {number} numberOfChildren - Number of children
 * @returns {object} Eligibility and value
 */
export function calculateTaxFreeChildcare(adjustedNetIncome, numberOfChildren) {
  const isEligible = adjustedNetIncome < TAX_FREE_CHILDCARE_THRESHOLD;
  const potentialValue = isEligible ? numberOfChildren * TAX_FREE_CHILDCARE_MAX_PER_CHILD : 0;
  
  return {
    isEligible,
    potentialValue,
    threshold: TAX_FREE_CHILDCARE_THRESHOLD
  };
}

/**
 * Calculate comprehensive tax position
 * @param {object} params - Calculation parameters
 * @returns {object} Complete breakdown
 */
export function calculateTaxPosition(params) {
  const {
    grossSalary,
    currentPensionPercent = 0,
    avcPercent = 0,
    numberOfChildren = 0,
    receivesChildBenefit = false,
    usesTaxFreeChildcare = false,
    studentLoanPlan = '',
    postgraduateLoan = false,
    greenCarAmount = 0,
    shareIncentiveAmount = 0
  } = params;

  const greenCarDeduction = Math.max(0, greenCarAmount || 0);
  const shareIncentiveDeduction = Math.max(0, shareIncentiveAmount || 0);
  const salaryAfterOtherBenefits = Math.max(0, grossSalary - greenCarDeduction - shareIncentiveDeduction);
  
  // Calculate pension contributions (salary sacrifice basis)
  const currentPension = grossSalary * (currentPensionPercent / 100);
  const avcContribution = grossSalary * (avcPercent / 100);
  const totalPension = currentPension + avcContribution;
  
  // Salary after pension deduction (for NI calculation in salary sacrifice)
  const salaryAfterPension = Math.max(0, salaryAfterOtherBenefits - totalPension);
  
  // Tax calculations
  const incomeTax = calculateIncomeTax(salaryAfterOtherBenefits, totalPension);
  const ni = calculateNationalInsurance(salaryAfterPension);
  const hicbc = receivesChildBenefit ? calculateHICBC(incomeTax.adjustedNetIncome, numberOfChildren) : {
    charge: 0, childBenefit: 0, netBenefit: 0, chargePercentage: 0
  };
  const taxFreeChildcare = usesTaxFreeChildcare ? calculateTaxFreeChildcare(incomeTax.adjustedNetIncome, numberOfChildren) : {
    isEligible: false, potentialValue: 0, threshold: TAX_FREE_CHILDCARE_THRESHOLD
  };
  
  // Calculate student loan repayments
  const loanPlans = [];
  if (studentLoanPlan) loanPlans.push(studentLoanPlan);
  if (postgraduateLoan) loanPlans.push('postgraduate');
  const studentLoanRepaymentsResult = calculateTotalLoanRepayments(salaryAfterPension, loanPlans);
  const studentLoanRepayments = studentLoanRepaymentsResult.total;
  
  // Calculate take-home pay
  const takeHomePay = salaryAfterOtherBenefits - incomeTax.totalTax - ni.totalNI - totalPension - hicbc.charge - studentLoanRepayments;
  
  return {
    grossSalary,
    salaryAfterOtherBenefits,
    totalPension,
    currentPension,
    avcContribution,
    greenCarDeduction,
    shareIncentiveDeduction,
    salaryAfterPension,
    adjustedNetIncome: incomeTax.adjustedNetIncome,
    personalAllowance: incomeTax.personalAllowance,
    incomeTax: incomeTax.totalTax,
    taxableIncome: incomeTax.taxableIncome,
    in60PercentTrap: incomeTax.isIn60PercentTrap,
    employeeNI: ni.totalNI,
    hicbcCharge: hicbc.charge,
    childBenefit: hicbc.childBenefit,
    netChildBenefit: hicbc.netBenefit,
    taxFreeChildcareEligible: taxFreeChildcare.isEligible,
    taxFreeChildcareValue: taxFreeChildcare.potentialValue,
    studentLoanRepayments,
    pensionContribution: totalPension,
    takeHomePay,
    totalDeductions: incomeTax.totalTax + ni.totalNI + totalPension + hicbc.charge + studentLoanRepayments + greenCarDeduction + shareIncentiveDeduction
  };
}

/**
 * Calculate savings from AVC contribution (compare with vs without)
 * @param {object} params - Parameters
 * @param {number} comparisonAvcPercent - AVC % to compare against
 * @returns {object} Savings breakdown
 */
export function calculateSavings(params, comparisonAvcPercent = 0) {
  const withAVC = calculateTaxPosition({ ...params, avcPercent: params.avcPercent });
  const withoutAVC = calculateTaxPosition({ ...params, avcPercent: comparisonAvcPercent });
  
  const taxSaved = withoutAVC.incomeTax - withAVC.incomeTax;
  const niSaved = withoutAVC.employeeNI - withAVC.employeeNI;
  const childBenefitSaved = withoutAVC.hicbcCharge - withAVC.hicbcCharge;
  
  // Tax-free childcare: if it changes from ineligible to eligible
  const taxFreeChildcareBenefit = (!withoutAVC.taxFreeChildcareEligible && withAVC.taxFreeChildcareEligible) 
    ? withAVC.taxFreeChildcareValue : 0;
  
  const avcCost = withAVC.avcContribution - withoutAVC.avcContribution;
  const totalSavings = taxSaved + niSaved + childBenefitSaved + taxFreeChildcareBenefit;
  const netCost = avcCost - totalSavings;
  const effectiveReturn = avcCost > 0 ? (totalSavings / avcCost) * 100 : 0;
  
  return {
    taxSaved,
    niSaved,
    childBenefitSaved,
    taxFreeChildcareBenefit,
    totalSavings,
    avcCost,
    netCost,
    effectiveReturn,
    withAVC,
    withoutAVC
  };
}
