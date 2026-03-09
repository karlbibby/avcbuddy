<template>
  <div class="savings-chart">
    <h3>{{ title }}</h3>
    <div ref="chartContainer" class="chart-container"></div>
    <div v-if="hasSavings" class="legend">
      <div v-for="item in legendItems" :key="item.label" class="legend-item">
        <span class="legend-color" :style="{ backgroundColor: item.color }"></span>
        <span class="legend-label">{{ item.label }}</span>
        <span class="legend-value">£{{ item.value.toFixed(2) }}</span>
      </div>
    </div>
    <div v-else class="no-savings">
      <p>Adjust the AVC slider to see potential savings</p>
    </div>
  </div>
</template>

<script>
import { ref, watch, onMounted, nextTick } from 'vue';
import * as d3 from 'd3';

export default {
  name: 'SavingsChart',
  props: {
    savingsData: {
      type: Object,
      required: true
    },
    title: {
      type: String,
      default: 'Annual Savings Breakdown'
    }
  },
  setup(props) {
    const chartContainer = ref(null);
    const legendItems = ref([]);
    
    const colors = {
      tax: '#3498db',
      ni: '#2ecc71',
      childBenefit: '#e74c3c',
      taxFreeChildcare: '#f39c12',
      studentLoan: '#9b59b6'
    };

    const hasSavings = ref(false);

    const createChart = () => {
      if (!chartContainer.value) return;

      // Clear existing chart
      d3.select(chartContainer.value).selectAll('*').remove();

      // Prepare data
      const data = [];
      if (props.savingsData.taxSaved > 0) {
        data.push({ label: 'Income Tax Relief', value: props.savingsData.taxSaved, color: colors.tax });
      }
      if (props.savingsData.niSaved > 0) {
        data.push({ label: 'NI Savings', value: props.savingsData.niSaved, color: colors.ni });
      }
      if (props.savingsData.childBenefitSaved > 0) {
        data.push({ label: 'Child Benefit Retained', value: props.savingsData.childBenefitSaved, color: colors.childBenefit });
      }
      if (props.savingsData.taxFreeChildcareBenefit > 0) {
        data.push({ label: 'Tax-Free Childcare', value: props.savingsData.taxFreeChildcareBenefit, color: colors.taxFreeChildcare });
      }
      if (props.savingsData.studentLoanSavings > 0) {
        data.push({ label: 'Student Loan Savings', value: props.savingsData.studentLoanSavings, color: colors.studentLoan });
      }

      hasSavings.value = data.length > 0 && props.savingsData.totalSavings > 0;
      
      if (!hasSavings.value) {
        return;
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
        .innerRadius(0)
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

      // Add paths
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
        .attr('font-size', '14px')
        .style('opacity', 0)
        .text(d => {
          const percent = (d.data.value / props.savingsData.totalSavings * 100).toFixed(0);
          return percent > 5 ? `${percent}%` : '';
        })
        .transition()
        .delay(300)
        .duration(300)
        .style('opacity', 1);

      // Add total in center
      svg.append('text')
        .attr('text-anchor', 'middle')
        .attr('font-size', '14px')
        .attr('fill', '#7f8c8d')
        .attr('y', -10)
        .text('Total Savings');

      svg.append('text')
        .attr('text-anchor', 'middle')
        .attr('font-size', '24px')
        .attr('font-weight', 'bold')
        .attr('fill', '#2c3e50')
        .attr('y', 15)
        .text(`£${props.savingsData.totalSavings.toFixed(2)}`);
    };

    onMounted(() => {
      nextTick(() => {
        createChart();
      });
    });

    watch(() => props.savingsData, () => {
      nextTick(() => {
        createChart();
      });
    }, { deep: true });

    return {
      chartContainer,
      legendItems,
      hasSavings
    };
  }
};
</script>

<style scoped>
.savings-chart {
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

.no-savings {
  text-align: center;
  padding: 3rem 1rem;
  color: #7f8c8d;
}

@media (max-width: 768px) {
  .savings-chart {
    padding: 1rem;
  }

  .chart-container {
    min-height: 250px;
  }
}
</style>
