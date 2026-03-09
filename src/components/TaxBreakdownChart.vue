<template>
  <div class="tax-breakdown-chart">
    <h3>{{ title }}</h3>
    <div ref="chartContainer" class="chart-container"></div>
    <div class="legend">
      <div v-for="item in legendItems" :key="item.label" class="legend-item">
        <span class="legend-color" :style="{ backgroundColor: item.color }"></span>
        <span class="legend-label">{{ item.label }}</span>
        <span class="legend-value">£{{ item.value.toFixed(2) }}</span>
      </div>
    </div>
    <div class="monthly-takehome">
      <strong>Monthly Take Home:</strong> £{{ (taxPosition.takeHomePay / 12).toFixed(2) }}
    </div>
    <div v-if="effectiveRate > 0" class="effective-rate">
      <strong>Effective Tax Rate:</strong> {{ effectiveRate.toFixed(1) }}%
      <span v-if="inSixtyPercentTrap" class="warning-badge">60% Trap Zone!</span>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch, onMounted, nextTick } from 'vue';
import * as d3 from 'd3';

export default {
  name: 'TaxBreakdownChart',
  props: {
    taxPosition: {
      type: Object,
      required: true
    },
    grossSalary: {
      type: Number,
      required: true
    },
    title: {
      type: String,
      default: 'Income Breakdown'
    }
  },
  setup(props) {
    const chartContainer = ref(null);
    const legendItems = ref([]);
    
    const colors = {
      takeHome: '#2ecc71',
      basicTax: '#3498db',
      higherTax: '#e67e22',
      sixtyPercentTax: '#e74c3c',
      additionalTax: '#c0392b',
      employeeNI: '#9b59b6',
      pensionContribution: '#34495e',
      hicbc: '#e74c3c',
      studentLoan: '#f39c12',
      greenCar: '#16a085',
      shareIncentive: '#8e44ad'
    };

    const inSixtyPercentTrap = computed(() => {
      return props.taxPosition.in60PercentTrap || false;
    });

    const effectiveRate = computed(() => {
      if (props.grossSalary === 0) return 0;
      const totalDeductions = props.taxPosition.incomeTax + 
                              props.taxPosition.employeeNI + 
                              props.taxPosition.hicbcCharge + 
                              props.taxPosition.studentLoanRepayments;
      return (totalDeductions / props.grossSalary) * 100;
    });

    const createChart = () => {
      if (!chartContainer.value) return;

      // Clear existing chart
      d3.select(chartContainer.value).selectAll('*').remove();

      // Prepare data - break down income tax by bands
      const data = [];
      
      // Add take-home pay
      data.push({ 
        label: 'Take Home Pay', 
        value: props.taxPosition.takeHomePay, 
        color: colors.takeHome 
      });

      // Break down income tax if present
      if (props.taxPosition.incomeTax > 0) {
        // This is simplified - in a real implementation, we'd calculate band-by-band
        if (inSixtyPercentTrap.value && props.taxPosition.incomeTax > 0) {
          // Highlight 60% trap portion
          const taperAmount = Math.min(
            (props.taxPosition.adjustedNetIncome - 100000) * 0.6,
            12570 * 0.6
          );
          if (taperAmount > 0) {
            data.push({
              label: 'Income Tax (60% Trap)',
              value: taperAmount,
              color: colors.sixtyPercentTax
            });
            const remainingTax = props.taxPosition.incomeTax - taperAmount;
            if (remainingTax > 0) {
              data.push({
                label: 'Income Tax (Other)',
                value: remainingTax,
                color: colors.higherTax
              });
            }
          } else {
            data.push({
              label: 'Income Tax',
              value: props.taxPosition.incomeTax,
              color: colors.basicTax
            });
          }
        } else {
          data.push({
            label: 'Income Tax',
            value: props.taxPosition.incomeTax,
            color: colors.basicTax
          });
        }
      }

      // Add National Insurance
      if (props.taxPosition.employeeNI > 0) {
        data.push({ 
          label: 'National Insurance', 
          value: props.taxPosition.employeeNI, 
          color: colors.employeeNI 
        });
      }

      // Add pension contributions
      if (props.taxPosition.pensionContribution > 0) {
        data.push({ 
          label: 'Pension Contributions', 
          value: props.taxPosition.pensionContribution, 
          color: colors.pensionContribution 
        });
      }

      // Add green car scheme deduction
      if (props.taxPosition.greenCarDeduction > 0) {
        data.push({
          label: 'Green Car Scheme',
          value: props.taxPosition.greenCarDeduction,
          color: colors.greenCar
        });
      }

      // Add share incentive plan deduction
      if (props.taxPosition.shareIncentiveDeduction > 0) {
        data.push({
          label: 'Share Incentive Plan',
          value: props.taxPosition.shareIncentiveDeduction,
          color: colors.shareIncentive
        });
      }

      // Add HICBC charge
      if (props.taxPosition.hicbcCharge > 0) {
        data.push({ 
          label: 'Child Benefit Charge', 
          value: props.taxPosition.hicbcCharge, 
          color: colors.hicbc 
        });
      }

      // Add student loan repayments
      if (props.taxPosition.studentLoanRepayments > 0) {
        data.push({ 
          label: 'Student Loan Repayments', 
          value: props.taxPosition.studentLoanRepayments, 
          color: colors.studentLoan 
        });
      }

      // Update legend
      legendItems.value = data;

      // Chart dimensions
      const width = 300;
      const height = 300;
      const radius = Math.min(width, height) / 2;

      // Create SVG
      const svg = d3.select(chartContainer.value)
        .append('svg')
        .attr('width', width)
        .attr('height', height)
        .append('g')
        .attr('transform', `translate(${width / 2},${height / 2})`);

      // Create pie generator
      const pie = d3.pie()
        .value(d => d.value)
        .sort(null);

      // Create arc generator
      const arc = d3.arc()
        .innerRadius(radius * 0.5)
        .outerRadius(radius - 10);

      const labelArc = d3.arc()
        .innerRadius(radius - 40)
        .outerRadius(radius - 40);

      // Create arcs
      const arcs = svg.selectAll('.arc')
        .data(pie(data))
        .enter()
        .append('g')
        .attr('class', 'arc');

      // Add paths with animation
      arcs.append('path')
        .attr('d', arc)
        .attr('fill', d => d.data.color)
        .attr('stroke', 'white')
        .attr('stroke-width', 2)
        .style('opacity', 0)
        .transition()
        .duration(500)
        .style('opacity', 1);

      // Add percentage labels
      arcs.append('text')
        .attr('transform', d => `translate(${labelArc.centroid(d)})`)
        .attr('text-anchor', 'middle')
        .attr('fill', 'white')
        .attr('font-weight', 'bold')
        .attr('font-size', '12px')
        .style('opacity', 0)
        .text(d => {
          const percent = (d.data.value / props.grossSalary * 100).toFixed(0);
          return percent > 5 ? `${percent}%` : '';
        })
        .transition()
        .delay(300)
        .duration(300)
        .style('opacity', 1);

      // Add total in center (donut chart)
      svg.append('text')
        .attr('text-anchor', 'middle')
        .attr('font-size', '14px')
        .attr('fill', '#7f8c8d')
        .attr('y', -10)
        .text('Gross Salary');

      svg.append('text')
        .attr('text-anchor', 'middle')
        .attr('font-size', '20px')
        .attr('font-weight', 'bold')
        .attr('fill', '#2c3e50')
        .attr('y', 15)
        .text(`£${props.grossSalary.toFixed(2)}`);
    };

    onMounted(() => {
      nextTick(() => {
        createChart();
      });
    });

    watch(() => [props.taxPosition, props.grossSalary], () => {
      nextTick(() => {
        createChart();
      });
    }, { deep: true });

    return {
      chartContainer,
      legendItems,
      effectiveRate,
      inSixtyPercentTrap
    };
  }
};
</script>

<style scoped>
.tax-breakdown-chart {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

h3 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
  font-size: 1.3rem;
}

.chart-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
}

.legend {
  margin-top: 1.5rem;
}

.legend-item {
  display: flex;
  align-items: center;
  margin-bottom: 0.75rem;
  padding: 0.5rem;
  background: #f8f9fa;
  border-radius: 4px;
}

.legend-color {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  margin-right: 0.75rem;
  flex-shrink: 0;
}

.legend-label {
  flex-grow: 1;
  color: #2c3e50;
  font-size: 0.95rem;
}

.legend-value {
  font-weight: 600;
  color: #2c3e50;
  font-family: 'Courier New', monospace;
}

.monthly-takehome {
  margin-top: 1.5rem;
  padding: 1rem;
  background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%);
  color: white;
  border-radius: 6px;
  text-align: center;
  font-size: 1.1rem;
}

.effective-rate {
  margin-top: 1.5rem;
  padding: 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 6px;
  text-align: center;
  font-size: 1.1rem;
}

.warning-badge {
  display: inline-block;
  margin-left: 0.75rem;
  padding: 0.25rem 0.75rem;
  background: #e74c3c;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: bold;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

@media (max-width: 768px) {
  .tax-breakdown-chart {
    padding: 1rem;
  }

  .chart-container {
    min-height: 250px;
  }
}
</style>
