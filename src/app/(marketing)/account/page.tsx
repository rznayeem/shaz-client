'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Lock,
  Package,
  ChevronRight,
  LogOut,
  Loader2,
  Camera,
  Check,
  Shield,
  Eye,
  EyeOff,
  Bell,
  Settings,
  Edit3,
  ShoppingBag,
  Truck,
  CreditCard,
  X,
  Star,
  Plus,
  Trash2,
  Home,
  Building2,
  ChevronsUpDown,
} from 'lucide-react';
import { useSession, signOut, authClient } from '@/lib/auth-client';
import {
  getMyAddressesAction,
  createAddressAction,
  updateAddressAction,
  deleteAddressAction,
  setDefaultAddressAction,
  type SavedAddress,
  type AddressFormData,
} from '@/actions/addressActions';
import { cn } from '@/lib/utils';
import {
  BANGLADESH_DISTRICTS,
  getDistrictByNameOrId,
  getThanasForDistrict,
} from '@/data/bangladesh-geo';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '@/components/ui/command';

type Tab = 'profile' | 'security' | 'addresses';

function AccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const tabParam = searchParams.get('tab') as Tab | null;
  const [activeTab, setActiveTab] = useState<Tab>(
    tabParam === 'addresses' || tabParam === 'security' ? tabParam : 'profile',
  );

  useEffect(() => {
    if (tabParam && ['profile', 'security', 'addresses'].includes(tabParam)) {
      setActiveTab(tabParam as Tab);
    }
  }, [tabParam]);

  // Redirect if not logged in
  useEffect(() => {
    if (!isPending && !user) {
      router.push('/login');
    }
  }, [isPending, user, router]);

  if (isPending) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 size={28} className="animate-spin text-neutral-400" />
      </div>
    );
  }

  if (!user) return null;

  const initials = (user.name || 'U')
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch {}
    window.location.href = '/';
  };

  const sidebarItems = [
    {
      id: 'profile' as Tab,
      label: 'Personal Info',
      icon: User,
      desc: 'Name, email, phone',
    },
    {
      id: 'security' as Tab,
      label: 'Password & Security',
      icon: Shield,
      desc: 'Change password',
    },
    {
      id: 'addresses' as Tab,
      label: 'Addresses',
      icon: MapPin,
      desc: 'Delivery addresses',
    },
  ];

  const quickLinks = [
    {
      href: '/orders',
      icon: Package,
      label: 'My Orders',
      desc: 'Track & manage orders',
      color: 'bg-blue-50 text-blue-600',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
          My Account
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Manage your profile, security, and preferences
        </p>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-8">
        {quickLinks.map(link => (
          <Link
            key={link.href}
            href={link.href}
            className="group flex items-center gap-3 sm:gap-4 p-4 sm:p-5 bg-white border border-neutral-100 rounded-2xl hover:border-neutral-200 hover:shadow-sm transition-all"
          >
            <div
              className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center ${link.color} transition-transform group-hover:scale-105`}
            >
              <link.icon size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-neutral-900">
                {link.label}
              </p>
              <p className="text-xs text-neutral-500 hidden sm:block">
                {link.desc}
              </p>
            </div>
            <ChevronRight
              size={16}
              className="text-neutral-300 group-hover:text-neutral-500 transition-colors"
            />
          </Link>
        ))}
      </div>

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <div className="lg:w-72 shrink-0">
          {/* User Card */}
          <div className="bg-white border border-neutral-100 rounded-2xl p-5 mb-4">
            <div className="flex items-center gap-3">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name || ''}
                  className="w-14 h-14 rounded-full object-cover ring-2 ring-neutral-100"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-neutral-900 text-white flex items-center justify-center text-lg font-bold ring-2 ring-neutral-100">
                  {initials}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-neutral-900 truncate">
                  {user.name}
                </p>
                <p className="text-xs text-neutral-500 truncate">
                  {user.email}
                </p>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="bg-white border border-neutral-100 rounded-2xl overflow-hidden">
            {sidebarItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-all border-l-2 ${
                  activeTab === item.id
                    ? 'bg-neutral-50 border-l-neutral-900 text-neutral-900'
                    : 'border-l-transparent text-neutral-600 hover:bg-neutral-50/50'
                }`}
              >
                <item.icon
                  size={18}
                  className={
                    activeTab === item.id
                      ? 'text-neutral-900'
                      : 'text-neutral-400'
                  }
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-neutral-400 hidden sm:block">
                    {item.desc}
                  </p>
                </div>
              </button>
            ))}

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3.5 text-left border-l-2 border-l-transparent text-red-600 hover:bg-red-50/50 transition-all border-t border-neutral-100"
            >
              <LogOut size={18} />
              <span className="text-sm font-medium">Sign Out</span>
            </button>
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            {activeTab === 'profile' && (
              <ProfileTab key="profile" user={user} />
            )}
            {activeTab === 'security' && <SecurityTab key="security" />}
            {activeTab === 'addresses' && <AddressesTab key="addresses" />}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// ─── Profile Tab ────────────────────────────────────────────
function ProfileTab({ user }: { user: any }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [name, setName] = useState(user.name || '');

  const handleSave = async () => {
    setIsLoading(true);
    setError('');

    try {
      await authClient.updateUser({ name });
      setSuccess('Profile updated successfully');
      setIsEditing(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err?.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const infoItems = [
    { label: 'Full Name', value: user.name, icon: User },
    {
      label: 'Email Address',
      value: user.email,
      icon: Mail,
      verified: user.emailVerified,
    },
    {
      label: 'Phone Number',
      value: user.phoneNumber || 'Not added',
      icon: Phone,
      verified: user.phoneNumberVerified,
    },
    {
      label: 'Member Since',
      value: new Date(user.createdAt).toLocaleDateString('en-BD', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      icon: CreditCard,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
    >
      <div className="bg-white border border-neutral-100 rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-6 py-5 border-b border-neutral-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-neutral-900">
              Personal Information
            </h2>
            <p className="text-sm text-neutral-500 mt-0.5">
              Your basic account details
            </p>
          </div>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors"
            >
              <Edit3 size={14} />
              Edit
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setIsEditing(false);
                  setName(user.name || '');
                  setError('');
                }}
                className="px-3.5 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isLoading}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-neutral-900 hover:bg-neutral-800 rounded-lg transition-colors disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Check size={14} />
                )}
                Save
              </button>
            </div>
          )}
        </div>

        {/* Messages */}
        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              className="overflow-hidden"
            >
              <div className="px-5 sm:px-6 py-3 bg-emerald-50 text-emerald-700 text-sm flex items-center gap-2">
                <Check size={16} /> {success}
              </div>
            </motion.div>
          )}
          {error && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              className="overflow-hidden"
            >
              <div className="px-5 sm:px-6 py-3 bg-red-50 text-red-600 text-sm">
                {error}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Info Grid */}
        <div className="divide-y divide-neutral-100">
          {infoItems.map((item, i) => (
            <div key={i} className="px-5 sm:px-6 py-4 flex items-center gap-4">
              <div className="w-9 h-9 rounded-lg bg-neutral-100 flex items-center justify-center shrink-0">
                <item.icon size={16} className="text-neutral-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-neutral-400 mb-0.5">{item.label}</p>
                {isEditing && item.label === 'Full Name' ? (
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full text-sm font-medium text-neutral-900 border border-neutral-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
                  />
                ) : (
                  <p className="text-sm font-medium text-neutral-900 truncate">
                    {item.value}
                  </p>
                )}
              </div>
              {'verified' in item && item.value !== 'Not added' && (
                <span
                  className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                    item.verified
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {item.verified ? (
                    <>
                      <Check size={10} /> Verified
                    </>
                  ) : (
                    'Unverified'
                  )}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Security Tab ───────────────────────────────────────────
function SecurityTab() {
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setIsLoading(true);

    try {
      const { error: authError } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });

      if (authError) {
        setError(authError.message || 'Failed to change password');
        setIsLoading(false);
        return;
      }

      setSuccess(
        'Password changed successfully! Other sessions have been revoked.',
      );
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setSuccess(''), 5000);
    } catch (err: any) {
      setError(err?.message || 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
    >
      <div className="bg-white border border-neutral-100 rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-6 py-5 border-b border-neutral-100">
          <h2 className="text-lg font-semibold text-neutral-900">
            Password & Security
          </h2>
          <p className="text-sm text-neutral-500 mt-0.5">
            Manage your password and account security
          </p>
        </div>

        {/* Messages */}
        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              className="overflow-hidden"
            >
              <div className="px-5 sm:px-6 py-3 bg-emerald-50 text-emerald-700 text-sm flex items-center gap-2">
                <Check size={16} /> {success}
              </div>
            </motion.div>
          )}
          {error && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              className="overflow-hidden"
            >
              <div className="px-5 sm:px-6 py-3 bg-red-50 text-red-600 text-sm">
                {error}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <form
          onSubmit={handleChangePassword}
          className="px-5 sm:px-6 py-6 space-y-5"
        >
          {/* Current Password */}
          <div>
            <label
              htmlFor="current-password"
              className="block text-sm font-medium text-neutral-700 mb-1.5"
            >
              Current Password
            </label>
            <div className="relative">
              <Lock
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <input
                id="current-password"
                type={showPasswords ? 'text' : 'password'}
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                required
                autoComplete="current-password"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPasswords(!showPasswords)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
              >
                {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div>
            <label
              htmlFor="new-password"
              className="block text-sm font-medium text-neutral-700 mb-1.5"
            >
              New Password
            </label>
            <div className="relative">
              <Lock
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <input
                id="new-password"
                type={showPasswords ? 'text' : 'password'}
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="Min. 8 characters"
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Confirm New Password */}
          <div>
            <label
              htmlFor="confirm-new-password"
              className="block text-sm font-medium text-neutral-700 mb-1.5"
            >
              Confirm New Password
            </label>
            <div className="relative">
              <Lock
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <input
                id="confirm-new-password"
                type={showPasswords ? 'text' : 'password'}
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
              />
            </div>
            {confirmPassword && newPassword !== confirmPassword && (
              <p className="mt-1.5 text-xs text-red-500">
                Passwords do not match
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={
              isLoading || !currentPassword || !newPassword || !confirmPassword
            }
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Shield size={16} />
            )}
            Update Password
          </button>
        </form>

        {/* Security Info */}
        <div className="px-5 sm:px-6 py-4 bg-neutral-50/50 border-t border-neutral-100">
          <div className="flex items-start gap-3">
            <Shield size={16} className="text-neutral-400 mt-0.5 shrink-0" />
            <p className="text-xs text-neutral-500 leading-relaxed">
              For your security, changing your password will sign out all other
              devices. We recommend using a strong, unique password that you
              don&apos;t use elsewhere.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Addresses Tab ──────────────────────────────────────────
const ADDRESS_LABELS = [
  { value: 'Home', icon: Home, color: 'bg-blue-50 text-blue-600' },
  { value: 'Office', icon: Building2, color: 'bg-amber-50 text-amber-600' },
  { value: 'Other', icon: MapPin, color: 'bg-emerald-50 text-emerald-600' },
];

const EMPTY_FORM: AddressFormData = {
  label: 'Home',
  recipientName: '',
  phone: '',
  address: '',
  district: '',
  upazila: '',
  isDefault: false,
};

function AddressesTab() {
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<AddressFormData>({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // District / Upazila dropdown state
  const [districtOpen, setDistrictOpen] = useState(false);
  const [upazilaOpen, setUpazilaOpen] = useState(false);
  const [upazilas, setUpazilas] = useState<
    { id: string; name: string; bnName: string }[]
  >([]);

  const selectedDistrictObj = getDistrictByNameOrId(formData.district);

  // Load upazilas when district changes
  useEffect(() => {
    if (formData.district) {
      const distObj = getDistrictByNameOrId(formData.district);
      if (distObj) {
        const data = getThanasForDistrict(distObj.id);
        if (data && data.length > 0) {
          setUpazilas(data.sort((a, b) => a.name.localeCompare(b.name)));
        } else {
          setUpazilas([]);
        }
      } else {
        setUpazilas([]);
      }
    } else {
      setUpazilas([]);
    }
  }, [formData.district]);

  const loadAddresses = async () => {
    setIsLoading(true);
    const result = await getMyAddressesAction();
    if (result.success) {
      setAddresses(result.data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const showMessage = (msg: string, type: 'success' | 'error') => {
    if (type === 'success') {
      setSuccess(msg);
      setError('');
      setTimeout(() => setSuccess(''), 3000);
    } else {
      setError(msg);
      setSuccess('');
    }
  };

  const openNewForm = () => {
    setFormData({ ...EMPTY_FORM });
    setEditingId(null);
    setShowForm(true);
    setError('');
  };

  const openEditForm = (addr: SavedAddress) => {
    setFormData({
      label: addr.label,
      recipientName: addr.recipientName,
      phone: addr.phone,
      address: addr.address,
      district: addr.district,
      upazila: addr.upazila,
      isDefault: addr.isDefault,
    });
    setEditingId(addr._id);
    setShowForm(true);
    setError('');
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setError('');
  };

  const handleSave = async () => {
    // Validation
    if (!formData.recipientName.trim()) {
      setError('Recipient name is required');
      return;
    }
    const cleanPhone = formData.phone.replace(/[\s-]/g, '');
    if (!cleanPhone.match(/^(\+?880|0)?1[3-9]\d{8}$/)) {
      setError('Please enter a valid BD phone number');
      return;
    }
    if (!formData.address.trim() || formData.address.trim().length < 5) {
      setError('Please enter a complete address (at least 5 characters)');
      return;
    }
    if (!formData.district.trim()) {
      setError('District is required');
      return;
    }
    if (!formData.upazila.trim()) {
      setError('Upazila / Area is required');
      return;
    }

    setSaving(true);
    setError('');

    let result;
    if (editingId) {
      result = await updateAddressAction(editingId, formData);
    } else {
      result = await createAddressAction(formData);
    }

    if (result.success) {
      showMessage(editingId ? 'Address updated!' : 'Address saved!', 'success');
      closeForm();
      await loadAddresses();
    } else {
      setError(result.message || 'Failed to save');
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    const result = await deleteAddressAction(id);
    if (result.success) {
      showMessage('Address deleted', 'success');
      await loadAddresses();
    } else {
      showMessage(result.message || 'Failed to delete', 'error');
    }
    setDeletingId(null);
  };

  const handleSetDefault = async (id: string) => {
    const result = await setDefaultAddressAction(id);
    if (result.success) {
      showMessage('Default address updated', 'success');
      await loadAddresses();
    }
  };

  const getLabelMeta = (label: string) =>
    ADDRESS_LABELS.find(l => l.value === label) || ADDRESS_LABELS[2];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="space-y-4"
    >
      <div className="bg-white border border-neutral-100 rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-6 py-5 border-b border-neutral-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-neutral-900">
              Delivery Addresses
            </h2>
            <p className="text-sm text-neutral-500 mt-0.5">
              {addresses.length > 0
                ? `${addresses.length} saved address${addresses.length > 1 ? 'es' : ''} · Select at checkout for quick ordering`
                : 'Save addresses for faster checkout'}
            </p>
          </div>
          {!showForm && addresses.length < 10 && (
            <button
              onClick={openNewForm}
              className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-neutral-900 hover:bg-neutral-800 rounded-lg transition-colors"
            >
              <Plus size={14} /> Add New
            </button>
          )}
        </div>

        {/* Messages */}
        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              className="overflow-hidden"
            >
              <div className="px-5 sm:px-6 py-3 bg-emerald-50 text-emerald-700 text-sm flex items-center gap-2">
                <Check size={16} /> {success}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading */}
        {isLoading ? (
          <div className="px-5 sm:px-6 py-16 text-center">
            <Loader2
              size={24}
              className="animate-spin text-neutral-300 mx-auto"
            />
          </div>
        ) : (
          <>
            {/* Address Form (Add / Edit) */}
            <AnimatePresence>
              {showForm && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="px-5 sm:px-6 py-5 bg-neutral-50/80 border-b border-neutral-100">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-neutral-900">
                        {editingId ? 'Edit Address' : 'New Address'}
                      </h3>
                      <button
                        onClick={closeForm}
                        className="text-neutral-400 hover:text-neutral-600"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    {/* Label selector */}
                    <div className="flex gap-2 mb-4">
                      {ADDRESS_LABELS.map(lb => (
                        <button
                          key={lb.value}
                          type="button"
                          onClick={() =>
                            setFormData({ ...formData, label: lb.value })
                          }
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                            formData.label === lb.value
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-200 text-neutral-600 hover:border-neutral-300'
                          }`}
                        >
                          <lb.icon size={12} />
                          {lb.value}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-neutral-600 mb-1">
                          Recipient Name *
                        </label>
                        <input
                          type="text"
                          value={formData.recipientName}
                          onChange={e =>
                            setFormData({
                              ...formData,
                              recipientName: e.target.value,
                            })
                          }
                          placeholder="e.g. Tanvir Ahmed"
                          className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900/20 focus:border-neutral-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-neutral-600 mb-1">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={e =>
                            setFormData({ ...formData, phone: e.target.value })
                          }
                          placeholder="01XXXXXXXXX"
                          className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900/20 focus:border-neutral-400"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-neutral-600 mb-1">
                          Street Address *
                        </label>
                        <input
                          type="text"
                          value={formData.address}
                          onChange={e =>
                            setFormData({
                              ...formData,
                              address: e.target.value,
                            })
                          }
                          placeholder="House/Road/Area (e.g. House 12, Road 5, Uttara Sector 6)"
                          className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900/20 focus:border-neutral-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-neutral-600 mb-1">
                          District (জেলা) *
                        </label>
                        <Popover
                          open={districtOpen}
                          onOpenChange={setDistrictOpen}
                        >
                          <PopoverTrigger
                            render={
                              <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={districtOpen}
                                className={cn(
                                  'w-full h-9 text-xs justify-between font-normal rounded-lg border-neutral-200',
                                  !formData.district && 'text-neutral-400',
                                )}
                              />
                            }
                          >
                            {selectedDistrictObj ? (
                              <span className="font-semibold">
                                {selectedDistrictObj.name}{' '}
                                <span className="text-neutral-400 font-normal">
                                  ({selectedDistrictObj.bnName})
                                </span>
                              </span>
                            ) : (
                              'জেলা নির্বাচন করুন'
                            )}
                            <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-50" />
                          </PopoverTrigger>
                          <PopoverContent className="w-72 p-0 rounded-xl overflow-hidden border-neutral-200 z-200">
                            <Command>
                              <CommandInput
                                placeholder="জেলা খুঁজুন..."
                                className="h-9 text-xs"
                              />
                              <CommandList>
                                <CommandEmpty className="py-4 text-center text-xs text-neutral-400">
                                  পাওয়া যায়নি।
                                </CommandEmpty>
                                <CommandGroup>
                                  {BANGLADESH_DISTRICTS.map(d => (
                                    <CommandItem
                                      key={d.id}
                                      value={`${d.name} ${d.bnName}`}
                                      onSelect={() => {
                                        setFormData({
                                          ...formData,
                                          district: d.name,
                                          upazila: '',
                                        });
                                        setDistrictOpen(false);
                                      }}
                                      className="cursor-pointer text-xs py-2 flex items-center justify-between"
                                    >
                                      <div className="flex items-center">
                                        <Check
                                          className={cn(
                                            'mr-2 h-3.5 w-3.5 shrink-0',
                                            formData.district === d.name
                                              ? 'opacity-100 text-neutral-900'
                                              : 'opacity-0',
                                          )}
                                        />
                                        <span className="font-semibold text-sm">
                                          {d.bnName}{' '}
                                          <span className="font-normal text-neutral-400 text-xs ml-1">
                                            ({d.name})
                                          </span>
                                        </span>
                                      </div>
                                      <span className="text-[10px] font-mono text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">
                                        ৳{d.deliveryCharge}
                                      </span>
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-neutral-600 mb-1">
                          Upazila / Area *
                        </label>
                        <Popover
                          open={upazilaOpen}
                          onOpenChange={setUpazilaOpen}
                        >
                          <PopoverTrigger
                            render={
                              <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={upazilaOpen}
                                disabled={!formData.district}
                                className={cn(
                                  'w-full h-9 text-xs justify-between font-normal rounded-lg border-neutral-200',
                                  !formData.upazila && 'text-neutral-400',
                                )}
                              />
                            }
                          >
                            {formData.upazila ? (
                              <span className="font-semibold">
                                {upazilas.find(u => u.name === formData.upazila)
                                  ?.bnName || formData.upazila}{' '}
                                <span className="text-neutral-400 font-normal">
                                  ({formData.upazila})
                                </span>
                              </span>
                            ) : (
                              'উপজেলা নির্বাচন করুন'
                            )}
                            <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-50" />
                          </PopoverTrigger>
                          <PopoverContent className="w-72 p-0 rounded-xl overflow-hidden border-neutral-200 z-200">
                            <Command>
                              <CommandInput
                                placeholder="উপজেলা খুঁজুন..."
                                className="h-9 text-xs"
                              />
                              <CommandList>
                                <CommandEmpty className="py-4 text-center text-xs text-neutral-400">
                                  পাওয়া যায়নি।
                                </CommandEmpty>
                                <CommandGroup>
                                  {upazilas.map(u => (
                                    <CommandItem
                                      key={u.id}
                                      value={`${u.name} ${u.bnName}`}
                                      onSelect={() => {
                                        setFormData({
                                          ...formData,
                                          upazila: u.name,
                                        });
                                        setUpazilaOpen(false);
                                      }}
                                      className="cursor-pointer text-xs py-2 flex items-center"
                                    >
                                      <Check
                                        className={cn(
                                          'mr-2 h-3.5 w-3.5 shrink-0',
                                          formData.upazila === u.name
                                            ? 'opacity-100 text-neutral-900'
                                            : 'opacity-0',
                                        )}
                                      />
                                      <span className="font-semibold text-sm">
                                        {u.bnName}{' '}
                                        <span className="font-normal text-neutral-400 text-xs ml-1">
                                          ({u.name})
                                        </span>
                                      </span>
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>

                    {/* Set as default toggle */}
                    <label className="flex items-center gap-2 mt-4 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isDefault || false}
                        onChange={e =>
                          setFormData({
                            ...formData,
                            isDefault: e.target.checked,
                          })
                        }
                        className="w-4 h-4 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
                      />
                      <span className="text-xs text-neutral-600">
                        Set as default delivery address
                      </span>
                    </label>

                    {/* Error */}
                    {error && (
                      <p className="mt-3 text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">
                        {error}
                      </p>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-4">
                      <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-neutral-900 hover:bg-neutral-800 rounded-lg transition-colors disabled:opacity-50"
                      >
                        {saving ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Check size={14} />
                        )}
                        {editingId ? 'Update' : 'Save Address'}
                      </button>
                      <button
                        onClick={closeForm}
                        className="px-4 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-700 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Address List */}
            {addresses.length === 0 && !showForm ? (
              <div className="px-5 sm:px-6 py-16 text-center">
                <div className="w-16 h-16 bg-neutral-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <MapPin size={28} className="text-neutral-400" />
                </div>
                <h3 className="text-sm font-semibold text-neutral-900 mb-1">
                  No saved addresses
                </h3>
                <p className="text-xs text-neutral-500 mb-4 max-w-xs mx-auto">
                  Save your delivery addresses for faster checkout. Your first
                  address will automatically be set as default.
                </p>
                <button
                  onClick={openNewForm}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-neutral-900 hover:bg-neutral-800 rounded-xl transition-colors"
                >
                  <Plus size={14} />
                  Add Your First Address
                </button>
              </div>
            ) : (
              <div className="divide-y divide-neutral-100">
                {addresses.map(addr => {
                  const meta = getLabelMeta(addr.label);
                  const LabelIcon = meta.icon;
                  return (
                    <div
                      key={addr._id}
                      className={`px-5 sm:px-6 py-4 flex items-start gap-3 group transition-colors ${
                        addr.isDefault
                          ? 'bg-neutral-50/50'
                          : 'hover:bg-neutral-50/30'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-lg ${meta.color} flex items-center justify-center shrink-0 mt-0.5`}
                      >
                        <LabelIcon size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="text-sm font-semibold text-neutral-900">
                            {addr.label}
                          </p>
                          {addr.isDefault && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-neutral-900 text-white">
                              <Star size={8} className="fill-current" /> Default
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-medium text-neutral-700">
                          {addr.recipientName}
                        </p>
                        <p className="text-xs text-neutral-500 mt-0.5">
                          {addr.address}, {addr.upazila}, {addr.district}
                        </p>
                        <p className="text-xs text-neutral-400 mt-0.5 font-mono">
                          {addr.phone}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        {!addr.isDefault && (
                          <button
                            onClick={() => handleSetDefault(addr._id)}
                            title="Set as default"
                            className="p-1.5 rounded-lg text-neutral-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                          >
                            <Star size={14} />
                          </button>
                        )}
                        <button
                          onClick={() => openEditForm(addr)}
                          title="Edit"
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(addr._id)}
                          disabled={deletingId === addr._id}
                          title="Delete"
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                        >
                          {deletingId === addr._id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Trash2 size={14} />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Info */}
      {addresses.length > 0 && (
        <div className="flex items-start gap-2 px-1">
          <Truck size={14} className="text-neutral-300 mt-0.5 shrink-0" />
          <p className="text-[11px] text-neutral-400">
            Your default address will be auto-filled at checkout. You can save
            up to 10 addresses.
          </p>
        </div>
      )}
    </motion.div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 size={28} className="animate-spin text-neutral-400" />
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
