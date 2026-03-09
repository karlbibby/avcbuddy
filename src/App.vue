<template>
  <div id="app">
    <header class="app-header">
      <div class="container">
        <h1>🎯 AVC Buddy</h1>
        <p class="tagline">Optimize Your Pension Contributions for Maximum Tax Efficiency</p>
        <p class="tax-year">UK Tax Year 2025/26 (England, Wales & Northern Ireland)</p>
      </div>
    </header>

    <main class="container">
      <!-- Input Section -->
      <section class="section">
        <InputForm
          v-model:salary="salary"
          v-model:currentPension="currentPension"
          v-model:numberOfChildren="numberOfChildren"
          v-model:claimChildBenefit="claimChildBenefit"
          v-model:useTaxFreeChildcare="useTaxFreeChildcare"
          v-model:studentLoanPlan="studentLoanPlan"
          v-model:postgraduateLoan="postgraduateLoan"
          v-model:greenCarAmount="greenCarAmount"
          v-model:shareIncentiveAmount="shareIncentiveAmount"
        />
      </section>

      <!-- Threshold Visualization -->
      <section v-if="salary > 0" class="section">
        <ThresholdIndicator
          :adjusted-net-income="currentTaxPosition.adjustedNetIncome"
          :gross-salary="grossSalaryAfterPension"
        />
      </section>

      <!-- Recommendation Panel -->
      <section v-if="salary > 0 && optimal" class="section">
        <RecommendationPanel
          :recommendation="optimal"
          :current-tax-position="currentTaxPosition"
          :optimal-tax-position="optimalTaxPosition"
          :salary="salary"
          :current-pension="currentPension"
          @apply-recommendation="applyRecommendation"
        />
      </section>

      <!-- AVC Slider -->
      <section v-if="salary > 0" class="section">
        <AVCSlider
          v-model:avc-percent="avcPercent"
          :gross-salary="salary"
          :current-pension-percent="currentPension"
          :recommended-percent="optimal?.recommendedAvcPercent || 0"
        />
      </section>

      <!-- Charts Grid -->
      <section v-if="salary > 0" class="section charts-grid">
        <TaxBreakdownChart
          :tax-position="sliderTaxPosition"
          :gross-salary="grossSalaryAfterPensionAndAVC"
          title="Income Breakdown with AVC"
        />
        <SavingsChart
          :savings-data="sliderSavings"
          title="AVC Savings Breakdown"
        />
      </section>

      <!-- Comparison Section -->
      <section v-if="salary > 0 && avcPercent > 0" class="section">
        <div class="comparison-card">
          <h3>Before vs After Comparison</h3>
          <div class="comparison-grid">
            <div class="comparison-item">
              <div class="comparison-label">Without AVC</div>
              <div class="comparison-value">£{{ currentTaxPosition.takeHomePay.toFixed(2) }}</div>
              <div class="comparison-sublabel">£{{ (currentTaxPosition.takeHomePay / 12).toFixed(2) }} per month</div>
            </div>
            <div class="comparison-arrow">→</div>
            <div class="comparison-item highlight">
              <div class="comparison-label">With {{ avcPercent.toFixed(1) }}% AVC</div>
              <div class="comparison-value">£{{ sliderTaxPosition.takeHomePay.toFixed(2) }}</div>
              <div class="comparison-sublabel">£{{ (sliderTaxPosition.takeHomePay / 12).toFixed(2) }} per month</div>
            </div>
          </div>
          <div class="comparison-summary">
            <div class="summary-row">
              <span>AVC Contribution:</span>
              <strong>£{{ (salary * avcPercent / 100).toFixed(2) }}</strong>
            </div>
            <div class="summary-row">
              <span>Net Cost:</span>
              <strong>£{{ (sliderSavings.netCost).toFixed(2) }}</strong>
            </div>
            <div class="summary-row benefit">
              <span>Total Benefit:</span>
              <strong>£{{ (sliderSavings.totalSavings).toFixed(2) }}</strong>
            </div>
            <div class="summary-row benefit">
              <span>Effective Return:</span>
              <strong>{{ (sliderSavings.effectiveReturnPercent).toFixed(1) }}%</strong>
            </div>
          </div>
        </div>
      </section>

      <!-- Information Footer -->
      <section class="section info-footer">
        <div class="info-card">
          <h4>How This Works</h4>
          <ul>
            <li><strong>Salary Sacrifice:</strong> Your AVC reduces both your taxable income and National Insurance contributions</li>
            <li><strong>Tax Relief:</strong> You receive tax relief at your marginal rate (20%, 40%, or 45%)</li>
            <li><strong>60% Trap:</strong> Between £100k-£125k, personal allowance tapers, creating an effective 60% marginal rate</li>
            <li><strong>Child Benefit:</strong> High Income Child Benefit Charge applies between £60k-£80k</li>
            <li><strong>Student Loans:</strong> Calculated on gross salary before pension deductions - AVCs reduce repayments</li>
            <li><strong>Tax-Free Childcare:</strong> Eligibility lost above £100k adjusted net income</li>
          </ul>
        </div>
        <div class="info-card">
          <h4>Important Notes</h4>
          <ul>
            <li>Annual allowance is £60,000 for most people (tapers above £260k income)</li>
            <li>Lifetime allowance test has been removed from April 2024</li>
            <li>These calculations assume employer pension scheme accepts salary sacrifice AVCs</li>
            <li>Scottish Income Tax rates differ - this calculator uses England/Wales/NI rates</li>
            <li>Always verify with your pension scheme administrator before making changes</li>
            <li>Consider seeking professional financial advice for complex situations</li>
          </ul>
        </div>
      </section>
    </main>

    <footer class="app-footer">
      <div class="container">
        <p>AVC Buddy - UK Pension Tax Optimization Calculator</p>
        <p class="disclaimer">
          This calculator is for informational purposes only and does not constitute financial advice.
          Always consult with a qualified financial advisor before making pension decisions.
        </p>
      </div>
    </footer>
  </div>
</template>

<script>
import { ref, computed, watch } from 'vue';
import InputForm from './components/InputForm.vue';
import AVCSlider from './components/AVCSlider.vue';
import RecommendationPanel from './components/RecommendationPanel.vue';
import TaxBreakdownChart from './components/TaxBreakdownChart.vue';
import SavingsChart from './components/SavingsChart.vue';
import ThresholdIndicator from './components/ThresholdIndicator.vue';
import { calculateTaxPosition, calculateSavings } from './utils/taxCalculator';
import { findOptimalAVC, calculateBenefitAtPercent } from './utils/avcOptimizer';

export default {
  name: 'App',
  components: {
    InputForm,
    AVCSlider,
    RecommendationPanel,
    TaxBreakdownChart,
    SavingsChart,
    ThresholdIndicator
  },
  setup() {
    // Form inputs
    const salary = ref(75000);
    const currentPension = ref(5);
    const numberOfChildren = ref(0);
    const claimChildBenefit = ref(false);
    const useTaxFreeChildcare = ref(false);
    const studentLoanPlan = ref('');
    const postgraduateLoan = ref(false);
    const greenCarAmount = ref(0);
    const shareIncentiveAmount = ref(0);

    // AVC slider value
    const avcPercent = ref(0);

    // Calculate gross salary after current pension
    const grossSalaryAfterPension = computed(() => {
      return salary.value - (salary.value * currentPension.value / 100);
    });

    // Calculate gross salary after current pension + AVC
    const grossSalaryAfterPensionAndAVC = computed(() => {
      return salary.value - (salary.value * (currentPension.value + avcPercent.value) / 100);
    });

    // Current tax position (no AVC)
    const currentTaxPosition = computed(() => {
      return calculateTaxPosition({
        grossSalary: salary.value,
        currentPensionPercent: currentPension.value,
        avcPercent: 0,
        numberOfChildren: numberOfChildren.value,
        receivesChildBenefit: claimChildBenefit.value,
        usesTaxFreeChildcare: useTaxFreeChildcare.value,
        studentLoanPlan: studentLoanPlan.value,
        postgraduateLoan: postgraduateLoan.value,
        greenCarAmount: greenCarAmount.value,
        shareIncentiveAmount: shareIncentiveAmount.value
      });
    });

    // Tax position with slider AVC
    const sliderTaxPosition = computed(() => {
      return calculateTaxPosition({
        grossSalary: salary.value,
        currentPensionPercent: currentPension.value,
        avcPercent: avcPercent.value,
        numberOfChildren: numberOfChildren.value,
        receivesChildBenefit: claimChildBenefit.value,
        usesTaxFreeChildcare: useTaxFreeChildcare.value,
        studentLoanPlan: studentLoanPlan.value,
        postgraduateLoan: postgraduateLoan.value,
        greenCarAmount: greenCarAmount.value,
        shareIncentiveAmount: shareIncentiveAmount.value
      });
    });

    // Calculate optimal AVC
    const optimal = computed(() => {
      if (salary.value === 0) return null;
      
      return findOptimalAVC(
        salary.value,
        currentPension.value,
        numberOfChildren.value,
        claimChildBenefit.value,
        useTaxFreeChildcare.value,
        studentLoanPlan.value,
        postgraduateLoan.value,
        greenCarAmount.value,
        shareIncentiveAmount.value
      );
    });

    // Optimal tax position
    const optimalTaxPosition = computed(() => {
      if (!optimal.value) return null;
      
      return calculateTaxPosition({
        grossSalary: salary.value,
        currentPensionPercent: currentPension.value,
        avcPercent: optimal.value.recommendedAvcPercent,
        numberOfChildren: numberOfChildren.value,
        receivesChildBenefit: claimChildBenefit.value,
        usesTaxFreeChildcare: useTaxFreeChildcare.value,
        studentLoanPlan: studentLoanPlan.value,
        postgraduateLoan: postgraduateLoan.value,
        greenCarAmount: greenCarAmount.value,
        shareIncentiveAmount: shareIncentiveAmount.value
      });
    });

    // Savings at slider position
    const sliderSavings = computed(() => {
      return calculateBenefitAtPercent(
        salary.value,
        currentPension.value,
        avcPercent.value,
        numberOfChildren.value,
        claimChildBenefit.value,
        useTaxFreeChildcare.value,
        studentLoanPlan.value,
        postgraduateLoan.value,
        greenCarAmount.value,
        shareIncentiveAmount.value
      );
    });

    // Apply recommendation
    const applyRecommendation = () => {
      if (optimal.value) {
        avcPercent.value = optimal.value.recommendedAvcPercent;
      }
    };

    // Watch for optimal changes and suggest updating slider
    watch(optimal, (newOptimal) => {
      if (newOptimal && avcPercent.value === 0) {
        // Auto-apply recommendation on first calculation
        avcPercent.value = newOptimal.recommendedAvcPercent;
      }
    });

    return {
      salary,
      currentPension,
      numberOfChildren,
      claimChildBenefit,
      useTaxFreeChildcare,
      studentLoanPlan,
      postgraduateLoan,
      greenCarAmount,
      shareIncentiveAmount,
      avcPercent,
      grossSalaryAfterPension,
      grossSalaryAfterPensionAndAVC,
      currentTaxPosition,
      sliderTaxPosition,
      optimal,
      optimalTaxPosition,
      sliderSavings,
      applyRecommendation
    };
  }
};
</script>

<style>
/* Global Styles */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  line-height: 1.6;
  color: #2c3e50;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

/* Header */
.app-header {
  background: rgba(255, 255, 255, 0.95);
  padding: 2rem 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.app-header h1 {
  font-size: 2.5rem;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.tagline {
  font-size: 1.1rem;
  color: #7f8c8d;
  margin-bottom: 0.25rem;
}

.tax-year {
  font-size: 0.9rem;
  color: #95a5a6;
  font-style: italic;
}

/* Main Content */
main {
  flex: 1;
  padding: 2rem 0;
}

.section {
  margin-bottom: 2rem;
}

/* Charts Grid */
.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
}

/* Comparison Card */
.comparison-card {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.comparison-card h3 {
  margin-bottom: 1.5rem;
  color: #2c3e50;
  font-size: 1.3rem;
}

.comparison-grid {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 1.5rem;
  align-items: center;
  margin-bottom: 2rem;
}

.comparison-item {
  text-align: center;
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 8px;
}

.comparison-item.highlight {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.comparison-label {
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
  opacity: 0.8;
}

.comparison-value {
  font-size: 2rem;
  font-weight: bold;
  margin-bottom: 0.25rem;
  font-family: 'Courier New', monospace;
}

.comparison-sublabel {
  font-size: 0.85rem;
  opacity: 0.7;
}

.comparison-arrow {
  font-size: 2rem;
  color: #7f8c8d;
}

.comparison-summary {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e9ecef;
}

.summary-row:last-child {
  border-bottom: none;
}

.summary-row.benefit {
  color: #27ae60;
  font-size: 1.1rem;
}

/* Info Footer */
.info-footer {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
}

.info-card {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.info-card h4 {
  color: #2c3e50;
  margin-bottom: 1rem;
  font-size: 1.2rem;
}

.info-card ul {
  list-style: none;
  padding: 0;
}

.info-card li {
  margin-bottom: 0.75rem;
  padding-left: 1.5rem;
  position: relative;
  font-size: 0.95rem;
  color: #555;
}

.info-card li:before {
  content: '•';
  position: absolute;
  left: 0;
  color: #667eea;
  font-weight: bold;
  font-size: 1.2rem;
}

/* Footer */
.app-footer {
  background: rgba(255, 255, 255, 0.95);
  padding: 2rem 0;
  text-align: center;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
}

.app-footer p {
  margin: 0.5rem 0;
  color: #7f8c8d;
  font-size: 0.9rem;
}

.disclaimer {
  font-size: 0.8rem !important;
  font-style: italic;
  max-width: 800px;
  margin: 1rem auto 0 !important;
}

/* Responsive Design */
@media (max-width: 768px) {
  .app-header h1 {
    font-size: 1.8rem;
  }

  .tagline {
    font-size: 1rem;
  }

  .charts-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .comparison-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .comparison-arrow {
    transform: rotate(90deg);
  }

  .info-footer {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
}
</style>
