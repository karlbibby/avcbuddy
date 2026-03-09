<template>
  <div class="threshold-indicator">
    <h3>Tax Threshold Zones</h3>
    <div class="timeline-container">
      <div class="timeline">
        <!-- Zone backgrounds -->
        <div class="zone zone-normal" :style="{ width: '40%' }"></div>
        <div class="zone zone-hicbc" :style="{ width: '20%' }"></div>
        <div class="zone zone-sixty-trap" :style="{ width: '20%' }"></div>
        <div class="zone zone-additional" :style="{ width: '20%' }"></div>
        
        <!-- Threshold markers -->
        <div 
          v-for="threshold in thresholds" 
          :key="threshold.value"
          class="threshold-marker"
          :style="{ left: threshold.position + '%' }"
          :class="{ 'active': isNearThreshold(threshold.value) }"
        >
          <div class="threshold-line"></div>
          <div class="threshold-label">
            <div class="threshold-amount">£{{ (threshold.value / 1000).toFixed(0) }}k</div>
            <div class="threshold-name">{{ threshold.name }}</div>
          </div>
        </div>

        <!-- Current position marker -->
        <div 
          class="position-marker"
          :style="{ left: currentPosition + '%' }"
        >
          <div class="position-arrow">▼</div>
          <div class="position-label">
            £{{ adjustedNetIncome.toFixed(2) }}
          </div>
        </div>
      </div>
    </div>

    <!-- Zone descriptions -->
    <div class="zones-info">
      <div class="zone-info">
        <div class="zone-badge normal">Normal</div>
        <p>Standard tax rates apply</p>
      </div>
      <div class="zone-info">
        <div class="zone-badge hicbc">HICBC Zone</div>
        <p>Child Benefit starts tapering (£60k-£80k)</p>
      </div>
      <div class="zone-info">
        <div class="zone-badge sixty">60% Trap</div>
        <p>Personal allowance taper creates 60% rate (£100k-£125k)</p>
      </div>
      <div class="zone-info">
        <div class="zone-badge additional">Additional Rate</div>
        <p>45% tax rate applies (£125k+)</p>
      </div>
    </div>

    <!-- Current zone alert -->
    <div v-if="currentZone" class="current-zone-alert" :class="currentZone.class">
      <strong>{{ currentZone.title }}</strong>
      <p>{{ currentZone.message }}</p>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue';
import { KEY_THRESHOLDS } from '../utils/thresholds';

export default {
  name: 'ThresholdIndicator',
  props: {
    adjustedNetIncome: {
      type: Number,
      required: true
    },
    grossSalary: {
      type: Number,
      required: true
    }
  },
  setup(props) {
    const thresholds = [
      { value: 60000, name: 'HICBC Start', position: 40 },
      { value: 80000, name: 'Full HICBC', position: 60 },
      { value: 100000, name: '60% Trap', position: 75 },
      { value: 125140, name: 'Allowance Gone', position: 90 }
    ];

    const maxIncome = 150000;

    const currentPosition = computed(() => {
      const position = Math.min((props.adjustedNetIncome / maxIncome) * 100, 100);
      return Math.max(position, 2); // Minimum 2% to keep it visible
    });

    const isNearThreshold = (thresholdValue) => {
      const difference = Math.abs(props.adjustedNetIncome - thresholdValue);
      return difference < 5000; // Within £5k
    };

    const currentZone = computed(() => {
      const income = props.adjustedNetIncome;
      
      if (income >= 100000 && income < 125140) {
        return {
          title: '⚠️ 60% Trap Zone',
          message: 'You\'re in the personal allowance taper zone with an effective 60% marginal tax rate. Reducing income below £100k could save significantly.',
          class: 'alert-danger'
        };
      } else if (income >= 60000 && income < 80000) {
        return {
          title: '📊 HICBC Taper Zone',
          message: 'Child Benefit is being reduced by 1% for every £200 over £60,000. Consider pension contributions to retain more.',
          class: 'alert-warning'
        };
      } else if (income >= 80000 && income < 100000) {
        return {
          title: '⚠️ High Income Zone',
          message: 'Child Benefit is fully recovered. Consider optimizing around the £100k threshold ahead.',
          class: 'alert-warning'
        };
      } else if (income >= 125140) {
        return {
          title: '💰 Additional Rate Zone',
          message: 'Personal allowance fully tapered. 45% tax rate applies. Further pension contributions still provide tax relief.',
          class: 'alert-info'
        };
      } else if (income > 90000) {
        return {
          title: '⚡ Approaching Critical Threshold',
          message: 'You\'re approaching the £100k threshold. Small pension increases can yield large savings.',
          class: 'alert-warning'
        };
      }
      
      return null;
    });

    return {
      thresholds,
      currentPosition,
      isNearThreshold,
      currentZone
    };
  }
};
</script>

<style scoped>
.threshold-indicator {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

h3 {
  margin: 0 0 1.5rem 0;
  color: #2c3e50;
  font-size: 1.3rem;
}

.timeline-container {
  padding: 3rem 0;
  overflow-x: auto;
}

.timeline {
  position: relative;
  height: 80px;
  display: flex;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.zone {
  height: 100%;
  transition: opacity 0.3s;
}

.zone-normal {
  background: linear-gradient(to bottom, #2ecc71, #27ae60);
}

.zone-hicbc {
  background: linear-gradient(to bottom, #f39c12, #e67e22);
}

.zone-sixty-trap {
  background: linear-gradient(to bottom, #e74c3c, #c0392b);
}

.zone-additional {
  background: linear-gradient(to bottom, #9b59b6, #8e44ad);
}

.threshold-marker {
  position: absolute;
  top: 0;
  height: 100%;
  transform: translateX(-50%);
  z-index: 2;
}

.threshold-line {
  position: absolute;
  width: 3px;
  height: 100%;
  background: white;
  box-shadow: 0 0 4px rgba(0, 0, 0, 0.3);
}

.threshold-label {
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  text-align: center;
  margin-top: 0.5rem;
  white-space: nowrap;
}

.threshold-amount {
  font-weight: bold;
  color: #2c3e50;
  font-size: 0.9rem;
}

.threshold-name {
  font-size: 0.75rem;
  color: #7f8c8d;
}

.threshold-marker.active .threshold-label {
  color: #e74c3c;
  font-weight: bold;
}

.position-marker {
  position: absolute;
  top: -30px;
  transform: translateX(-50%);
  z-index: 3;
}

.position-arrow {
  font-size: 24px;
  color: #3498db;
  text-align: center;
  animation: bounce 2s infinite;
}

.position-label {
  position: absolute;
  top: -25px;
  left: 50%;
  transform: translateX(-50%);
  background: #3498db;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-weight: bold;
  font-size: 0.85rem;
  white-space: nowrap;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-5px);
  }
}

.zones-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-top: 3rem;
}

.zone-info {
  text-align: center;
}

.zone-badge {
  display: inline-block;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: bold;
  font-size: 0.85rem;
  margin-bottom: 0.5rem;
  color: white;
}

.zone-badge.normal {
  background: linear-gradient(135deg, #2ecc71, #27ae60);
}

.zone-badge.hicbc {
  background: linear-gradient(135deg, #f39c12, #e67e22);
}

.zone-badge.sixty {
  background: linear-gradient(135deg, #e74c3c, #c0392b);
}

.zone-badge.additional {
  background: linear-gradient(135deg, #9b59b6, #8e44ad);
}

.zone-info p {
  font-size: 0.85rem;
  color: #7f8c8d;
  margin: 0;
}

.current-zone-alert {
  margin-top: 1.5rem;
  padding: 1rem;
  border-radius: 6px;
  border-left: 4px solid;
}

.alert-danger {
  background: #fee;
  border-color: #e74c3c;
  color: #c0392b;
}

.alert-warning {
  background: #ffeaa7;
  border-color: #f39c12;
  color: #d68910;
}

.alert-info {
  background: #e8f4fd;
  border-color: #3498db;
  color: #2874a6;
}

.current-zone-alert strong {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 1.05rem;
}

.current-zone-alert p {
  margin: 0;
  font-size: 0.95rem;
}

@media (max-width: 768px) {
  .threshold-indicator {
    padding: 1rem;
  }

  .zones-info {
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }

  .threshold-label {
    font-size: 0.75rem;
  }
}
</style>
