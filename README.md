# 🎯 AVC Buddy

A comprehensive UK pension AVC (Additional Voluntary Contribution) calculator designed to optimize tax efficiency for the 2025/26 tax year.

## Features

### Tax Optimization
- **Personal Allowance Taper (60% Trap)**: Highlights the £100k-£125k zone where lost personal allowance creates an effective 60% marginal tax rate
- **Child Benefit Savings**: Calculates High Income Child Benefit Charge (HICBC) between £60k-£80k
- **Tax-Free Childcare**: Considers eligibility lost above £100k adjusted net income
- **Student Loan Repayments**: Supports all UK plans (Plan 1, 2, 4, 5, and Postgraduate)
- **NI Savings**: Salary sacrifice reduces National Insurance contributions

### Interactive Tools
- **Smart Recommendation Engine**: Analyzes your situation and suggests optimal AVC percentage
- **Live AVC Slider**: Real-time updates showing impact of different contribution levels
- **Threshold Visualization**: Shows where you stand relative to critical tax thresholds
- **D3.js Charts**: Beautiful pie charts showing income breakdown and savings

### Calculations
- Income Tax (Basic, Higher, Additional rates plus 60% trap)
- Employee National Insurance
- High Income Child Benefit Charge
- Student Loan Repayments
- Tax-Free Childcare eligibility
- Net cost vs gross contribution comparison

## Tech Stack

- **Vue.js 3**: Composition API for reactive state management
- **Vite**: Fast build tool and dev server
- **D3.js v7**: Interactive data visualizations
- **GitHub Pages**: Static site hosting

## Development

### Prerequisites
- Node.js 20+ 
- npm or yarn

### Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Project Structure

```
src/
├── components/
│   ├── InputForm.vue           # User input form with validation
│   ├── AVCSlider.vue           # Interactive AVC percentage slider
│   ├── RecommendationPanel.vue # Optimal AVC recommendation display
│   ├── TaxBreakdownChart.vue   # D3.js pie chart - income breakdown
│   ├── SavingsChart.vue        # D3.js pie chart - savings breakdown
│   └── ThresholdIndicator.vue  # Visual threshold timeline
├── utils/
│   ├── thresholds.js           # UK tax constants (2025/26)
│   ├── taxCalculator.js        # Core tax calculation engine
│   ├── studentLoanCalculator.js # Student loan repayment logic
│   └── avcOptimizer.js         # Optimization algorithm
├── App.vue                     # Main application component
├── main.js                     # Application entry point
└── style.css                   # Global styles
```

## Tax Year Information

This calculator uses **2025/26 tax rates for England, Wales, and Northern Ireland**.

### Key Thresholds
- **£60,000**: High Income Child Benefit Charge starts tapering
- **£80,000**: Child Benefit fully recovered via charge
- **£100,000**: Personal allowance taper begins (60% trap zone)
- **£125,140**: Personal allowance fully tapered away

### Tax Rates (2025/26)
- Basic Rate: 20% (£12,571 - £50,270)
- Higher Rate: 40% (£50,271 - £125,140)
- Additional Rate: 45% (£125,140+)
- **Effective 60% Rate**: £100,000 - £125,140 (due to personal allowance taper)

### National Insurance
- 0% on first £12,570
- 8% on £12,571 - £50,270  
- 2% above £50,270

## Deployment

### GitHub Pages

This project is configured for automatic deployment to GitHub Pages:

1. Push to the `main` branch
2. GitHub Actions workflow automatically builds and deploys
3. Site available at `https://yourusername.github.io/AVCBuddy/`

### Manual Deployment

```bash
# Build for production
npm run build

# The dist/ folder contains the deployable files
```

## Important Notes

- ⚠️ **Not Financial Advice**: This calculator is for informational purposes only
- 🏴󠁧󠁢󠁳󠁣󠁴󠁿 **Scotland**: Uses different Income Tax rates - not supported by this calculator
- 💰 **Annual Allowance**: Currently £60,000 for most people (tapers above £260k)
- 📋 **Verify**: Always confirm with your pension scheme administrator
- 👨‍💼 **Professional Advice**: Consider consulting a qualified financial advisor for complex situations

## How It Works

### Salary Sacrifice
When you make AVC contributions via salary sacrifice:
- Your gross salary is reduced BEFORE tax and NI are calculated
- You save both Income Tax and National Insurance
- Student loan repayments are calculated on the original gross (so AVCs reduce them)
- Adjusted net income is reduced (affects HICBC and tax-free childcare)

### The 60% Trap
Between £100k and £125,140:
- Personal allowance reduces by £1 for every £2 earned over £100k
- This creates an effective 60% marginal tax rate (40% tax + 20% on lost allowance)
- **This is the highest marginal rate in the UK tax system**
- Reducing income below £100k via AVCs can save significantly

### Optimization Priority
The calculator prioritizes in this order:
1. **Personal allowance restoration** (avoid 60% trap)
2. **Tax-free childcare retention** (£2,000/child benefit)
3. **HICBC avoidance** (retain child benefit)
4. **Basic rate band optimization** (avoid 40% rate)
5. **Student loan savings** (reduce repayments)

## License

MIT License - feel free to use and modify for your own purposes.

## Contributing

Contributions welcome! Please feel free to submit a Pull Request.

## Disclaimer

This calculator provides estimates based on UK tax rules for 2025/26. Tax rules can change, and individual circumstances vary. Always:
- Verify calculations with official HMRC guidance
- Check with your pension scheme administrator
- Seek professional financial advice for complex situations
- Ensure your employer's pension scheme accepts salary sacrifice AVCs

The authors accept no liability for decisions made based on this calculator.
