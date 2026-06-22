import PDFDocument from "pdfkit";
import ExcelJS from "exceljs";

function addStyledText(doc, text, options = {}) {
  const { fontSize = 10, bold = false, color = "#333", align = "left", margin = 5 } = options;
  if (margin) doc.moveDown(margin / 5);
  if (bold) doc.font("Helvetica-Bold");
  else doc.font("Helvetica");
  doc.fontSize(fontSize).fillColor(color).text(text, { align });
}

function generatePDF(reportData, title, columns) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 30, size: "A4" });
      const buffers = [];

      doc.on("data", (chunk) => buffers.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(buffers)));

      addStyledText(doc, title, { fontSize: 20, bold: true, color: "#1a56db", align: "center" });
      addStyledText(doc, `Generated: ${new Date().toLocaleDateString()}`, { fontSize: 10, color: "#666", align: "center" });
      doc.moveDown(1);

      doc.moveTo(30, doc.y).lineTo(565, doc.y).strokeColor("#ccc").stroke();
      doc.moveDown(0.5);

      const pageWidth = 535;
      const colWidth = pageWidth / columns.length;

      doc.font("Helvetica-Bold").fontSize(10).fillColor("#374151");
      let headerY = doc.y;
      columns.forEach((col, i) => {
        doc.text(col, 30 + i * colWidth, headerY, { width: colWidth - 5 });
      });

      doc.moveDown(0.3);
      doc.moveTo(30, doc.y).lineTo(565, doc.y).strokeColor("#e5e7eb").stroke();

      doc.font("Helvetica").fontSize(9).fillColor("#4b5563");
      reportData.forEach((row, rowIndex) => {
        let rowY = doc.y;
        if (rowY > 720) {
          doc.addPage();
          rowY = 30;
        }

        columns.forEach((col, i) => {
          const val = row[col] !== undefined && row[col] !== null ? String(row[col]) : "N/A";
          doc.text(val, 30 + i * colWidth, rowY, { width: colWidth - 5 });
        });

        doc.moveDown(0.8);
        if (rowIndex < reportData.length - 1) {
          doc.moveTo(30, doc.y).lineTo(565, doc.y).strokeColor("#f3f4f6").stroke();
        }
      });

      doc.moveDown(2);
      addStyledText(doc, `Total records: ${reportData.length}`, { fontSize: 9, color: "#9ca3af", align: "center" });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

function generateExcel(reportData, title, columns) {
  return new Promise((resolve, reject) => {
    try {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet(title.substring(0, 31));

      sheet.columns = columns.map((col) => ({
        header: col.charAt(0).toUpperCase() + col.slice(1).replace(/([A-Z])/g, " $1"),
        key: col,
        width: 20,
      }));

      const headerRow = sheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
      headerRow.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1a56db" } };
      headerRow.alignment = { horizontal: "center" };

      reportData.forEach((row, index) => {
        const dataRow = sheet.addRow(row);
        if (index % 2 === 0) {
          dataRow.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF9FAFB" } };
        }
      });

      sheet.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: reportData.length + 1, column: columns.length },
      };

      workbook.xlsx.writeBuffer().then(resolve).catch(reject);
    } catch (error) {
      reject(error);
    }
  });
}

export async function exportPDF(req, res) {
  try {
    const { reportData, title, columns } = req.body;
    if (!reportData || !columns) {
      return res.status(400).json({ success: false, message: "Missing report data or columns" });
    }

    const buffer = await generatePDF(reportData, title || "Report", columns);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${(title || "report").replace(/\s+/g, "_").toLowerCase()}.pdf"`);
    res.send(buffer);
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "PDF generation failed" });
  }
}

export async function exportExcel(req, res) {
  try {
    const { reportData, title, columns } = req.body;
    if (!reportData || !columns) {
      return res.status(400).json({ success: false, message: "Missing report data or columns" });
    }

    const buffer = await generateExcel(reportData, title || "Report", columns);

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", `attachment; filename="${(title || "report").replace(/\s+/g, "_").toLowerCase()}.xlsx"`);
    res.send(buffer);
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Excel generation failed" });
  }
}
