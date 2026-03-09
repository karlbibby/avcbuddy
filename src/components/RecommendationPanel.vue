<template>
  <div class="recommendation-panel">
    <div class="panel-header">
      <h2>💡 Recommendation</h2>
    </div>

    <div v-if="recommendation" class="recommendation-content">
      <div class="recommended-value">
        <div class="label">Optimal AVC Contribution</div>
        <div class="value">{{ recommendation.recommendedAvcPercent.toFixed(1) }}%</div>
        <div class="amount">£{{ recommendation.recommendedAvcAmount.toFixed(2) }} per year</div>
        <div class="monthly">£{{ (recommendation.recommendedAvcAmount / 12).toFixed(2) }} per month</div>
      </div>

      <div class="benefit-summary">
        <div class="benefit-card">
          <div class="benefit-label">Total Annual Benefit</div>
          <div class="benefit-value">£{{ recommendation.totalBenefit.toFixed(2) }}</div>
          <div class="benefit-percent">
            {{ recommendation.effectiveReturn.toFixed(1) }}% effective return
          </div>
        </div>
      </div>

      <div class="reasons">
        <h3>Why this amount?</h3>
        <ul>
          <li v-for="(reason, index) in recommendation.reasons" :key="index">
            {{ reason }}
          </li>
        </ul>
      </div>

      <div v-if="recommendation.savingsBreakdown" class="savings-breakdown">
        <h3>Savings Breakdown</h3>
        <table>
          <tbody>
            <tr v-if="recommendation.savingsBreakdown.tax > 0">
              <td>Income Tax Relief</td>
              <td class="amount-cell">£{{ recommendation.savingsBreakdown.tax.toFixed(2) }}</td>
            </tr>
            <tr v-if="recommendation.savingsBreakdown.ni > 0">
              <td>National Insurance Savings</td>
              <td class="amount-cell">£{{ recommendation.savingsBreakdown.ni.toFixed(2) }}</td>
            </tr>
            <tr v-if="recommendation.savingsBreakdown.childBenefit > 0">
              <td>HICBC Avoided (annual)</td>
              <td class="amount-cell">£{{ recommendation.savingsBreakdown.childBenefit.toFixed(2) }}</td>
            </tr>
            <tr v-if="recommendation.savingsBreakdown.taxFreeChildcare > 0">
              <td>Tax-Free Childcare Eligibility</td>
              <td class="amount-cell">£{{ recommendation.savingsBreakdown.taxFreeChildcare.toFixed(2) }}</td>
            </tr>
            <tr v-if="recommendation.savingsBreakdown.studentLoan > 0">
              <td>Student Loan Savings</td>
              <td class="amount-cell">£{{ recommendation.savingsBreakdown.studentLoan.toFixed(2) }}</td>
            </tr>
            <tr class="total-row">
              <td><strong>Total Benefit</strong></td>
              <td class="amount-cell"><strong>£{{ recommendation.totalBenefit.toFixed(2) }}</strong></td>
            </tr>
            <tr class="cost-row">
              <td>AVC Contribution</td>
              <td class="amount-cell">£{{ recommendation.recommendedAvcAmount.toFixed(2) }}</td>
            </tr>
            <tr class="net-row">
              <td><strong>Net Cost</strong></td>
              <td class="amount-cell">
                <strong>£{{ (recommendation.recommendedAvcAmount - recommendation.totalBenefit).toFixed(2) }}</strong>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="showChildBenefitComparison()" class="child-benefit-summary">
        <h3>Child Benefit (Net Received)</h3>
        <div class="child-benefit-grid">
          <div class="child-benefit-item">
            <div class="child-benefit-label">Without recommendation</div>
            <div class="child-benefit-value">£{{ (currentTaxPosition.netChildBenefit / 12).toFixed(2) }}/month</div>
            <div class="child-benefit-sub">£{{ currentTaxPosition.netChildBenefit.toFixed(2) }} per year</div>
          </div>
          <div class="child-benefit-item highlight">
            <div class="child-benefit-label">With recommendation</div>
            <div class="child-benefit-value">£{{ (optimalTaxPosition.netChildBenefit / 12).toFixed(2) }}/month</div>
            <div class="child-benefit-sub">£{{ optimalTaxPosition.netChildBenefit.toFixed(2) }} per year</div>
          </div>
        </div>
      </div>

      <div v-if="recommendation.exceedsAllowance" class="alert alert-warning">
        ⚠️ <strong>Warning:</strong> This recommendation would exceed the annual pension allowance of £60,000. 
        Consider reducing to stay within limits.
      </div>

      <button @click="applyRecommendation" class="apply-btn">
        Apply Recommendation
      </button>
    </div>

    <div v-else class="no-recommendation">
      <p>Enter your details to see personalized recommendations</p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'RecommendationPanel',
  props: {
    recommendation: {
      type: Object,
      default: null
    },
    currentTaxPosition: {
      type: Object,
      default: null
    },
    optimalTaxPosition: {
      type: Object,
      default: null
    }
  },
  emits: ['apply-recommendation'],
  setup(props, { emit }) {
    const showChildBenefitComparison = () => {
      return !!(
        props.currentTaxPosition &&
        props.optimalTaxPosition &&
        props.currentTaxPosition.childBenefit > 0
      );
    };

    const applyRecommendation = () => {
      if (props.recommendation) {
        emit('apply-recommendation', props.recommendation.recommendedAvcPercent);
      }
    };

    return {
      showChildBenefitComparison,
      applyRecommendation
    };
  }
};
</script>

<style scoped>
.recommendation-panel {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.panel-header {
  margin-bottom: 1.5rem;
}

h2 {
  margin: 0;
  color: #2c3e50;
  font-size: 1.5rem;
}

h3 {
  color: #34495e;
  font-size: 1.1rem;
  margin-top: 1.5rem;
  margin-bottom: 0.75rem;
}

.recommended-value {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1.5rem;
  border-radius: 8px;
  text-align: center;
  margin-bottom: 1.5rem;
}

.recommended-value .label {
  font-size: 0.9rem;
  opacity: 0.9;
  margin-bottom: 0.5rem;
}

.recommended-value .value {
  font-size: 3rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
}

.recommended-value .amount {
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.recommended-value .monthly {
  font-size: 1rem;
  opacity: 0.9;
}

.benefit-summary {
  margin-bottom: 1.5rem;
}

.benefit-card {
  background: #d4edda;
  border: 2px solid #28a745;
  border-radius: 8px;
  padding: 1rem;
  text-align: center;
}

.benefit-label {
  font-size: 0.9rem;
  color: #155724;
  margin-bottom: 0.5rem;
}

.benefit-value {
  font-size: 2rem;
  font-weight: bold;
  color: #155724;
  margin-bottom: 0.25rem;
}

.benefit-percent {
  font-size: 1rem;
  color: #155724;
  font-weight: 600;
}

.reasons {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1.5rem;
}

.reasons ul {
  margin: 0.5rem 0 0 0;
  padding-left: 1.5rem;
}

.reasons li {
  margin-bottom: 0.5rem;
  color: #2c3e50;
}

.savings-breakdown {
  margin-bottom: 1.5rem;
}

table {
  width: 100%;
  border-collapse: collapse;
}

tbody tr {
  border-bottom: 1px solid #e9ecef;
}

td {
  padding: 0.75rem 0;
  color: #2c3e50;
}

.amount-cell {
  text-align: right;
  font-family: 'Courier New', monospace;
}

.total-row {
  border-top: 2px solid #28a745;
  background: #d4edda;
}

.cost-row {
  color: #6c757d;
}

.net-row {
  border-top: 2px solid #2c3e50;
  background: #e9ecef;
}

.child-benefit-summary {
  margin-bottom: 1.5rem;
  padding: 1rem;
  border: 1px solid #dfe6e9;
  border-radius: 6px;
  background: #f8fafc;
}

.child-benefit-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.child-benefit-item {
  padding: 0.75rem;
  border: 1px solid #dfe6e9;
  border-radius: 6px;
  background: white;
}

.child-benefit-item.highlight {
  border-color: #28a745;
  background: #f2fbf5;
}

.child-benefit-label {
  font-size: 0.85rem;
  color: #5a6772;
}

.child-benefit-value {
  font-size: 1.2rem;
  font-weight: 700;
  color: #2c3e50;
  margin-top: 0.25rem;
}

.child-benefit-sub {
  font-size: 0.85rem;
  color: #7f8c8d;
  margin-top: 0.2rem;
}

.alert {
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1rem;
}

.alert-warning {
  background: #fff3cd;
  border: 1px solid #ffc107;
  color: #856404;
}

.apply-btn {
  width: 100%;
  padding: 1rem;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.apply-btn:hover {
  background: #218838;
}

.no-recommendation {
  text-align: center;
  padding: 2rem;
  color: #7f8c8d;
}

@media (max-width: 768px) {
  .recommendation-panel {
    padding: 1rem;
  }

  .recommended-value .value {
    font-size: 2.5rem;
  }

  .benefit-value {
    font-size: 1.5rem;
  }

  .child-benefit-grid {
    grid-template-columns: 1fr;
  }
}
</style>
