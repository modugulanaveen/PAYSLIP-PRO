
import React, { useState } from "react";
import Papa from "papaparse";
import { computeSalary } from "../utils/salary";
import { Upload, AlertCircle, FileSpreadsheet, Download } from "lucide-react";

export default function CSVUpload({ employees = [], setEmployees }) {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [fileName, setFileName] = useState("");

  const handleFile = (file) => {
    setError("");
    setSuccess("");
    setFileName(file.name);
    
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          setError(`CSV parse errors: ${results.errors.map(e => e.message).join(', ')}`);
          return;
        }

        const parsed = results.data.map((row, index) => {
          // Clean and validate data
          const cleanedRow = {};
          for (const key in row) {
            if (row[key] === null || row[key] === undefined || row[key] === '') {
              cleanedRow[key.toLowerCase()] = '';
            } else {
              cleanedRow[key.toLowerCase()] = row[key].toString().trim();
            }
          }

          // Generate employee ID if not provided
          const employeeId = cleanedRow.employeeid || 
                            cleanedRow.empid || 
                            cleanedRow.id || 
                            `EMP${String(employees.length + index + 1).padStart(4, '0')}`;

          // Handle mixed alphanumeric IDs
          let finalEmployeeId = employeeId;
          if (employeeId && /[a-zA-Z]/.test(employeeId)) {
            // Keep as is if contains letters
            finalEmployeeId = employeeId;
          }

          // Parse numeric values with proper handling
          const parseNumber = (value) => {
            if (!value || value === '') return 0;
            // Remove any commas, currency symbols, etc.
            const cleaned = value.toString()
              .replace(/[₹,]/g, '')
              .replace(/\s+/g, '')
              .trim();
            const num = parseFloat(cleaned);
            return isNaN(num) ? 0 : num;
          };

          const e = {
            // Employee details
            id: `EMP-${Date.now()}-${index}`, // Unique ID for internal use
            employeeId: finalEmployeeId,
            name: cleanedRow.name || cleanedRow.fullname || `Employee ${index + 1}`,
            department: cleanedRow.department || cleanedRow.dept || "General",
            designation: cleanedRow.designation || cleanedRow.position || "Employee",
            
            // Salary components
            basic: parseNumber(cleanedRow.basic || cleanedRow.basicsalary || 0),
            hra: parseNumber(cleanedRow.hra || 0),
            conveyance: parseNumber(cleanedRow.conveyance || cleanedRow.conveyanceallowance || 0),
            other: parseNumber(cleanedRow.other || cleanedRow.otherallowances || 0),
            pf: parseNumber(cleanedRow.pf || cleanedRow.providentfund || 0),
            tax: parseNumber(cleanedRow.tax || cleanedRow.incometax || cleanedRow.tds || 0),
            professionalTax: parseNumber(cleanedRow.professionaltax || cleanedRow.pt || 200),
            otherDeductions: parseNumber(cleanedRow.otherdeductions || 0),
            
            // Bank details
            bankName: cleanedRow.bankname || cleanedRow.bank || "",
            bankAccount: cleanedRow.bankaccount || cleanedRow.accountno || cleanedRow.accountnumber || "",
            bankIfsc: cleanedRow.ifsc || cleanedRow.ifscode || "",
            
            // Contact info
            email: cleanedRow.email || "",
            phone: cleanedRow.phone || cleanedRow.mobile || cleanedRow.phonenumber || "",
            panNumber: cleanedRow.pan || cleanedRow.pannumber || ""
          };

          // Calculate salary
          return computeSalary(e);
        });

        // Validate parsed data
        const validEmployees = parsed.filter(emp => emp.name && emp.name !== "Employee");
        
        if (validEmployees.length === 0) {
          setError("No valid employee data found in CSV. Please check the format.");
          return;
        }

        // Add to existing employees
        setEmployees([...employees, ...validEmployees]);
        setSuccess(`Successfully imported ${validEmployees.length} employees`);
        
        // Clear success message after 5 seconds
        setTimeout(() => setSuccess(""), 5000);
      },
      error: (err) => {
        setError(`CSV parse error: ${err.message}`);
      }
    });
  };

  const downloadTemplate = () => {
    const headers = [
      'Name', 'EmployeeID', 'Department', 'Designation', 'Basic', 'HRA', 
      'Conveyance', 'Other', 'PF', 'Tax', 'ProfessionalTax', 'BankName', 
      'BankAccount', 'IFSC', 'Email', 'Phone', 'PAN'
    ];
    
    const sampleData = [
      'John Doe', 'EMP001', 'Engineering', 'Software Engineer', '50000', '20000', 
      '1600', '0', '1800', '5000', '200', 'HDFC Bank', '123456789012', 'HDFC0001234', 
      'john@company.com', '+91 9876543210', 'ABCDE1234F'
    ];
    
    const csvContent = [
      headers.join(','),
      sampleData.join(',')
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'employee_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="csv-upload-page">
      <div className="page-header">
        <div>
          <h1>Import Employees from CSV</h1>
          <p>Upload CSV file to import multiple employees at once</p>
        </div>
      </div>

      <div className="upload-section">
        <div className="upload-card">
          <div className="upload-header">
            <FileSpreadsheet size={48} />
            <h3>CSV Import</h3>
            <p>Upload a CSV file with employee data</p>
          </div>

          {error && (
            <div className="error-message">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="success-message">
              <AlertCircle size={16} />
              <span>{success}</span>
            </div>
          )}

          <div className="upload-area">
            <div className="file-upload-container">
              {fileName ? (
                <div className="file-selected">
                  <FileSpreadsheet size={24} />
                  <div>
                    <p><strong>Selected file:</strong> {fileName}</p>
                    <button 
                      className="btn-text"
                      onClick={() => setFileName("")}
                    >
                      Choose different file
                    </button>
                  </div>
                </div>
              ) : (
                <label className="upload-zone">
                  <Upload size={32} />
                  <span className="upload-title">Click to browse or drag & drop</span>
                  <span className="file-hint">CSV files only (max 5MB)</span>
                  
                  <div className="upload-button-wrapper">
                    <span className="btn btn-primary">
                      <Upload size={16} />
                      Choose File
                    </span>
                    <input
                      type="file"
                      id="csv-upload-input"
                      accept=".csv"
                      onChange={(e) => {
                        const f = e.target.files && e.target.files[0];
                        if (!f) return;
                        
                        if (f.size > 5 * 1024 * 1024) {
                          setError("File size should be less than 5MB");
                          return;
                        }
                        
                        if (f.type !== 'text/csv' && !f.name.endsWith('.csv')) {
                          setError("Please upload a CSV file");
                          return;
                        }
                        
                        handleFile(f);
                      }}
                      style={{ display: 'none' }}
                    />
                  </div>
                </label>
              )}
            </div>
          </div>

          <div className="template-section">
            <h4>CSV Format Requirements</h4>
            <div className="format-info">
              <p><strong>Required columns:</strong> Name, EmployeeID (can be alphanumeric), Basic</p>
              <p><strong>Optional columns:</strong> Department, Designation, HRA, Conveyance, Other, PF, Tax, ProfessionalTax, BankName, BankAccount, IFSC, Email, Phone, PAN</p>
              <p><strong>Note:</strong> EmployeeID can contain letters and numbers (e.g., EMP001, DEV-2024, A123)</p>
            </div>
            
            <button 
              className="btn btn-secondary"
              onClick={downloadTemplate}
              style={{ marginTop: '16px' }}
            >
              <Download size={16} />
              Download Template CSV
            </button>
          </div>

          <div className="instructions">
            <h4>Instructions:</h4>
            <ol>
              <li>Download the template above</li>
              <li>Fill in employee data (at minimum: Name, EmployeeID, Basic Salary)</li>
              <li>Save as CSV file</li>
              <li>Click "Choose File" button above to upload</li>
              <li>Imported employees can be edited later in the Employees page</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}