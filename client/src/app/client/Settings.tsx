import React, { useState, useEffect } from 'react';
import { User, Lock, Bell, Save, Loader2, Check, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import PageContainer from '../../components/common/PageContainer';
import SectionHeader from '../../components/common/SectionHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../lib/api';

const Settings: React.FC = () => {
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
  });
  
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  
  const [notifications, setNotifications] = useState({
    emailUpdates: true,
    chatNotifications: true,
    paymentReminders: true,
    milestoneAlerts: true,
  });
  
  useEffect(() => {
    if (user) {
      setProfile({
        name: (user as any)?.name || '',
        email: user.email || '',
        company: (user as any)?.company || '',
        phone: (user as any)?.phone || '',
      });
      const prefs = (user as any)?.notificationPreferences || {};
      setNotifications({
        emailUpdates: prefs.emailUpdates !== undefined ? prefs.emailUpdates : true,
        chatNotifications: prefs.chatNotifications !== undefined ? prefs.chatNotifications : true,
        paymentReminders: prefs.paymentReminders !== undefined ? prefs.paymentReminders : true,
        milestoneAlerts: prefs.milestoneAlerts !== undefined ? prefs.milestoneAlerts : true,
      });
    }
  }, [user]);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await api.client.updateProfile(profile);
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
      await api.client.changePassword(passwords.currentPassword, passwords.newPassword);
      toast.success('Password changed successfully');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      toast.error(error.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotifications = async () => {
    setSaving(true);
    try {
      const response = await api.client.updateNotifications(notifications);
      if (response.preferences) {
        setNotifications(response.preferences);
      }
      toast.success('Notification preferences saved');
    } catch (error: any) {
      toast.error(error.message || 'Failed to save preferences');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageContainer>
      <SectionHeader 
        title="Account Settings" 
        subtitle="Manage your profile, security, and notification preferences." 
      />

      <div className="max-w-3xl space-y-6">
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
                  placeholder="John Doe"
                  data-testid="input-name"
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
                  placeholder="john@example.com"
                  data-testid="input-email"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
                  Company
                </label>
                <input
                  type="text"
                  value={profile.company}
                  onChange={(e) => setProfile({ ...profile, company: e.target.value })}
                  className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-orange-500/50 transition-colors"
                  placeholder="Acme Inc."
                  data-testid="input-company"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-orange-500/50 transition-colors"
                  placeholder="+1 (555) 123-4567"
                  data-testid="input-phone"
                />
              </div>
            </div>
            
            <div className="flex justify-end mt-6">
              <Button 
                onClick={handleSaveProfile} 
                disabled={saving}
                className="flex items-center gap-2"
                data-testid="button-save-profile"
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
                  data-testid="input-current-password"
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
                    data-testid="input-new-password"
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
                    data-testid="input-confirm-password"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex justify-end mt-6">
              <Button 
                onClick={handleChangePassword} 
                disabled={saving || !passwords.currentPassword || !passwords.newPassword}
                className="flex items-center gap-2"
                data-testid="button-change-password"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
                Change Password
              </Button>
            </div>
          </Card>
        </motion.div>

        {/* Notifications Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
              <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                <Bell size={20} className="text-orange-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Notification Preferences</h3>
                <p className="text-xs text-gray-500">Choose what updates you receive</p>
              </div>
            </div>
            
            <div className="space-y-4">
              {[
                { key: 'emailUpdates', label: 'Email Updates', desc: 'Receive project updates via email' },
                { key: 'chatNotifications', label: 'Chat Notifications', desc: 'Get notified when you have new messages' },
                { key: 'paymentReminders', label: 'Payment Reminders', desc: 'Receive reminders for upcoming payments' },
                { key: 'milestoneAlerts', label: 'Milestone Alerts', desc: 'Get notified when milestones are completed' },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] border border-white/5">
                  <div>
                    <p className="text-sm font-medium text-white">{item.label}</p>
                    <p className="text-xs text-gray-500">{item.desc}</p>
                  </div>
                  <button
                    onClick={() => setNotifications({ ...notifications, [item.key]: !notifications[item.key as keyof typeof notifications] })}
                    className={`w-12 h-7 rounded-full transition-colors relative ${
                      notifications[item.key as keyof typeof notifications] ? 'bg-orange-500' : 'bg-gray-700'
                    }`}
                    data-testid={`toggle-${item.key}`}
                  >
                    <motion.div
                      animate={{ x: notifications[item.key as keyof typeof notifications] ? 22 : 2 }}
                      className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md flex items-center justify-center"
                    >
                      {notifications[item.key as keyof typeof notifications] && (
                        <Check size={12} className="text-orange-500" />
                      )}
                    </motion.div>
                  </button>
                </div>
              ))}
            </div>
            
            <div className="flex justify-end mt-6">
              <Button 
                onClick={handleSaveNotifications} 
                disabled={saving}
                className="flex items-center gap-2"
                data-testid="button-save-notifications"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Save Preferences
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    </PageContainer>
  );
};

export default Settings;
