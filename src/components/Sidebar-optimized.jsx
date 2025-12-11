import React, { useMemo } from "react";
import { 
  Home, Users, UserPlus, FileText, 
  Upload, Settings as SettingsIcon,
  Sun, Moon
} from "lucide-react";

const Sidebar = React.memo(({ page, darkMode, setDarkMode }) => {
  const menuItems = useMemo(() => [
    { id: "dashboard", icon: Home, label: "Dashboard" },
    { id: "employees", icon: Users, label: "Employees" },
    { id: "addEmployee", icon: UserPlus, label: "Add Employee" },
    { id: "payslips", icon: FileText, label: "Generate Payslips" },
    { id: "upload", icon: Upload, label: "Upload CSV" },
    { id: "settings", icon: SettingsIcon, label: "Settings" }
  ], []);

  const handleNavClick = (id) => {
    window.location.hash = id;
  };

  return (
    <aside className="sidebar">
      <div className="logo-section">
        <div className="logo">
          <div className="logo-icon">₹</div>
          <div>
            <h2>Payroll Pro</h2>
            <p className="logo-subtitle">Simple Payroll System</p>
          </div>
        </div>
      </div>

      <nav className="nav-menu">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`nav-btn ${page === item.id ? "active" : ""}`}
            onClick={() => handleNavClick(item.id)}
            title={item.label}
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="theme-toggle">
          <button 
            className="theme-btn"
            onClick={() => setDarkMode(!darkMode)}
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            <span>{darkMode ? "Light Mode" : "Dark Mode"}</span>
          </button>
        </div>
        
        <div className="version-info">
          <small>Version 1.0.0</small>
        </div>
      </div>
    </aside>
  );
});

Sidebar.displayName = "Sidebar";

export default Sidebar;
