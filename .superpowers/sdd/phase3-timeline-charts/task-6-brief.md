# Task 6: Add PDF Export to TrendChart

**Context:** You're adding PDF export functionality to the TrendChart component. Users can click an "Export PDF" button to download a snapshot of the chart as a PDF file.

**Location in project:** Frontend of RxAnalyze - Next.js 16, modifying existing TrendChart component

---

## What to Build

### Install jsPDF and html2canvas

```bash
cd web
npm install jspdf html2canvas --save
```

### Modify: `web/app/components/TrendChart.tsx`

Add PDF export functionality to the existing TrendChart component from Task 2. Add imports at the top:

```typescript
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Download } from 'lucide-react';
```

Add export function before the component definition:

```typescript
async function exportChartToPDF(
  chartRef: React.RefObject<HTMLDivElement>,
  testName: string
) {
  if (!chartRef.current) return;

  try {
    const canvas = await html2canvas(chartRef.current, {
      backgroundColor: '#ffffff',
      scale: 2,
    });

    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const imgData = canvas.toDataURL('image/png');
    const imgWidth = 280;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 10, 20, imgWidth, imgHeight);
    pdf.setFontSize(12);
    pdf.text(`${testName} Health Trend Report`, 10, 10);

    pdf.save(`${testName}-trends-${new Date().toISOString().split('T')[0]}.pdf`);
  } catch (error) {
    console.error('Failed to export PDF:', error);
  }
}
```

Add `chartRef` to component and update the return JSX:

1. Add ref to component: `const chartRef = React.useRef<HTMLDivElement>(null);`
2. Add `ref={chartRef}` to the outermost `<div>` (the one with `bg-white rounded-lg...`)
3. Modify the header section to add export button:

```typescript
<div className="mb-6 flex justify-between items-start">
  <div>
    <h3 className="text-2xl font-bold text-gray-900">{testName} Trend</h3>
    <p className="text-gray-600 text-sm mt-1">
      {data.length} measurements over {Math.ceil((new Date(data[data.length - 1].date).getTime() - new Date(data[0].date).getTime()) / (1000 * 60 * 60 * 24))} days
    </p>
  </div>
  <button
    onClick={() => exportChartToPDF(chartRef, testName)}
    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
  >
    <Download className="h-4 w-4" />
    Export PDF
  </button>
</div>
```

---

## Testing

After implementing:

```bash
# Build without errors
cd web && npm run build

# Expected: No build errors
```

Then manually test in browser:
1. Navigate to a page with TrendChart (will be Task 5's health-timeline page)
2. Chart should render with "Export PDF" button
3. Click "Export PDF"
4. PDF should download with filename like `Cholesterol-trends-2026-08-31.pdf`
5. Open PDF and verify chart is visible with title

---

## Requirements (from plan's Global Constraints)

- jsPDF for PDF generation
- html2canvas for chart snapshot
- PDF filename format: `{testName}-trends-{YYYY-MM-DD}.pdf`
- Landscape orientation, A4 size
- Chart rendered at 2x scale for quality
- Download icon from lucide-react (already available)
- Error handling (catch and log errors, don't crash)

---

## Acceptance Criteria

- ✓ jsPDF and html2canvas installed
- ✓ exportChartToPDF function created
- ✓ Export button added to TrendChart header
- ✓ Button has Download icon
- ✓ PDF downloads when button clicked
- ✓ PDF filename correct format (testName-trends-date.pdf)
- ✓ PDF renders chart legibly
- ✓ Error handling in place
- ✓ Component still builds without errors
- ✓ Existing TrendChart functionality unchanged (backward compatible)
