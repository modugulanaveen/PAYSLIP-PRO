import React, { useRef, useState, useEffect, useMemo } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { 
  Download, Mail, Printer, FileText,
  Calendar, Check, Building, PenTool
} from "lucide-react";

export default function PayslipGenerator({ employees = [], settings = {} }) {
  const currentYear = new Date().getFullYear();
  const minYearLimit = 2000; // Lower bound for year selection
  const maxYearLimit = settings.maxPayrollYear || currentYear + 5; // Allow a few years into the future (configurable)
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toLocaleString('default', { month: 'long' }));
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [signatureLoaded, setSignatureLoaded] = useState(false);
  const payslipRefs = useRef([]);

  // Generate months for selected year
  const getMonthsForYear = (year) => {
    const currentDate = new Date();
    const isCurrentYear = year === currentYear;
    const isFutureYear = year > currentYear;
    const monthsToShow = isFutureYear ? 12 : (isCurrentYear ? currentDate.getMonth() + 1 : 12);
    
    const monthsList = [];
    for (let i = monthsToShow - 1; i >= 0; i--) {
      const date = new Date(year, i);
      monthsList.push(date.toLocaleString('default', { month: 'long' }));
    }
    return monthsList;
  };

  const months = useMemo(() => getMonthsForYear(selectedYear), [selectedYear, currentYear, maxYearLimit]);

  // Preload images
  useEffect(() => {
    if (settings.logoDataUrl) {
      const img = new Image();
      img.src = settings.logoDataUrl;
      img.onload = () => setLogoLoaded(true);
    }
    if (settings.signatureImage) {
      const img = new Image();
      img.src = settings.signatureImage;
      img.onload = () => setSignatureLoaded(true);
    }
  }, [settings.logoDataUrl, settings.signatureImage]);

  // Format currency
  const formatINR = (amount) => {
    return "₹" + Number(amount || 0).toLocaleString("en-IN");
  };

  // Generate PDF for single employee
  const generatePDF = async (employee, index) => {
    const element = payslipRefs.current[index];
    if (!element) return null;

    try {
      // Wait for images to load
      await new Promise(resolve => setTimeout(resolve, 500));

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        allowTaint: true
      });

      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF('portrait', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const imgWidth = pdfWidth - 40;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let finalHeight = imgHeight;
      let finalWidth = imgWidth;

      if (imgHeight > pdfHeight - 40) {
        finalHeight = pdfHeight - 40;
        finalWidth = (canvas.width * finalHeight) / canvas.height;
      }

      const x = (pdfWidth - finalWidth) / 2;
      const y = 20;

      pdf.addImage(imgData, 'PNG', x, y, finalWidth, finalHeight);
      
      return pdf.output('blob');
    } catch (error) {
      console.error("PDF generation error:", error);
      alert("Failed to generate PDF. Please try again.");
      return null;
    }
  };

  // Download single payslip
  const downloadSingle = async (employee, index) => {
    const pdfBlob = await generatePDF(employee, index);
    if (pdfBlob) {
      const sanitizedMonth = selectedMonth.replace(/\s+/g, '_');
      saveAs(pdfBlob, `${employee.name.replace(/\s+/g, '_')}_${sanitizedMonth}_${selectedYear}.pdf`);
    }
  };

  // Download all selected payslips as ZIP
  const downloadAll = async () => {
    if (selectedEmployees.length === 0) {
      alert("Please select employees first");
      return;
    }

    const zip = new JSZip();
    
    for (let i = 0; i < employees.length; i++) {
      if (selectedEmployees.includes(employees[i].id)) {
        const pdfBlob = await generatePDF(employees[i], i);
        if (pdfBlob) {
          const sanitizedMonth = selectedMonth.replace(/\s+/g, '_');
          const fileName = `${employees[i].name.replace(/\s+/g, '_')}_${sanitizedMonth}_${selectedYear}.pdf`;
          zip.file(fileName, pdfBlob);
        }
      }
    }

    const content = await zip.generateAsync({ type: "blob" });
    const sanitizedMonthForZip = selectedMonth.replace(/\s+/g, '_');
    saveAs(content, `Payslips_${sanitizedMonthForZip}_${selectedYear}.zip`);
  };

  return (
    <div className="payslip-generator">
      <div className="page-header">
        <div>
          <h1>Generate Payslips</h1>
          <p>Select year, month, employees and generate professional payslips</p>
        </div>
        <div className="header-actions">
          <div className="year-stepper">
            <Calendar size={16} />
            <button
              className="icon-btn year-decrement"
              onClick={() => {
                setSelectedYear((prev) => {
                  const newYear = Math.max(prev - 1, minYearLimit);
                  const monthsInYear = getMonthsForYear(newYear);
                  setSelectedMonth(monthsInYear[0]);
                  return newYear;
                });
              }}
              title="Previous Year"
              disabled={selectedYear <= minYearLimit}
            >
              -
            </button>
            <div className="year-display">{selectedYear}</div>
            <button
              className="icon-btn year-increment"
              onClick={() => {
                setSelectedYear((prev) => {
                  const newYear = Math.min(prev + 1, maxYearLimit);
                  const monthsInYear = getMonthsForYear(newYear);
                  setSelectedMonth(monthsInYear[0]);
                  return newYear;
                });
              }}
              title="Next Year"
              disabled={selectedYear >= maxYearLimit}
            >
              +
            </button>
          </div>
          <div className="month-selector">
            <Calendar size={16} />
            <select 
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              title="Select Month"
            >
              {months.map(month => (
                <option key={month} value={month}>{month}</option>
              ))}
            </select>
          </div>
          <button 
            className="btn btn-primary"
            onClick={downloadAll}
            disabled={selectedEmployees.length === 0}
          >
            <Download size={16} />
            Download Selected ({selectedEmployees.length})
          </button>
        </div>
      </div>

      <div className="controls-bar">
        <div className="selection-controls">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={selectedEmployees.length === employees.length}
              onChange={(e) => {
                if (e.target.checked) {
                  setSelectedEmployees(employees.map(emp => emp.id));
                } else {
                  setSelectedEmployees([]);
                }
              }}
            />
            <span>Select All Employees</span>
          </label>
          <span className="selected-count">
            {selectedEmployees.length} selected
          </span>
        </div>
        
        <div className="signature-info">
          <div className="signature-preview-small">
            <PenTool size={16} />
            <span>Signature: {settings.authorizedSignatory || "Not Set"}</span>
            {settings.signatureImage && (
              <div className="signature-indicator">(Image)</div>
            )}
          </div>
        </div>
      </div>

      <div className="payslip-preview-grid">
        {employees.map((employee, index) => (
          <div key={employee.id} className="payslip-card">
            <div className="payslip-header">
              <label className="employee-check">
                <input
                  type="checkbox"
                  checked={selectedEmployees.includes(employee.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedEmployees([...selectedEmployees, employee.id]);
                    } else {
                      setSelectedEmployees(selectedEmployees.filter(id => id !== employee.id));
                    }
                  }}
                />
                <div className="employee-info">
                  <span>{employee.name}</span>
                  <small>Net: {formatINR(employee.net || 0)} | Dept: {employee.department}</small>
                </div>
              </label>
              <div className="payslip-actions">
                <button 
                  className="icon-btn"
                  onClick={() => downloadSingle(employee, index)}
                  title="Download PDF"
                >
                  <Download size={16} />
                </button>
              </div>
            </div>

            {/* Payslip Content - This gets converted to PDF */}
            <div 
              ref={el => payslipRefs.current[index] = el}
              className="payslip-content"
            >
              <div className="payslip-template">
                {/* Header */}
                <div className="payslip-header-section">
                  <div className="company-info">
                    {settings.logoDataUrl && logoLoaded ? (
                      <img 
                        src={settings.logoDataUrl} 
                        alt="Company Logo" 
                        className="company-logo"
                        crossOrigin="anonymous"
                        style={{ 
                          height: '80px', 
                          width: 'auto',
                          maxWidth: '200px',
                          objectFit: 'contain'
                        }}
                      />
                    ) : (
                      <div className="company-logo-placeholder">
                        <Building size={40} />
                      </div>
                    )}
                    <div className="company-details">
                      <h2>{settings.companyName || "Your Company Name"}</h2>
                      <p>{settings.address || "123 Business Street, City, State"}</p>
                      <p>PAN: {settings.panNumber || "ABCDE1234F"} | TAN: {settings.tanNumber || "BLRA12345F"}</p>
                    </div>
                  </div>
                  <div className="payslip-title">
                    <h1>PAYSLIP</h1>
                    <p className="month-label">For the month of {selectedMonth} {selectedYear}</p>
                    <p className="payslip-id">ID: {employee.employeeId || `EMP${employee.id.slice(-4)}`}</p>
                  </div>
                </div>

                {/* Employee Info */}
                <div className="employee-info-section">
                  <div className="employee-details">
                    <h3>Employee Information</h3>
                    <div className="info-grid">
                      <div className="info-item">
                        <span>Name:</span>
                        <strong>{employee.name}</strong>
                      </div>
                      <div className="info-item">
                        <span>Employee ID:</span>
                        <span>{employee.employeeId || "N/A"}</span>
                      </div>
                      <div className="info-item">
                        <span>Department:</span>
                        <span>{employee.department || "N/A"}</span>
                      </div>
                      <div className="info-item">
                        <span>Designation:</span>
                        <span>{employee.designation || "Employee"}</span>
                      </div>
                    </div>
                    
                    {/* Bank Details */}
                    <div className="bank-details-section">
                      <h4>Bank Details</h4>
                      <div className="info-grid">
                        <div className="info-item">
                          <span>Bank Name:</span>
                          <span>{employee.bankName || "Not Provided"}</span>
                        </div>
                        <div className="info-item">
                          <span>Account Number:</span>
                          <span>{employee.bankAccount ? `XXXX${employee.bankAccount.slice(-4)}` : "Not Provided"}</span>
                        </div>
                        <div className="info-item">
                          <span>IFSC Code:</span>
                          <span>{employee.bankIfsc || "Not Provided"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="net-salary-box">
                    <div className="net-label">Net Salary Payable</div>
                    <div className="net-amount">{formatINR(employee.net || 0)}</div>
                    <div className="payment-date">
                      Payable by: 1st {selectedMonth.split(" ")[0]}
                    </div>
                  </div>
                </div>

                {/* Salary Breakdown */}
                <div className="salary-breakdown">
                  <div className="earnings-section">
                    <h4><Check size={16} /> Earnings</h4>
                    <table className="breakdown-table">
                      <tbody>
                        <tr>
                          <td>Basic Salary</td>
                          <td>{formatINR(employee.basic || 0)}</td>
                        </tr>
                        <tr>
                          <td>House Rent Allowance</td>
                          <td>{formatINR(employee.hra || 0)}</td>
                        </tr>
                        <tr>
                          <td>Conveyance Allowance</td>
                          <td>{formatINR(employee.conveyance || 0)}</td>
                        </tr>
                        <tr>
                          <td>Other Allowances</td>
                          <td>{formatINR(employee.other || 0)}</td>
                        </tr>
                        <tr className="total-row">
                          <td><strong>Total Earnings</strong></td>
                          <td><strong>{formatINR(employee.gross || 0)}</strong></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="deductions-section">
                    <h4><Check size={16} /> Deductions</h4>
                    <table className="breakdown-table">
                      <tbody>
                        <tr>
                          <td>Provident Fund (PF)</td>
                          <td>{formatINR(employee.pf || 0)}</td>
                        </tr>
                        <tr className="highlight">
                          <td><strong>Professional Tax</strong></td>
                          <td><strong>{formatINR(employee.professionalTax || 200)}</strong></td>
                        </tr>
                        <tr>
                          <td>Income Tax (TDS)</td>
                          <td>{formatINR(employee.tax || 0)}</td>
                        </tr>
                        <tr>
                          <td>Other Deductions</td>
                          <td>{formatINR(employee.otherDeductions || 0)}</td>
                        </tr>
                        <tr className="total-row">
                          <td><strong>Total Deductions</strong></td>
                          <td><strong>{formatINR(employee.deductions || 0)}</strong></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Summary & Signature Section */}
                <div className="payslip-summary">
                  <div className="summary-left">
                    <div className="final-amount">
                      <div className="final-label">Net Amount Payable</div>
                      <div className="final-value">{formatINR(employee.net || 0)}</div>
                      <div className="amount-words">
                        {numberToWords(Math.floor(employee.net || 0))} Only
                      </div>
                    </div>
                    
                    <div className="declaration-section">
                      <p className="declaration">
                        <strong>Declaration:</strong> This is a computer generated payslip and does not require signature.
                      </p>
                      <div className="generation-info">
                        <p>Generated on: {new Date().toLocaleDateString('en-IN')} at {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
                        <p>System Generated Payslip - Reference No: PS-{employee.id.slice(-8)}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="signature-section">
                    <div className="signature-container">
                      {settings.signatureImage && signatureLoaded ? (
                        <div className="signature-with-image">
                          <img 
                            src={settings.signatureImage} 
                            alt="Signature" 
                            className="signature-img"
                            crossOrigin="anonymous"
                          />
                        </div>
                      ) : (
                        <div className="signature-line"></div>
                      )}
                      
                      <div className="signature-details">
                        <p className="signatory-name">
                          <strong>{settings.authorizedSignatory || "Authorized Signatory"}</strong>
                        </p>
                        <p className="signatory-title">
                          {settings.signatureTitle || "Authorized Signatory"}
                        </p>
                        <p className="company-name">
                          {settings.companyName || "Company Name"}
                        </p>
                      </div>
                    </div>
                    
                    <div className="stamp-placeholder">
                      <div className="stamp-circle">
                        <span>PAID</span>
                      </div>
                      <p>Payment Processed</p>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="payslip-footer">
                  <p>For any queries, contact: {settings.email || "hr@company.com"} | Phone: {settings.phone || "+91 1234567890"}</p>
                  <p className="footer-note">This payslip is confidential. Please keep it safe. Any discrepancy must be reported within 7 days.</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {employees.length === 0 && (
        <div className="empty-state">
          <FileText size={48} />
          <h3>No Employees Found</h3>
          <p>Add employees first to generate payslips</p>
          <button 
            className="btn btn-primary"
            onClick={() => window.location.hash = "#addEmployee"}
          >
            Add Employee
          </button>
        </div>
      )}
    </div>
  );
}

// Number to words function
function numberToWords(num) {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  
  if (num === 0) return 'Zero';
  
  function convertHundreds(num) {
    let result = '';
    if (num > 99) {
      result += ones[Math.floor(num / 100)] + ' Hundred ';
      num %= 100;
    }
    if (num > 19) {
      result += tens[Math.floor(num / 10)] + ' ';
      num %= 10;
    } else if (num > 9) {
      result += teens[num - 10] + ' ';
      return result;
    }
    if (num > 0) {
      result += ones[num] + ' ';
    }
    return result;
  }
  
  let words = '';
  if (num >= 10000000) {
    words += convertHundreds(Math.floor(num / 10000000)) + 'Crore ';
    num %= 10000000;
  }
  if (num >= 100000) {
    words += convertHundreds(Math.floor(num / 100000)) + 'Lakh ';
    num %= 100000;
  }
  if (num >= 1000) {
    words += convertHundreds(Math.floor(num / 1000)) + 'Thousand ';
    num %= 1000;
  }
  if (num > 0) {
    words += convertHundreds(num);
  }
  
  return words.trim() + ' Rupees';
}