import React, { useState } from "react";
import { 
  Edit, Trash2, Eye, Download, 
  Filter, Search, Banknote, Save, X
} from "lucide-react";
import { computeSalary } from "../utils/salary";

export default function Employees({ employees = [], setEmployees }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [selectedIds, setSelectedIds] = useState([]);

  const handleDelete = (id) => {
    if (window.confirm("Delete this employee?")) {
      setEmployees(employees.filter(emp => emp.id !== id));
    }
  };

    const handleDeleteAll = () => {
      if (employees.length === 0) {
        alert("No employees to delete");
        return;
      }
      if (window.confirm(`Delete all ${employees.length} employees? This cannot be undone.`)) {
        setEmployees([]);
      }
    };

    const handleDeleteSelected = () => {
      if (selectedIds.length === 0) {
        alert('No employees selected');
        return;
      }
      if (window.confirm(`Delete ${selectedIds.length} selected employee(s)? This cannot be undone.`)) {
        setEmployees(employees.filter(emp => !selectedIds.includes(emp.id)));
        setSelectedIds([]);
      }
    };
  const startEdit = (employee) => {
    setEditingEmployee(employee.id);
    setEditForm({ ...employee });
  };

  const saveEdit = () => {
    const updatedEmployee = computeSalary(editForm);
    setEmployees(employees.map(emp => 
      emp.id === editingEmployee ? updatedEmployee : emp
    ));
    setEditingEmployee(null);
    setEditForm({});
    alert("Employee updated successfully!");
  };

  const bankNames = [
    "State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank",
    "Kotak Mahindra Bank", "Punjab National Bank", "Bank of Baroda",
    "Canara Bank", "Union Bank of India", "Indian Bank"
  ];

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.employeeId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.bankAccount?.includes(searchTerm)
  );

  return (
    <div className="employees-page">
      <div className="page-header">
        <div>
          <h1>Employee Management</h1>
          <p>Total Employees: {employees.length}</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-danger" 
            onClick={handleDeleteSelected}
            disabled={selectedIds.length === 0}
          >
            <Trash2 size={16} />
            Delete Selected
          </button>
          <button 
            className="btn btn-danger" 
            onClick={handleDeleteAll}
            disabled={employees.length === 0}
            style={{ marginLeft: 8 }}
          >
            <Trash2 size={16} />
            Delete All Employees
          </button>
          <button 
            className="btn btn-primary" 
            onClick={() => window.location.hash = "#addEmployee"}
            style={{ marginLeft: 12 }}
          >
            + Add Employee
          </button>
        </div>
      </div>

      <div className="controls-bar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name, ID, department, or account..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Employee ID</th>
              <th>Department</th>
              <th>Basic Salary</th>
              <th>Net Salary</th>
              <th>Bank Details</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredEmployees.map((employee) => (
              <tr key={employee.id}>
                <td style={{ width: 48 }}>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(employee.id)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedIds([...selectedIds, employee.id]);
                        else setSelectedIds(selectedIds.filter(id => id !== employee.id));
                      }}
                    />
                  </label>
                </td>
                <td>
                  <div className="employee-cell">
                    <div className="avatar">{employee.name.charAt(0)}</div>
                    <div>
                      <strong>{employee.name}</strong>
                      <small>{employee.designation || "Employee"}</small>
                    </div>
                  </div>
                </td>
                <td>{employee.employeeId || "N/A"}</td>
                <td>{employee.department || "N/A"}</td>
                <td>₹{employee.basic?.toLocaleString() || 0}</td>
                <td>
                  <strong>₹{employee.net?.toLocaleString() || 0}</strong>
                </td>
                <td>
                  <div className="bank-cell">
                    {employee.bankName ? (
                      <>
                        <div className="bank-name">{employee.bankName}</div>
                        <div className="account-number">
                          A/C: ****{employee.bankAccount?.slice(-4) || "XXXX"}
                        </div>
                      </>
                    ) : (
                      <span className="no-bank">Not Provided</span>
                    )}
                  </div>
                </td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="icon-btn" 
                      onClick={() => startEdit(employee)}
                      title="Edit"
                    >
                      <Edit size={16} />
                    </button>
                    <button 
                      className="icon-btn danger" 
                      onClick={() => handleDelete(employee.id)}
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editingEmployee && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Edit Employee</h3>
              <button className="close-btn" onClick={() => setEditingEmployee(null)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={editForm.name || ""}
                  onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Basic Salary</label>
                  <input
                    type="number"
                    value={editForm.basic || ""}
                    onChange={(e) => setEditForm({...editForm, basic: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>HRA</label>
                  <input
                    type="number"
                    value={editForm.hra || ""}
                    onChange={(e) => setEditForm({...editForm, hra: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Conveyance</label>
                  <input
                    type="number"
                    value={editForm.conveyance || ""}
                    onChange={(e) => setEditForm({...editForm, conveyance: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Other Allowances</label>
                  <input
                    type="number"
                    value={editForm.other || ""}
                    onChange={(e) => setEditForm({...editForm, other: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>PF Contribution</label>
                  <input
                    type="number"
                    value={editForm.pf || ""}
                    onChange={(e) => setEditForm({...editForm, pf: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Income Tax</label>
                  <input
                    type="number"
                    value={editForm.tax || ""}
                    onChange={(e) => setEditForm({...editForm, tax: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Professional Tax</label>
                  <input
                    type="number"
                    value={editForm.professionalTax || 200}
                    onChange={(e) => setEditForm({...editForm, professionalTax: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="form-section">
                <h4><Banknote size={16} /> Bank Details</h4>
                <div className="form-row">
                  <div className="form-group">
                    <label>Bank Name</label>
                    <select
                      value={editForm.bankName || ""}
                      onChange={(e) => setEditForm({...editForm, bankName: e.target.value})}
                    >
                      <option value="">Select Bank</option>
                      {bankNames.map(bank => (
                        <option key={bank} value={bank}>{bank}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Account Number</label>
                    <input
                      type="text"
                      value={editForm.bankAccount || ""}
                      onChange={(e) => setEditForm({...editForm, bankAccount: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>IFSC Code</label>
                    <input
                      type="text"
                      value={editForm.bankIfsc || ""}
                      onChange={(e) => setEditForm({...editForm, bankIfsc: e.target.value})}
                    />
                  </div>
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setEditingEmployee(null)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={saveEdit}>
                <Save size={16} />
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}