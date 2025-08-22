
import PdfPrinter from 'pdfmake';
import fs from 'fs';

const fonts = {
  Roboto: {
    normal: 'node_modules/pdfmake/build/vfs_fonts.js', // vfs will be injected
    bold: 'node_modules/pdfmake/build/vfs_fonts.js',
    italics: 'node_modules/pdfmake/build/vfs_fonts.js',
    bolditalics: 'node_modules/pdfmake/build/vfs_fonts.js',
  }
};

// pdfmake with built-in virtual file system
const printer = new PdfPrinter({
  Roboto: {
    normal: 'Helvetica',
    bold: 'Helvetica-Bold',
    italics: 'Helvetica-Oblique',
    bolditalics: 'Helvetica-BoldOblique'
  }
});

export async function createPdf(invoice) {
  const {
    id,
    status = 'UNPAID',
    invoiceNumber = id,
    issueDate,
    dueDate,
    billFrom = {},
    billTo = {},
    items = [],
    gstRate = 0,
    notes = ''
  } = invoice;

  const subTotal = items.reduce((sum, it) => sum + (Number(it.quantity||0) * Number(it.unitPrice||0)), 0);
  const gst = subTotal * (Number(gstRate) / 100);
  const total = subTotal + gst;

  const body = [
    [{ text: 'Item', style: 'th'}, { text: 'Qty', style: 'th'}, { text: 'Unit Price', style: 'th'}, { text: 'Amount', style: 'th'}]
  ];
  items.forEach(it => {
    const amt = (Number(it.quantity||0) * Number(it.unitPrice||0));
    body.push([ it.description || '', String(it.quantity||0), String(it.unitPrice||0), { text: amt.toFixed(2), alignment: 'right' } ]);
  });

  const docDefinition = {
    content: [
      { text: billFrom.name || 'INVOICE', style: 'header' },
      {
        columns: [
          [
            { text: billFrom.name || '', bold: true },
            { text: billFrom.address || '' },
            { text: billFrom.email || '' },
            { text: billFrom.phone || '' },
          ],
          [
            { text: `Invoice # ${invoiceNumber}`, alignment: 'right' },
            { text: `Status: ${status}`, alignment: 'right' },
            { text: `Issue: ${issueDate || ''}`, alignment: 'right' },
            { text: `Due: ${dueDate || ''}`, alignment: 'right' },
          ]
        ]
      },
      { text: 'Bill To', style: 'subheader' },
      { text: billTo.name || '' },
      { text: billTo.address || '' },
      { text: billTo.email || '' },
      { text: billTo.phone || '' },
      { text: ' ' },
      {
        table: {
          widths: ['*', 60, 80, 80],
          body
        },
        layout: 'lightHorizontalLines'
      },
      {
        columns: [
          { width: '*', text: notes || '' },
          {
            width: 200,
            table: {
              widths: ['*', 'auto'],
              body: [
                ['Subtotal', { text: subTotal.toFixed(2), alignment: 'right' }],
                [`GST (${gstRate}%)`, { text: gst.toFixed(2), alignment: 'right' }],
                [{ text: 'Total', bold: true }, { text: total.toFixed(2), alignment: 'right', bold: true }],
              ]
            },
            layout: 'noBorders'
          }
        ]
      },
      { text: 'Thank you for your business!', margin: [0, 20, 0, 0], italics: true, alignment: 'center' }
    ],
    styles: {
      header: { fontSize: 18, bold: true, margin: [0,0,0,10] },
      subheader: { fontSize: 12, bold: true, margin: [0,10,0,5] },
      th: { bold: true }
    },
    defaultStyle: { fontSize: 10 }
  };

  const pdfDoc = printer.createPdfKitDocument(docDefinition);
  const chunks = [];
  return await new Promise((resolve, reject) => {
    pdfDoc.on('data', (c) => chunks.push(c));
    pdfDoc.on('end', () => {
      const buffer = Buffer.concat(chunks);
      resolve({ buffer, filename: `invoice-${invoiceNumber}.pdf` });
    });
    pdfDoc.on('error', reject);
    pdfDoc.end();
  });
}
