import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import Employees from "./components/Employees";
import AddEmployee from "./components/AddEmployee";
import PayslipGenerator from "./components/PayslipGenerator";
import CSVUpload from "./components/CSVUpload";
import Settings from "./components/Settings";
import "./App.css";

const initialSettings = {
  companyName: "Your Company Name",
  address: "123 Business Street, City, State - PIN",
  logoDataUrl: null,
  panNumber: "ABCDE1234F",
  tanNumber: "BLRA12345F"
};

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [employees, setEmployees] = useState([]);
  const [settings, setSettings] = useState(initialSettings);
  const [darkMode, setDarkMode] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const savedData = localStorage.getItem("payrollData");
    if (savedData) {
      const data = JSON.parse(savedData);
      setEmployees(data.employees || []);
      setSettings(data.settings || initialSettings);
      setDarkMode(data.darkMode || false);
    }
  }, []);

  // Handle hash-based routing
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.substring(1) || "dashboard";
      setPage(hash);
    };

    window.addEventListener("hashchange", handleHashChange);
    handleHashChange(); // Set initial page from hash if present

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // Save to localStorage
  useEffect(() => {
    const data = { employees, settings, darkMode };
    localStorage.setItem("payrollData", JSON.stringify(data));
  }, [employees, settings, darkMode]);

  return (
    <div className={`app-container ${darkMode ? "dark" : ""}`}>
      <Sidebar 
        setPage={setPage} 
        page={page} 
        darkMode={darkMode} 
        setDarkMode={setDarkMode} 
      />
      
      <div className="main-content">
        {page === "dashboard" && (
          <Dashboard employees={employees} settings={settings} />
        )}
        {page === "employees" && (
          <Employees employees={employees} setEmployees={setEmployees} />
        )}
        {page === "addEmployee" && (
          <AddEmployee employees={employees} setEmployees={setEmployees} />
        )}
        {page === "payslips" && (
          <PayslipGenerator employees={employees} settings={settings} />
        )}
        {page === "upload" && (
          <CSVUpload employees={employees} setEmployees={setEmployees} />
        )}
        {page === "settings" && (
          <Settings settings={settings} setSettings={setSettings} />
        )}
      </div>
    </div>
  );
}