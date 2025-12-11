export function computeSalary(employee) {
  // Parse all amounts
  const basic = parseFloat(employee.basic) || 0;
  const hra = parseFloat(employee.hra) || 0;
  const conveyance = parseFloat(employee.conveyance) || 0;
  const other = parseFloat(employee.other) || 0;
  const pf = parseFloat(employee.pf) || 0;
  const tax = parseFloat(employee.tax) || 0;
  const professionalTax = parseFloat(employee.professionalTax) || 200; // Default 200
  const otherDeductions = parseFloat(employee.otherDeductions) || 0;

  // Calculate gross salary
  const gross = basic + hra + conveyance + other;
  
  // Calculate total deductions (THIS WAS THE BUG!)
  const totalDeductions = pf + tax + professionalTax + otherDeductions;
  
  // Calculate net salary
  const net = gross - totalDeductions;

  return {
    ...employee,
    basic,
    hra,
    conveyance,
    other,
    pf,
    tax,
    professionalTax,
    otherDeductions,
    gross,
    deductions: totalDeductions, // This should be sum of ALL deductions
    net
  };
}

// Example calculation:
// Basic: 50,000
// HRA: 20,000
// Conveyance: 1,600
// Other: 0
// Gross = 50,000 + 20,000 + 1,600 + 0 = 71,600
// 
// Deductions:
// PF: 1,800
// Professional Tax: 200
// Income Tax: 12,000
// Other: 0
// Total Deductions = 1,800 + 200 + 12,000 + 0 = 14,000
// 
// Net = Gross - Total Deductions = 71,600 - 14,000 = 57,600