/**
 * Print Helper Utility for Jewelry Accounting & POS
 * Renders only the target element into a dedicated isolated print iframe with
 * complete styling for invoices, financial reports, promissory notes, and tags.
 */

export interface PrintOptions {
  pageTitle?: string;
  isThermalTag?: boolean;
  tagSize?: '40x25' | '50x25' | '30x15';
  pageSize?: 'A4' | 'A5' | 'thermal';
}

export function printElementById(elementId: string, options: PrintOptions = {}) {
  const sourceElement = document.getElementById(elementId);
  if (!sourceElement) {
    console.error(`Print Error: Element with id "${elementId}" not found.`);
    window.print();
    return;
  }

  // Clone source HTML
  const contentHtml = sourceElement.outerHTML;

  // Remove existing print iframe if any
  const existingFrame = document.getElementById('jewelry-print-frame');
  if (existingFrame) {
    existingFrame.remove();
  }

  // Create a hidden iframe
  const printFrame = document.createElement('iframe');
  printFrame.id = 'jewelry-print-frame';
  printFrame.style.position = 'fixed';
  printFrame.style.right = '0';
  printFrame.style.bottom = '0';
  printFrame.style.width = '0';
  printFrame.style.height = '0';
  printFrame.style.border = '0';
  printFrame.style.visibility = 'hidden';

  document.body.appendChild(printFrame);

  const frameDoc = printFrame.contentDocument || printFrame.contentWindow?.document;
  if (!frameDoc) {
    window.print();
    return;
  }

  // Gather stylesheet links and inline styles from current page
  const headElements = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map(el => el.outerHTML)
    .join('\n');

  // Custom page sizing based on layout
  let pageCss = `
    @page {
      margin: 8mm 10mm;
      size: ${options.pageSize === 'A5' ? 'A5 landscape' : 'A4 portrait'};
    }
  `;

  if (options.isThermalTag) {
    pageCss = `
      @page {
        margin: 0;
        size: auto;
      }
      body {
        margin: 0 !important;
        padding: 1mm !important;
        display: flex !important;
        justify-content: center !important;
        align-items: center !important;
      }
    `;
  } else if (options.pageSize === 'thermal') {
    pageCss = `
      @page {
        margin: 2mm 3mm;
        size: 80mm auto;
      }
      body {
        margin: 0 !important;
        padding: 3mm !important;
        max-width: 80mm !important;
      }
    `;
  }

  const html = `
    <!DOCTYPE html>
    <html lang="fa" dir="rtl">
      <head>
        <meta charset="utf-8" />
        <title>${options.pageTitle || 'طلافروشی حاجی‌زاده - چاپ'}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
        ${headElements}
        <style>
          *, *::before, *::after {
            box-sizing: border-box !important;
            font-family: 'Vazirmatn', Tahoma, 'Segoe UI', Arial, sans-serif !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          html, body {
            background: #ffffff !important;
            background-color: #ffffff !important;
            color: #0f172a !important;
            margin: 0 !important;
            padding: 0 !important;
            font-size: 11.5px;
            line-height: 1.45;
            direction: rtl;
            text-rendering: optimizeLegibility;
          }
          ${pageCss}
          
          /* Table Reset and Perfect Alignment */
          table {
            width: 100% !important;
            border-collapse: collapse !important;
            margin-top: 6px !important;
            margin-bottom: 6px !important;
            font-size: 11px !important;
          }
          thead {
            display: table-header-group !important;
          }
          tfoot {
            display: table-footer-group !important;
          }
          tr {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          th, td {
            border: 1px solid #64748b !important;
            padding: 4.5px 6px !important;
            vertical-align: middle !important;
          }
          th {
            background-color: #f1f5f9 !important;
            color: #0f172a !important;
            font-weight: 800 !important;
            text-align: right !important;
          }
          td {
            color: #0f172a !important;
          }
          .text-center, th.text-center, td.text-center {
            text-align: center !important;
          }
          .text-left, th.text-left, td.text-left {
            text-align: left !important;
            direction: ltr !important;
          }
          .text-right, th.text-right, td.text-right {
            text-align: right !important;
          }
          
          /* Header and Section Wrappers */
          .invoice-card, .printable-container {
            width: 100% !important;
            background: #ffffff !important;
            color: #000000 !important;
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: none !important;
          }

          /* Hide Interactive UI Elements */
          .no-print, button, .modal-toolbar, .no-print-zone {
            display: none !important;
          }

          /* Numbers & Monospace */
          .font-mono {
            font-family: 'Vazirmatn', ui-monospace, Consolas, monospace !important;
            font-feature-settings: "ss01" on, "tnum" on !important;
          }
          
          /* Avoid splitting key summary blocks across pages */
          .avoid-break {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }

          /* Border styling for print */
          .border-print {
            border: 1px solid #64748b !important;
          }
        </style>
      </head>
      <body class="bg-white text-slate-900">
        <div class="printable-container">
          ${contentHtml}
        </div>
      </body>
    </html>
  `;

  frameDoc.open();
  frameDoc.write(html);
  frameDoc.close();

  // Wait for resources/fonts to settle and trigger print
  setTimeout(() => {
    try {
      printFrame.contentWindow?.focus();
      printFrame.contentWindow?.print();
    } catch (e) {
      console.warn('Iframe print failed, falling back to window.print()', e);
      window.print();
    }
  }, 350);
}
