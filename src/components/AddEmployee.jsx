import React, { useState } from "react";
import { Save, UserPlus, Banknote, Building } from "lucide-react";
import { computeSalary } from "../utils/salary";

export default function AddEmployee({ employees, setEmployees }) {
  const [formData, setFormData] = useState({
    // Personal Details
    name: "",
    employeeId: "",
    department: "",
    designation: "",
    email: "",
    phone: "",
    
    // Salary Details
    basic: "",
    hra: "",
    conveyance: "",
    other: "",
    pf: "",
    tax: "",
    professionalTax: "200", // Default 200
    
    // Bank Details
    bankName: "",
    bankAccount: "",
    bankIfsc: "",
    
    // Other
    panNumber: "",
    aadharNumber: ""
  });

  const departments = [
    "Engineering", "Sales", "Marketing", "HR", 
    "Finance", "Operations", "Support", "Management"
  ];

  const bankNames = [
    "State Bank of India",
    "HDFC Bank",
    "ICICI Bank",
    "Axis Bank",
    "Kotak Mahindra Bank",
    "Punjab National Bank",
    "Bank of Baroda",
    "Canara Bank",
    "Union Bank of India",
    "Indian Bank"
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Calculate salary
    const employeeData = computeSalary(formData);
    
    const newEmployee = {
      id: Date.now().toString(),
      ...employeeData,
      employeeId: formData.employeeId || `EMP${String(employees.length + 1).padStart(4, '0')}`,
      status: "active",
      joinDate: new Date().toISOString().split('T')[0]
    };

    setEmployees([...employees, newEmployee]);
    
    // Reset form
    setFormData({
      name: "",
      employeeId: "",
      department: "",
      designation: "",
      email: "",
      phone: "",
      basic: "",
      hra: "",
      conveyance: "",
      other: "",
      pf: "",
      tax: "",
      professionalTax: "200",
      bankName: "",
      bankAccount: "",
      bankIfsc: "",
      panNumber: "",
      aadharNumber: ""
    });

    alert("Employee added successfully!");
  };

  // Calculate preview values
  const calculatePreview = () => {
    const basic = parseFloat(formData.basic) || 0;
    const hra = parseFloat(formData.hra) || 0;
    const conveyance = parseFloat(formData.conveyance) || 0;
    const other = parseFloat(formData.other) || 0;
    const pf = parseFloat(formData.pf) || 0;
    const tax = parseFloat(formData.tax) || 0;
    const professionalTax = parseFloat(formData.professionalTax) || 200;

    const gross = basic + hra + conveyance + other;
    const deductions = pf + tax + professionalTax;
    const net = gross - deductions;

    return { gross, deductions, net, professionalTax };
  };

  const preview = calculatePreview();

  return (
    <div className="add-employee-page">
      <div className="page-header">
        <h1>Add New Employee</h1>
        <p>Enter complete employee details including bank information</p>
      </div>

      <form onSubmit={handleSubmit} className="employee-form">
        {/* Personal Details Section */}
        <div className="form-section">
          <h3><UserPlus size={18} /> Personal Details</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
                placeholder="John Doe"
              />
            </div>
            <div className="form-group">
              <label>Employee ID</label>
              <input
                type="text"
                value={formData.employeeId}
                onChange={(e) => setFormData({...formData, employeeId: e.target.value})}
                placeholder="EMP001 (Auto-generated if empty)"
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Department *</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({...formData, department: e.target.value})}
                required
              >
                <option value="">Select Department</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Designation</label>
              <input
                type="text"
                value={formData.designation}
                onChange={(e) => setFormData({...formData, designation: e.target.value})}
                placeholder="Software Engineer"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="john.doe@company.com"
              />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                placeholder="+91 9876543210"
              />
            </div>
          </div>
        </div>

        {/* Salary Details Section */}
        <div className="form-section">
          <h3>💵 Salary Details</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Basic Salary *</label>
              <input
                type="number"
                value={formData.basic}
                onChange={(e) => setFormData({...formData, basic: e.target.value})}
                required
                placeholder="50000"
                min="0"
              />
            </div>
            <div className="form-group">
              <label>HRA</label>
              <input
                type="number"
                value={formData.hra}
                onChange={(e) => setFormData({...formData, hra: e.target.value})}
                placeholder="20000"
                min="0"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Conveyance Allowance</label>
              <input
                type="number"
                value={formData.conveyance}
                onChange={(e) => setFormData({...formData, conveyance: e.target.value})}
                placeholder="1600"
                min="0"
              />
            </div>
            <div className="form-group">
              <label>Other Allowances</label>
              <input
                type="number"
                value={formData.other}
                onChange={(e) => setFormData({...formData, other: e.target.value})}
                placeholder="0"
                min="0"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>PF Contribution</label>
              <input
                type="number"
                value={formData.pf}
                onChange={(e) => setFormData({...formData, pf: e.target.value})}
                placeholder="1800"
                min="0"
              />
            </div>
            <div className="form-group">
              <label>Income Tax (TDS)</label>
              <input
                type="number"
                value={formData.tax}
                onChange={(e) => setFormData({...formData, tax: e.target.value})}
                placeholder="5000"
                min="0"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Professional Tax *</label>
              <input
                type="number"
                value={formData.professionalTax}
                onChange={(e) => setFormData({...formData, professionalTax: e.target.value})}
                required
                placeholder="200"
                min="0"
              />
              <small className="field-hint">Standard ₹200 per month in most states</small>
            </div>
          </div>
        </div>

        {/* Bank Details Section */}
        <div className="form-section">
          <h3><Banknote size={18} /> Bank Details</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Bank Name *</label>
              <select
                value={formData.bankName}
                onChange={(e) => setFormData({...formData, bankName: e.target.value})}
                required
              >
                <option value="">Select Bank</option>
                {bankNames.map(bank => (
                  <option key={bank} value={bank}>{bank}</option>
                ))}
                <option value="Other">Other Bank</option>
              </select>
            </div>
            <div className="form-group">
              <label>Account Number *</label>
              <input
                type="text"
                value={formData.bankAccount}
                onChange={(e) => setFormData({...formData, bankAccount: e.target.value})}
                required
                placeholder="123456789012"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>IFSC Code *</label>
              <input
                type="text"
                value={formData.bankIfsc}
                onChange={(e) => setFormData({...formData, bankIfsc: e.target.value})}
                required
                placeholder="HDFC0001234"
                style={{ textTransform: 'uppercase' }}
              />
            </div>
            <div className="form-group">
              <label>PAN Number</label>
              <input
                type="text"
                value={formData.panNumber}
                onChange={(e) => setFormData({...formData, panNumber: e.target.value})}
                placeholder="ABCDE1234F"
                style={{ textTransform: 'uppercase' }}
              />
            </div>
          </div>
        </div>

        {/* Salary Preview */}
        <div className="salary-preview">
          <h4>💰 Salary Preview</h4>
          <div className="preview-grid">
            <div className="preview-item">
              <span>Gross Salary:</span>
              <span>₹{preview.gross.toLocaleString()}</span>
            </div>
            <div className="preview-item">
              <span>PF Contribution:</span>
              <span>₹{(parseFloat(formData.pf) || 0).toLocaleString()}</span>
            </div>
            <div className="preview-item">
              <span>Income Tax:</span>
              <span>₹{(parseFloat(formData.tax) || 0).toLocaleString()}</span>
            </div>
            <div className="preview-item highlight">
              <span>Professional Tax:</span>
              <span>₹{preview.professionalTax.toLocaleString()}</span>
            </div>
            <div className="preview-item">
              <span>Total Deductions:</span>
              <span>₹{preview.deductions.toLocaleString()}</span>
            </div>
            <div className="preview-item total">
              <span>Net Salary (Take Home):</span>
              <span>₹{preview.net.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            <Save size={16} />
            Add Employee
          </button>
        </div>
      </form>
    </div>
  );
}