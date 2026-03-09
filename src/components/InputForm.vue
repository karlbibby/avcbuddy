<template>
  <div class="input-form">
    <h2>Your Details</h2>
    
    <div class="form-section">
      <div class="form-group">
        <label for="salary">
          Annual Gross Salary (£)
          <span class="tooltip" title="Your annual salary before any deductions">ℹ️</span>
        </label>
        <input
          id="salary"
          type="number"
          :value="salary"
          @input="$emit('update:salary', parseFloat($event.target.value) || 0)"
          min="0"
          step="1000"
          placeholder="50000"
        />
      </div>

      <div class="form-group">
        <label for="currentPension">
          Current Pension Contribution (%)
          <span class="tooltip" title="Your existing pension contribution as % of salary">ℹ️</span>
        </label>
        <input
          id="currentPension"
          type="number"
          :value="currentPension"
          @input="$emit('update:currentPension', parseFloat($event.target.value) || 0)"
          min="0"
          max="100"
          step="0.5"
          placeholder="5"
        />
      </div>
    </div>

    <div class="form-section">
      <h3>Family & Benefits</h3>
      
      <div class="form-group">
        <label for="children">
          Number of Children
          <span class="tooltip" title="Children under 16 (or under 20 if in approved education/training)">ℹ️</span>
        </label>
        <input
          id="children"
          type="number"
          :value="numberOfChildren"
          @input="$emit('update:numberOfChildren', parseInt($event.target.value) || 0)"
          min="0"
          max="10"
          step="1"
        />
      </div>

      <div v-if="numberOfChildren > 0" class="form-group checkbox-group">
        <label>
          <input
            type="checkbox"
            :checked="claimChildBenefit"
            @change="$emit('update:claimChildBenefit', $event.target.checked)"
          />
          I receive Child Benefit
          <span class="tooltip" title="Check if you claim child benefit (affected by High Income Child Benefit Charge above £60k)">ℹ️</span>
        </label>
      </div>

      <div v-if="numberOfChildren > 0" class="form-group checkbox-group">
        <label>
          <input
            type="checkbox"
            :checked="useTaxFreeChildcare"
            @change="$emit('update:useTaxFreeChildcare', $event.target.checked)"
          />
          I use Tax-Free Childcare
          <span class="tooltip" title="Gov tops up 20p per 80p saved. Loses eligibility if either parent earns over £100k">ℹ️</span>
        </label>
      </div>
    </div>

    <div class="form-section">
      <h3>Student Loans</h3>
      
      <div class="form-group">
        <label for="undergraduateLoan">
          Undergraduate Loan
          <span class="tooltip" title="Select your undergraduate student loan plan type">ℹ️</span>
        </label>
        <select
          id="undergraduateLoan"
          :value="studentLoanPlan"
          @change="$emit('update:studentLoanPlan', $event.target.value)"
        >
          <option value="">None</option>
          <option value="plan1">Plan 1 (Pre-2012, Scotland)</option>
          <option value="plan2">Plan 2 (2012-2023, England/Wales)</option>
          <option value="plan4">Plan 4 (Scotland only)</option>
          <option value="plan5">Plan 5 (Post-2023, England/Wales)</option>
        </select>
      </div>

      <div class="form-group checkbox-group">
        <label>
          <input
            type="checkbox"
            :checked="postgraduateLoan"
            @change="$emit('update:postgraduateLoan', $event.target.checked)"
          />
          I have a Postgraduate Loan
          <span class="tooltip" title="Masters/PhD loan - 6% on income over £21k (can combine with undergraduate)">ℹ️</span>
        </label>
      </div>

      <div v-if="studentLoanPlan || postgraduateLoan" class="loan-info">
        <p class="info-text">
          💡 Student loans save {{ getTotalLoanRate }}% on salary sacrifice contributions
        </p>
      </div>
    </div>

    <div class="form-section">
      <h3>Other Salary Sacrifice Benefits</h3>

      <div class="form-group">
        <label for="greenCarAmount">
          Green Car Scheme (£ per year)
          <span class="tooltip" title="Annual amount deducted from gross pay for an eligible ultra-low emission company car scheme">ℹ️</span>
        </label>
        <input
          id="greenCarAmount"
          type="number"
          :value="greenCarAmount"
          @input="$emit('update:greenCarAmount', parseFloat($event.target.value) || 0)"
          min="0"
          step="100"
          placeholder="0"
        />
      </div>

      <div class="form-group">
        <label for="shareIncentiveAmount">
          Share Incentive Plan (£ per year)
          <span class="tooltip" title="Annual gross payroll deduction into an approved Share Incentive Plan (SIP)">ℹ️</span>
        </label>
        <input
          id="shareIncentiveAmount"
          type="number"
          :value="shareIncentiveAmount"
          @input="$emit('update:shareIncentiveAmount', parseFloat($event.target.value) || 0)"
          min="0"
          step="100"
          placeholder="0"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue';

export default {
  name: 'InputForm',
  props: {
    salary: {
      type: Number,
      required: true
    },
    currentPension: {
      type: Number,
      required: true
    },
    numberOfChildren: {
      type: Number,
      required: true
    },
    claimChildBenefit: {
      type: Boolean,
      required: true
    },
    useTaxFreeChildcare: {
      type: Boolean,
      required: true
    },
    studentLoanPlan: {
      type: String,
      required: true
    },
    postgraduateLoan: {
      type: Boolean,
      required: true
    },
    greenCarAmount: {
      type: Number,
      required: true
    },
    shareIncentiveAmount: {
      type: Number,
      required: true
    }
  },
  emits: [
    'update:salary',
    'update:currentPension',
    'update:numberOfChildren',
    'update:claimChildBenefit',
    'update:useTaxFreeChildcare',
    'update:studentLoanPlan',
    'update:postgraduateLoan',
    'update:greenCarAmount',
    'update:shareIncentiveAmount'
  ],
  setup(props) {
    const getTotalLoanRate = computed(() => {
      let rate = 0;
      if (props.studentLoanPlan) rate += 9;
      if (props.postgraduateLoan) rate += 6;
      return rate;
    });

    return {
      getTotalLoanRate
    };
  }
};
</script>

<style scoped>
.input-form {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

h2 {
  margin-top: 0;
  color: #2c3e50;
  font-size: 1.5rem;
}

h3 {
  color: #34495e;
  font-size: 1.2rem;
  margin-top: 1.5rem;
  margin-bottom: 1rem;
  border-bottom: 2px solid #3498db;
  padding-bottom: 0.5rem;
}

.form-section {
  margin-bottom: 1.5rem;
}

.form-group {
  margin-bottom: 1rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #2c3e50;
  font-size: 0.95rem;
}

input[type="number"],
select {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  transition: border-color 0.3s;
  box-sizing: border-box;
}

input[type="number"]:focus,
select:focus {
  outline: none;
  border-color: #3498db;
}

.checkbox-group {
  display: flex;
  align-items: center;
}

.checkbox-group label {
  display: flex;
  align-items: center;
  margin-bottom: 0;
  font-weight: normal;
  cursor: pointer;
}

.checkbox-group input[type="checkbox"] {
  width: auto;
  margin-right: 0.5rem;
  cursor: pointer;
}

.tooltip {
  display: inline-block;
  margin-left: 0.25rem;
  cursor: help;
  color: #3498db;
  font-size: 0.9rem;
}

.error {
  display: block;
  color: #e74c3c;
  font-size: 0.85rem;
  margin-top: 0.25rem;
}

.loan-info {
  background: #e8f4fd;
  padding: 0.75rem;
  border-radius: 4px;
  margin-top: 1rem;
}

.info-text {
  margin: 0;
  color: #2c3e50;
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .input-form {
    padding: 1rem;
  }

  h2 {
    font-size: 1.25rem;
  }

  h3 {
    font-size: 1.1rem;
  }
}
</style>
