import React, { useState } from "react";
import { Save, Upload, Building, MapPin, Mail, Phone, User, PenTool } from "lucide-react";

export default function Settings({ settings = {}, setSettings }) {
  const [local, setLocal] = useState({
    ...settings,
    // Add signature fields
    authorizedSignatory: settings.authorizedSignatory || "Director",
    signatureTitle: settings.signatureTitle || "Authorized Signatory",
    signatureImage: settings.signatureImage || null
  });

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.size > 2 * 1024 * 1024) {
      alert("Image size should be less than 2MB");
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        if (img.width > 800 || img.height > 800) {
          alert("Image dimensions should be less than 800x800 pixels");
          return;
        }
        setLocal({...local, logoDataUrl: event.target.result});
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSignatureUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.size > 1 * 1024 * 1024) {
      alert("Signature image should be less than 1MB");
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        if (img.width > 400 || img.height > 200) {
          alert("Signature dimensions should be less than 400x200 pixels");
          return;
        }
        setLocal({...local, signatureImage: event.target.result});
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    setSettings(local);
    localStorage.setItem("payrollData", JSON.stringify({
      ...JSON.parse(localStorage.getItem("payrollData") || "{}"),
      settings: local
    }));
    alert("Settings saved successfully!");
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <div>
          <h1>Company Settings</h1>
          <p>Configure company details for payslips</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={handleSave}>
            <Save size={16} />
            Save Settings
          </button>
        </div>
      </div>

      <div className="settings-container">
        {/* Company Information */}
        <div className="settings-section">
          <h3>Company Information</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Company Name *</label>
              <input
                type="text"
                value={local.companyName || ""}
                onChange={(e) => setLocal({...local, companyName: e.target.value})}
                placeholder="Your Company Pvt Ltd"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Company Address *</label>
              <textarea
                value={local.address || ""}
                onChange={(e) => setLocal({...local, address: e.target.value})}
                placeholder="123 Business Street, City, State - PIN Code"
                rows="3"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={local.email || ""}
                onChange={(e) => setLocal({...local, email: e.target.value})}
                placeholder="hr@company.com"
              />
            </div>
            
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                value={local.phone || ""}
                onChange={(e) => setLocal({...local, phone: e.target.value})}
                placeholder="+91 1234567890"
              />
            </div>
          </div>
        </div>

        {/* Legal Information */}
        <div className="settings-section">
          <h3>Legal Information</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>PAN Number</label>
              <input
                type="text"
                value={local.panNumber || ""}
                onChange={(e) => setLocal({...local, panNumber: e.target.value})}
                placeholder="ABCDE1234F"
                style={{ textTransform: 'uppercase' }}
              />
            </div>
            
            <div className="form-group">
              <label>TAN Number</label>
              <input
                type="text"
                value={local.tanNumber || ""}
                onChange={(e) => setLocal({...local, tanNumber: e.target.value})}
                placeholder="BLRA12345F"
                style={{ textTransform: 'uppercase' }}
              />
            </div>
          </div>
        </div>

        {/* Company Logo */}
        <div className="settings-section">
          <h3>Company Logo</h3>
          <div className="logo-upload-section">
            <div className="current-logo">
              {local.logoDataUrl ? (
                <div className="logo-preview">
                  <img 
                    src={local.logoDataUrl} 
                    alt="Company Logo" 
                    style={{ 
                      maxWidth: '200px', 
                      maxHeight: '100px',
                      objectFit: 'contain'
                    }}
                  />
                  <p className="logo-info">Logo will appear on payslips</p>
                </div>
              ) : (
                <div className="logo-placeholder">
                  <Building size={48} />
                  <p>No logo uploaded</p>
                </div>
              )}
            </div>
            
            <div className="upload-controls">
              <label className="btn btn-secondary">
                <Upload size={16} />
                Upload Logo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  style={{ display: 'none' }}
                />
              </label>
              <p className="upload-hint">
                Recommended: PNG with transparent background, max 800x800px
              </p>
              
              {local.logoDataUrl && (
                <button
                  className="btn btn-danger"
                  onClick={() => setLocal({...local, logoDataUrl: null})}
                  style={{ marginTop: '10px' }}
                >
                  Remove Logo
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Signature Section */}
        <div className="settings-section">
          <h3><PenTool size={18} /> Signature Details</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Authorized Signatory Name *</label>
              <input
                type="text"
                value={local.authorizedSignatory || ""}
                onChange={(e) => setLocal({...local, authorizedSignatory: e.target.value})}
                placeholder="e.g., Rajesh Kumar, Director"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Signature Title</label>
              <input
                type="text"
                value={local.signatureTitle || ""}
                onChange={(e) => setLocal({...local, signatureTitle: e.target.value})}
                placeholder="e.g., Director, HR Manager, CEO"
              />
            </div>
          </div>

          {/* Signature Image Upload */}
          <div className="signature-upload-section">
            <h4>Signature Image (Optional)</h4>
            <div className="signature-preview-area">
              {local.signatureImage ? (
                <div className="signature-preview">
                  <img 
                    src={local.signatureImage} 
                    alt="Signature" 
                    className="signature-image"
                  />
                  <p className="signature-info">Digital signature will appear on payslips</p>
                </div>
              ) : (
                <div className="signature-placeholder">
                  <PenTool size={32} />
                  <p>No signature image uploaded</p>
                  <small>Signature will be printed as text if no image</small>
                </div>
              )}
            </div>
            
            <div className="signature-controls">
              <label className="btn btn-secondary">
                <Upload size={16} />
                Upload Signature Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleSignatureUpload}
                  style={{ display: 'none' }}
                />
              </label>
              <p className="upload-hint">
                Upload a scanned signature (PNG with transparent background)
              </p>
              
              {local.signatureImage && (
                <button
                  className="btn btn-danger"
                  onClick={() => setLocal({...local, signatureImage: null})}
                  style={{ marginTop: '10px' }}
                >
                  Remove Signature
                </button>
              )}
            </div>

            <div className="signature-preview-box">
              <h5>Preview:</h5>
              <div className="preview-signature">
                {local.signatureImage ? (
                  <div className="signature-with-image">
                    <img 
                      src={local.signatureImage} 
                      alt="Signature" 
                      className="preview-signature-img"
                    />
                    <div className="signature-text">
                      <p><strong>{local.authorizedSignatory}</strong></p>
                      <p>{local.signatureTitle}</p>
                      <p>{local.companyName}</p>
                    </div>
                  </div>
                ) : (
                  <div className="signature-text-only">
                    <div className="signature-line"></div>
                    <div className="signature-text">
                      <p><strong>{local.authorizedSignatory}</strong></p>
                      <p>{local.signatureTitle}</p>
                      <p>{local.companyName}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="preview-note">
          <h4>Note:</h4>
          <p>All settings will be applied to newly generated payslips. Signature and logo will appear on every payslip.</p>
        </div>
      </div>
    </div>
  );
}