<template>
  <div class="avc-slider">
    <div class="slider-header">
      <h3>AVC Contribution</h3>
      <div class="value-display">
        <div class="percentage">{{ avcPercent.toFixed(1) }}%</div>
        <div class="amount">£{{ avcAmount.toFixed(2) }} per year</div>
        <div class="monthly">£{{ monthlyAmount.toFixed(2) }} per month</div>
      </div>
    </div>

    <div class="slider-container">
      <input
        type="range"
        :min="0"
        :max="maxPercent"
        :step="0.1"
        :value="avcPercent"
        @input="handleSliderChange"
        class="slider"
      />
      <div class="slider-labels">
        <span>0%</span>
        <span>{{ (maxPercent / 2).toFixed(0) }}%</span>
        <span>{{ maxPercent.toFixed(0) }}%</span>
      </div>
    </div>

    <div v-if="thresholdMarkers.length > 0" class="threshold-markers">
      <div class="markers-label">Key thresholds:</div>
      <div class="markers-list">
        <button
          v-for="marker in thresholdMarkers"
          :key="marker.percent"
          @click="setToThreshold(marker.percent)"
          class="marker-btn"
          :class="{ active: isNearThreshold(marker.percent) }"
          :title="marker.tooltip"
        >
          {{ marker.label }}
        </button>
      </div>
    </div>

    <div v-if="exceedsAllowance" class="warning">
      ⚠️ Total pension contributions exceed annual allowance of £60,000
    </div>
  </div>
</template>

<script>
import { computed } from 'vue';
import { BASIC_RATE_THRESHOLD, PENSION_ANNUAL_ALLOWANCE } from '../utils/thresholds.js';

export default {
  name: 'AVCSlider',
  props: {
    grossSalary: {
      type: Number,
      required: true
    },
    currentPensionPercent: {
      type: Number,
      default: 0
    },
    avcPercent: {
      type: Number,
      default: 0
    },
    recommendedPercent: {
      type: Number,
      default: null
    }
  },
  emits: ['update:avcPercent'],
  setup(props, { emit }) {
    const currentPension = computed(() => 
      props.grossSalary * (props.currentPensionPercent / 100)
    );

    const maxAvcAmount = computed(() => 
      Math.max(0, PENSION_ANNUAL_ALLOWANCE - currentPension.value)
    );

    const maxPercent = computed(() => 
      Math.min(20, (maxAvcAmount.value / props.grossSalary) * 100)
    );

    const avcAmount = computed(() => 
      props.grossSalary * (props.avcPercent / 100)
    );

    const monthlyAmount = computed(() => 
      avcAmount.value / 12
    );

    const totalPension = computed(() => 
      currentPension.value + avcAmount.value
    );

    const exceedsAllowance = computed(() => 
      totalPension.value > PENSION_ANNUAL_ALLOWANCE
    );

    // Calculate threshold markers (e.g., to hit £60k, £100k adjusted income)
    const thresholdMarkers = computed(() => {
      const markers = [];
      const adjustedIncome = props.grossSalary - currentPension.value;

      // Marker to avoid 40% tax (if above basic-rate threshold)
      if (adjustedIncome > BASIC_RATE_THRESHOLD) {
        const needed = adjustedIncome - BASIC_RATE_THRESHOLD;
        const percent = (needed / props.grossSalary) * 100;
        if (percent <= maxPercent.value) {
          markers.push({
            percent,
            label: 'Avoid 40% tax',
            tooltip: `Adjusted income to £${BASIC_RATE_THRESHOLD.toLocaleString()} (stay in basic-rate tax band)`
          });
        }
      }

      // Marker to hit £60k (if above it)
      if (adjustedIncome > 60000) {
        const needed = adjustedIncome - 60000;
        const percent = (needed / props.grossSalary) * 100;
        if (percent <= maxPercent.value) {
          markers.push({
            percent,
            label: '£60k',
            tooltip: 'Adjusted income to £60k (avoid child benefit charge)'
          });
        }
      }

      // Marker to hit £100k (if above it)
      if (adjustedIncome > 100000) {
        const needed = adjustedIncome - 100000;
        const percent = (needed / props.grossSalary) * 100;
        if (percent <= maxPercent.value) {
          markers.push({
            percent,
            label: '£100k',
            tooltip: 'Adjusted income to £100k (restore full personal allowance)'
          });
        }
      }

      // Recommended marker
      if (props.recommendedPercent && 
          props.recommendedPercent > 0 && 
          props.recommendedPercent <= maxPercent.value) {
        markers.push({
          percent: props.recommendedPercent,
          label: '⭐ Recommended',
          tooltip: 'Optimal contribution based on your circumstances'
        });
      }

      return markers.sort((a, b) => a.percent - b.percent);
    });

    const handleSliderChange = (event) => {
      const value = parseFloat(event.target.value);
      emit('update:avcPercent', value);
    };

    const setToThreshold = (percent) => {
      emit('update:avcPercent', percent);
    };

    const isNearThreshold = (threshold) => {
      return Math.abs(props.avcPercent - threshold) < 0.5;
    };

    return {
      maxPercent,
      avcAmount,
      monthlyAmount,
      exceedsAllowance,
      thresholdMarkers,
      handleSliderChange,
      setToThreshold,
      isNearThreshold
    };
  }
};
</script>

<style scoped>
.avc-slider {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.slider-header {
  margin-bottom: 1.5rem;
}

h3 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
  font-size: 1.3rem;
}

.value-display {
  text-align: center;
  padding: 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  color: white;
}

.percentage {
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
}

.amount {
  font-size: 1.2rem;
  font-weight: 600;
}

.monthly {
  font-size: 1rem;
  opacity: 0.9;
  margin-top: 0.25rem;
}

.slider-container {
  margin: 1.5rem 0;
}

.slider {
  width: 100%;
  height: 8px;
  border-radius: 4px;
  background: #ddd;
  outline: none;
  -webkit-appearance: none;
}

.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #667eea;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s;
}

.slider::-webkit-slider-thumb:hover {
  transform: scale(1.2);
}

.slider::-moz-range-thumb {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #667eea;
  cursor: pointer;
  border: none;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.slider-labels {
  display: flex;
  justify-content: space-between;
  margin-top: 0.5rem;
  font-size: 0.85rem;
  color: #7f8c8d;
}

.threshold-markers {
  margin-top: 1.5rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 4px;
}

.markers-label {
  font-size: 0.9rem;
  color: #7f8c8d;
  margin-bottom: 0.75rem;
}

.markers-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.marker-btn {
  padding: 0.5rem 1rem;
  border: 2px solid #3498db;
  background: white;
  color: #3498db;
  border-radius: 20px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  transition: all 0.2s;
}

.marker-btn:hover {
  background: #3498db;
  color: white;
  transform: translateY(-2px);
}

.marker-btn.active {
  background: #3498db;
  color: white;
}

.warning {
  margin-top: 1rem;
  padding: 0.75rem;
  background: #fff3cd;
  border: 1px solid #ffc107;
  border-radius: 4px;
  color: #856404;
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .avc-slider {
    padding: 1rem;
  }

  .percentage {
    font-size: 2rem;
  }

  .amount {
    font-size: 1rem;
  }

  .markers-list {
    flex-direction: column;
  }

  .marker-btn {
    width: 100%;
  }
}
</style>
