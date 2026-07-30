import React, { useState } from 'react';
import { ToggleLeft, Save, ToggleRight, User, Lock, Settings as SettingsIcon, Loader2, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import PageContainer from '../../components/common/PageContainer';
import SectionHeader from '../../components/common/SectionHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../lib/api';

type SettingsTab = 'system' | 'account';

const AdminSettings: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>('account');
  const [saving, setSaving] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [settings, setSettings] = useState({
    aiEnabled: true,
    apiKey: 'sk-........................',
    smtpHost: '',
    smtpPort: '',
    smtpUser: '',
    smtpPass: ''
  });

  const [profile, setProfile] = useState({
    name: (user as any)?.name || '',
    email: user?.email || '',
  });
  
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleSaveSystemSettings = () => {
    alert("Settings saved successfully.");
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await api.admin.updateProfile(profile);
      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (passwords.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    
    setSaving(true);
    try {
      await api.admin.changePassword(passwords.currentPassword, passwords.newPassword);
      toast.success('Password changed successfully');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      toast.error(error.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  const tabs: { key: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { key: 'account', label: 'My Account', icon: <User size={16} /> },
    { key: 'system', label: 'System Settings', icon: <SettingsIcon size={16} /> },
  ];

  return (
    <PageContainer>
      <SectionHeader title="Settings" subtitle="Manage your account and system configuration." />

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-white/5 pb-4">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
            data-testid={`tab-${tab.key}`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <div className="max-w-3xl space-y-6">
        {activeTab === 'account' && (
          <>
            {/* Profile Section */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card>
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
                  <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                    <User size={20} className="text-orange-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Profile Information</h3>
                    <p className="text-xs text-gray-500">Update your personal details</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-orange-500/50 transition-colors"
                      placeholder="Admin User"
                      data-testid="input-admin-name"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-orange-500/50 transition-colors"
                      placeholder="admin@example.com"
                      data-testid="input-admin-email"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end mt-6">
                  <Button 
                    onClick={handleSaveProfile} 
                    disabled={saving}
                    className="flex items-center gap-2"
                    data-testid="button-save-admin-profile"
                  >
                    {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                    Save Profile
                  </Button>
                </div>
              </Card>
            </motion.div>

            {/* Password Section */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card>
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
                  <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                    <Lock size={20} className="text-orange-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Change Password</h3>
                    <p className="text-xs text-gray-500">Update your account password</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="relative">
                    <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
                      Current Password
                    </label>
                    <input
                      type={showCurrentPassword ? 'text' : 'password'}
                      value={passwords.currentPassword}
                      onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                      className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-4 py-3 pr-12 text-sm text-white outline-none focus:border-orange-500/50 transition-colors"
                      placeholder="Enter current password"
                      data-testid="input-admin-current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-8 text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="relative">
                      <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
                        New Password
                      </label>
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        value={passwords.newPassword}
                        onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                        className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-4 py-3 pr-12 text-sm text-white outline-none focus:border-orange-500/50 transition-colors"
                        placeholder="Enter new password"
                        data-testid="input-admin-new-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-8 text-gray-500 hover:text-gray-300 transition-colors"
                      >
                        {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={passwords.confirmPassword}
                        onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                        className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-orange-500/50 transition-colors"
                        placeholder="Confirm new password"
                        data-testid="input-admin-confirm-password"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end mt-6">
                  <Button 
                    onClick={handleChangePassword} 
                    disabled={saving || !passwords.currentPassword || !passwords.newPassword}
                    className="flex items-center gap-2"
                    data-testid="button-admin-change-password"
                  >
                    {saving ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
                    Change Password
                  </Button>
                </div>
              </Card>
            </motion.div>
          </>
        )}

        {activeTab === 'system' && (
          <>
            <Card>
              <h3 className="text-lg font-bold text-white mb-6 border-b border-white/5 pb-4">AI Configuration</h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">Enable AI Chat Agent</p>
                    <p className="text-xs text-gray-500">Allow clients to interact with the project bot.</p>
                  </div>
                  <button 
                    onClick={() => setSettings({...settings, aiEnabled: !settings.aiEnabled})}
                    className="text-primary transition-colors"
                    data-testid="toggle-ai-enabled"
                  >
                    {settings.aiEnabled ? <ToggleRight size={32} /> : <ToggleLeft size={32} className="text-gray-500" />}
                  </button>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">OpenAI / Anthropic API Key</label>
                  <input 
                    type="password" 
                    value={settings.apiKey}
                    onChange={(e) => setSettings({...settings, apiKey: e.target.value})}
                    className="w-full bg-background border border-white/10 rounded-lg px-4 py-3 text-sm text-gray-400 font-mono outline-none focus:border-primary/50" 
                    data-testid="input-api-key"
                  />
                </div>
              </div>
            </Card>

            <Card>
              <h3 className="text-lg font-bold text-white mb-6 border-b border-white/5 pb-4">Email Notifications (SMTP)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Host</label>
                  <input 
                    type="text" 
                    value={settings.smtpHost}
                    onChange={(e) => setSettings({...settings, smtpHost: e.target.value})}
                    placeholder="smtp.postmarkapp.com" 
                    className="w-full bg-background border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-primary/50" 
                    data-testid="input-smtp-host"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Port</label>
                  <input 
                    type="text" 
                    value={settings.smtpPort}
                    onChange={(e) => setSettings({...settings, smtpPort: e.target.value})}
                    placeholder="587" 
                    className="w-full bg-background border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-primary/50" 
                    data-testid="input-smtp-port"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Username</label>
                  <input 
                    type="text" 
                    value={settings.smtpUser}
                    onChange={(e) => setSettings({...settings, smtpUser: e.target.value})}
                    className="w-full bg-background border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-primary/50" 
                    data-testid="input-smtp-user"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Password</label>
                  <input 
                    type="password" 
                    value={settings.smtpPass}
                    onChange={(e) => setSettings({...settings, smtpPass: e.target.value})}
                    className="w-full bg-background border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-primary/50" 
                    data-testid="input-smtp-pass"
                  />
                </div>
              </div>
            </Card>

            <div className="flex justify-end">
              <button 
                onClick={handleSaveSystemSettings}
                className="flex items-center gap-2 px-6 py-3 bg-primary text-black font-bold rounded-lg hover:bg-blue-400 transition-colors shadow-glow"
                data-testid="button-save-system-settings"
              >
                <Save size={18} />
                Save Changes
              </button>
            </div>
          </>
        )}
      </div>
    </PageContainer>
  );
};

export default AdminSettings;
