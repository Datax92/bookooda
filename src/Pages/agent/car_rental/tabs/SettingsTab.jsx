import React, { useState } from 'react';
import {
  Settings, CreditCard, Bell, Shield, Palette, Key, Moon, Sun,
  Save, Eye, EyeOff, Check
} from 'lucide-react';

const SettingsTab = ({ userEmail, onToast }) => {
  const [activeSection, setActiveSection] = useState('banking');
  const [showPassword, setShowPassword] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Banking Settings
  const [bankingData, setBankingData] = useState({
    bankName: 'Habib Bank Limited',
    accountTitle: 'FastWheels Car Rental PVT',
    iban: 'PK89 HABB 0012 3456 7890 12',
    branchCode: '0912',
    payoutFrequency: 'Weekly',
  });

  // Notification Settings
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: true,
    whatsappNotifications: true,
    pushNotifications: true,
    bookingAlerts: true,
    paymentAlerts: true,
    reviewAlerts: true,
    maintenanceAlerts: true,
  });

  // Security Settings
  const [securityData, setSecurityData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactorEnabled: false,
  });

  // Branding Settings
  const [brandingData, setBrandingData] = useState({
    companyLogo: null,
    primaryColor: '#3b82f6',
    businessHoursStart: '09:00',
    businessHoursEnd: '18:00',
  });

  const handleSaveBanking = () => {
    // Save banking settings
    const key = userEmail ? `bookooda_banking_${userEmail}` : 'bookooda_banking_guest';
    localStorage.setItem(key, JSON.stringify(bankingData));
    onToast?.('Banking settings saved successfully', 'success');
  };

  const handleSaveNotifications = () => {
    // Save notification settings
    const key = userEmail ? `bookooda_notif_settings_${userEmail}` : 'bookooda_notif_settings_guest';
    localStorage.setItem(key, JSON.stringify(notificationSettings));
    onToast?.('Notification preferences saved', 'success');
  };

  const handleChangePassword = () => {
    if (!securityData.currentPassword || !securityData.newPassword || !securityData.confirmPassword) {
      onToast?.('Please fill all password fields', 'error');
      return;
    }
    if (securityData.newPassword !== securityData.confirmPassword) {
      onToast?.('New passwords do not match', 'error');
      return;
    }
    if (securityData.newPassword.length < 8) {
      onToast?.('Password must be at least 8 characters', 'error');
      return;
    }
    // Save password (in real app, this would be an API call)
    onToast?.('Password changed successfully', 'success');
    setSecurityData({ currentPassword: '', newPassword: '', confirmPassword: '', twoFactorEnabled: securityData.twoFactorEnabled });
  };

  const handleToggle2FA = () => {
    setSecurityData(prev => ({ ...prev, twoFactorEnabled: !prev.twoFactorEnabled }));
    onToast?.(`Two-factor authentication ${!securityData.twoFactorEnabled ? 'enabled' : 'disabled'}`, 'success');
  };

  const handleSaveBranding = () => {
    const key = userEmail ? `bookooda_branding_${userEmail}` : 'bookooda_branding_guest';
    localStorage.setItem(key, JSON.stringify(brandingData));
    onToast?.('Branding settings saved', 'success');
  };

  const handleToggleDarkMode = () => {
    setDarkMode(!darkMode);
    // In real implementation, this would apply dark mode classes to the entire app
    onToast?.(`Dark mode ${!darkMode ? 'enabled' : 'disabled'}`, 'info');
  };

  const sections = [
    { id: 'banking', label: 'Banking & Payouts', icon: CreditCard },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'branding', label: 'Branding', icon: Palette },
    { id: 'appearance', label: 'Appearance', icon: darkMode ? Moon : Sun },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Settings</h2>
        <p className="text-sm text-slate-600 mt-1">Manage your account preferences and configurations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-slate-200 p-2 space-y-1">
            {sections.map(section => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all
                    ${activeSection === section.id
                      ? 'bg-blue-50 text-blue-600 shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  <span>{section.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            {/* Banking & Payouts */}
            {activeSection === 'banking' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">Banking & Payout Settings</h3>
                  <p className="text-sm text-slate-600">Configure your bank account for receiving payouts</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Bank Name</label>
                    <input
                      type="text"
                      value={bankingData.bankName}
                      onChange={(e) => setBankingData({ ...bankingData, bankName: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Account Title</label>
                    <input
                      type="text"
                      value={bankingData.accountTitle}
                      onChange={(e) => setBankingData({ ...bankingData, accountTitle: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">IBAN</label>
                    <input
                      type="text"
                      value={bankingData.iban}
                      onChange={(e) => setBankingData({ ...bankingData, iban: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Branch Code</label>
                    <input
                      type="text"
                      value={bankingData.branchCode}
                      onChange={(e) => setBankingData({ ...bankingData, branchCode: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Payout Frequency</label>
                    <select
                      value={bankingData.payoutFrequency}
                      onChange={(e) => setBankingData({ ...bankingData, payoutFrequency: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="Daily">Daily</option>
                      <option value="Weekly">Weekly</option>
                      <option value="Bi-weekly">Bi-weekly</option>
                      <option value="Monthly">Monthly</option>
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleSaveBanking}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                >
                  <Save className="w-4 h-4" />
                  Save Banking Settings
                </button>
              </div>
            )}

            {/* Notifications */}
            {activeSection === 'notifications' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">Notification Preferences</h3>
                  <p className="text-sm text-slate-600">Choose how you want to receive notifications</p>
                </div>

                <div className="space-y-6">
                  {/* Notification Channels */}
                  <div>
                    <h4 className="text-sm font-semibold text-slate-700 mb-3">Notification Channels</h4>
                    <div className="space-y-3">
                      {[
                        { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive notifications via email' },
                        { key: 'smsNotifications', label: 'SMS Notifications', desc: 'Receive notifications via SMS' },
                        { key: 'whatsappNotifications', label: 'WhatsApp Notifications', desc: 'Receive notifications on WhatsApp' },
                        { key: 'pushNotifications', label: 'Push Notifications', desc: 'Receive browser push notifications' },
                      ].map(item => (
                        <div key={item.key} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                          <div>
                            <p className="font-medium text-slate-900">{item.label}</p>
                            <p className="text-sm text-slate-600">{item.desc}</p>
                          </div>
                          <button
                            onClick={() => setNotificationSettings({ ...notificationSettings, [item.key]: !notificationSettings[item.key] })}
                            className={`
                              relative w-12 h-6 rounded-full transition-colors
                              ${notificationSettings[item.key] ? 'bg-blue-600' : 'bg-slate-300'}
                            `}
                          >
                            <span className={`
                              absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform
                              ${notificationSettings[item.key] ? 'translate-x-6' : 'translate-x-0'}
                            `} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Alert Types */}
                  <div>
                    <h4 className="text-sm font-semibold text-slate-700 mb-3">Alert Types</h4>
                    <div className="space-y-3">
                      {[
                        { key: 'bookingAlerts', label: 'Booking Alerts', desc: 'New bookings and status changes' },
                        { key: 'paymentAlerts', label: 'Payment Alerts', desc: 'Payment received and payout notifications' },
                        { key: 'reviewAlerts', label: 'Review Alerts', desc: 'New customer reviews' },
                        { key: 'maintenanceAlerts', label: 'Maintenance Alerts', desc: 'Vehicle maintenance reminders' },
                      ].map(item => (
                        <div key={item.key} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                          <div>
                            <p className="font-medium text-slate-900">{item.label}</p>
                            <p className="text-sm text-slate-600">{item.desc}</p>
                          </div>
                          <button
                            onClick={() => setNotificationSettings({ ...notificationSettings, [item.key]: !notificationSettings[item.key] })}
                            className={`
                              relative w-12 h-6 rounded-full transition-colors
                              ${notificationSettings[item.key] ? 'bg-blue-600' : 'bg-slate-300'}
                            `}
                          >
                            <span className={`
                              absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform
                              ${notificationSettings[item.key] ? 'translate-x-6' : 'translate-x-0'}
                            `} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleSaveNotifications}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                >
                  <Save className="w-4 h-4" />
                  Save Notification Preferences
                </button>
              </div>
            )}

            {/* Security */}
            {activeSection === 'security' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">Security Settings</h3>
                  <p className="text-sm text-slate-600">Manage your password and security preferences</p>
                </div>

                {/* Change Password */}
                <div>
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">Change Password</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Current Password</label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={securityData.currentPassword}
                          onChange={(e) => setSecurityData({ ...securityData, currentPassword: e.target.value })}
                          className="w-full px-4 py-2 pr-10 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <button
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">New Password</label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={securityData.newPassword}
                        onChange={(e) => setSecurityData({ ...securityData, newPassword: e.target.value })}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <p className="text-xs text-slate-500 mt-1">Must be at least 8 characters</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Confirm New Password</label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={securityData.confirmPassword}
                        onChange={(e) => setSecurityData({ ...securityData, confirmPassword: e.target.value })}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <button
                      onClick={handleChangePassword}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                    >
                      Change Password
                    </button>
                  </div>
                </div>

                {/* Two-Factor Authentication */}
                <div className="border-t border-slate-200 pt-6">
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">Two-Factor Authentication</h4>
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div>
                      <p className="font-medium text-slate-900">Enable 2FA</p>
                      <p className="text-sm text-slate-600">Add an extra layer of security to your account</p>
                    </div>
                    <button
                      onClick={handleToggle2FA}
                      className={`
                        relative w-12 h-6 rounded-full transition-colors
                        ${securityData.twoFactorEnabled ? 'bg-blue-600' : 'bg-slate-300'}
                      `}
                    >
                      <span className={`
                        absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform
                        ${securityData.twoFactorEnabled ? 'translate-x-6' : 'translate-x-0'}
                      `} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Branding */}
            {activeSection === 'branding' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">Branding Settings</h3>
                  <p className="text-sm text-slate-600">Customize your company branding</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Company Logo</label>
                    <div className="flex items-center gap-4">
                      <div className="w-24 h-24 bg-slate-100 rounded-lg flex items-center justify-center border-2 border-dashed border-slate-300">
                        {brandingData.companyLogo ? (
                          <img src={brandingData.companyLogo} alt="Logo" className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <Palette className="w-8 h-8 text-slate-400" />
                        )}
                      </div>
                      <button className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors font-medium">
                        Upload Logo
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Primary Color</label>
                    <div className="flex items-center gap-4">
                      <input
                        type="color"
                        value={brandingData.primaryColor}
                        onChange={(e) => setBrandingData({ ...brandingData, primaryColor: e.target.value })}
                        className="w-16 h-10 rounded-lg border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={brandingData.primaryColor}
                        onChange={(e) => setBrandingData({ ...brandingData, primaryColor: e.target.value })}
                        className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Business Hours Start</label>
                      <input
                        type="time"
                        value={brandingData.businessHoursStart}
                        onChange={(e) => setBrandingData({ ...brandingData, businessHoursStart: e.target.value })}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Business Hours End</label>
                      <input
                        type="time"
                        value={brandingData.businessHoursEnd}
                        onChange={(e) => setBrandingData({ ...brandingData, businessHoursEnd: e.target.value })}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleSaveBranding}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                >
                  <Save className="w-4 h-4" />
                  Save Branding Settings
                </button>
              </div>
            )}

            {/* Appearance */}
            {activeSection === 'appearance' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">Appearance Settings</h3>
                  <p className="text-sm text-slate-600">Customize how the dashboard looks</p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div>
                      <p className="font-medium text-slate-900 flex items-center gap-2">
                        {darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                        Dark Mode
                      </p>
                      <p className="text-sm text-slate-600">Switch between light and dark theme</p>
                    </div>
                    <button
                      onClick={handleToggleDarkMode}
                      className={`
                        relative w-12 h-6 rounded-full transition-colors
                        ${darkMode ? 'bg-blue-600' : 'bg-slate-300'}
                      `}
                    >
                      <span className={`
                        absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform
                        ${darkMode ? 'translate-x-6' : 'translate-x-0'}
                      `} />
                    </button>
                  </div>

                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-900">
                      <strong>Note:</strong> Dark mode is currently in development. Your preference will be saved and applied once the feature is fully implemented.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsTab;
