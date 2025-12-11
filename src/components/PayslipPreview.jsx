import React, { useRef } from "react";
import { computeSalary } from "../utils/salary";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import JSZip from "jszip";
import { saveAs } from "file-saver";

/*
  WYSIWYG PDF export using html2canvas -> jsPDF
  - Captures each on-screen payslip element to a high-res image
  - Inserts that image into an A4 PDF page
  - Supports single PDF download and bulk ZIP of PDFs
*/

function formatINR(n) {
  return "₹" + Number(n || 0).toLocaleString("en-IN");
}

/* Create a jsPDF doc from a DOM element (returns blob) */
async function elementToPdfBlob(element) {
  // use higher scale for better quality
  const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: null });
  const imgData = canvas.toDataURL("image/png");

  // A4 page size in points (pt)
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  // Image dimensions
  const imgProps = pdf.getImageProperties(imgData);
  const imgWidth = pageWidth - 80; // leave margins
  const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

  // If content height is taller than page, scale to fit height instead
  let finalWidth = imgWidth;
  let finalHeight = imgHeight;
  if (imgHeight > (pageHeight - 80)) {
    finalHeight = pageHeight - 80;
    finalWidth = (imgProps.width * finalHeight) / imgProps.height;
  }

  const x = (pageWidth - finalWidth) / 2;
  const y = 40;

  pdf.addImage(imgData, "PNG", x, y, finalWidth, finalHeight, undefined, "FAST");

  // return blob for zipping or further processing
  return pdf.output("blob");
}

export default function PayslipPreview({ employees = [], settings = {} }) {
  // refs for each payslip element so we can capture them
  const refs = useRef([]);

  // ensure refs array length matches employees
  refs.current = employees.map((_, i) => refs.current[i] ?? React.createRef());

  const downloadSingle = async (index) => {
    const el = refs.current[index]?.current;
    if (!el) return alert("Payslip element not found");
    try {
      const blob = await elementToPdfBlob(el);
      saveAs(blob, `${(employees[index].name || "payslip").replace(/\s+/g, "_")}.pdf`);
    } catch (err) {
      console.error(err);
      alert("Failed to generate PDF: " + err.message);
    }
  };

  const downloadAllZip = async () => {
    if (!employees.length) return alert("No employees to export");
    const zip = new JSZip();

    // generate sequentially to avoid heavy parallel memory use
    for (let i = 0; i < employees.length; i++) {
      const el = refs.current[i]?.current;
      if (!el) continue;
      try {
        const blob = await elementToPdfBlob(el);
        const fileName = `${(employees[i].name || "payslip").replace(/\s+/g, "_")}.pdf`;
        zip.file(fileName, blob);
      } catch (err) {
        console.error("Error generating for", employees[i], err);
      }
    }

    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, "payslips.zip");
  };

  return (
    <div>
      <div className="header">
        <div className="h-title">Payslip Preview</div>
        <div className="h-actions">
          <button className="btn btn-ghost" onClick={downloadAllZip}>Download All (ZIP)</button>
        </div>
      </div>

      {employees.length === 0 && <div className="card">No employees found</div>}

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {employees.map((raw, i) => {
          const e = computeSalary(raw);

          // render the on-screen payslip — this is what html2canvas will capture
          return (
            <div
              key={i}
              ref={(el) => (refs.current[i].current = el)}
              className="payslip"
              role="region"
              aria-labelledby={`payslip-${i}`}
              style={{ maxWidth: 760 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16 }}>{settings.companyName || "Company Name"}</div>
                  <div className="small-muted" style={{ marginTop: 6 }}>{settings.address || ""}</div>
                </div>

                {settings.logoDataUrl ? (
                  <img src={settings.logoDataUrl} alt="logo" className="logo-preview" />
                ) : (
                  <div style={{ width: 88, height: 44, borderRadius: 8, background: "linear-gradient(90deg,#6366f1,#4f46e5)" }} />
                )}
              </div>

              <div className="meta">Payslip - {raw.month || "Month not set"}</div>

              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, color: "#6b7280" }}>Employee</div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{e.name}</div>
                  <div style={{ marginTop: 6, color: "#6b7280" }}>ID: {e.id || ""} • Dept: {e.department || ""}</div>
                </div>

                <div style={{ width: 220, background: "#fbfbff", borderRadius: 8, padding: 10, border: "1px solid #eef2ff" }}>
                  <div style={{ fontSize: 12, color: "#6b7280" }}>Month</div>
                  <div style={{ fontWeight: 700, fontSize: 14, marginTop: 6 }}>{e.month || "—"}</div>
                  <div style={{ height: 8 }} />
                  <div style={{ fontSize: 12, color: "#6b7280" }}>Net Salary</div>
                  <div style={{ fontWeight: 800, fontSize: 18, marginTop: 6 }}>{formatINR(e.net)}</div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
                <div style={{ flex: 1, background: "#fff", borderRadius: 8, border: "1px solid #eef2ff", padding: 12 }}>
                  <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>Earnings</div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}><div>Basic</div><div>{formatINR(e.basic)}</div></div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}><div>HRA</div><div>{formatINR(e.hra)}</div></div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}><div>Conveyance</div><div>{formatINR(e.conveyance)}</div></div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}><div>Other</div><div>{formatINR(e.other)}</div></div>
                  <div style={{ height: 6 }} />
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderTop: "1px dashed #f0f0f5", marginTop: 8, fontWeight: 700 }}>
                    <div>Gross</div><div>{formatINR(e.gross)}</div>
                  </div>
                </div>

                <div style={{ width: 260, background: "#fff", borderRadius: 8, border: "1px solid #fff", padding: 12 }}>
                  <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>Deductions</div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}><div>Other</div><div>{formatINR(raw.deductions)}</div></div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}><div>PF</div><div>{formatINR(raw.pf)}</div></div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}><div>Tax</div><div>{formatINR(raw.tax)}</div></div>

                  <div style={{ height: 6 }} />
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderTop: "1px dashed #f0f0f5", marginTop: 8, fontWeight: 800 }}>
                    <div>Total Deductions</div><div>{formatINR(e.deductions)}</div>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 18 }}>
                <div style={{ color: "#6b7280", fontSize: 13 }}>This is a computer generated payslip and does not require signature.</div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 700 }}>Net Pay</div>
                  <div style={{ fontSize: 18, fontWeight: 900 }}>{formatINR(e.net)}</div>
                </div>
              </div>

              <div style={{ marginTop: 12 }}>
                <button className="btn btn-primary" onClick={() => downloadSingle(i)}>Download PDF</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
