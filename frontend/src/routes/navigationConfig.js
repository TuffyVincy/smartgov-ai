import {
  LayoutDashboard,
  User,
  FileText,
  FolderOpen,
  CalendarClock,
  Bell,
  Bot,
  ClipboardCheck,
  Users,
  Briefcase,
  Award,
  BarChart3,
  Megaphone,
  FileSpreadsheet,
  Settings,
} from 'lucide-react';

export const PUBLIC_NAV_LINKS = [
  { label: 'Home', to: '/home' },
  { label: 'Services', to: '/services' },
  { label: 'Schemes', to: '/schemes' },
  { label: 'About', to: '/about' },
  { label: 'FAQs', to: '/faqs' },
  { label: 'Contact', to: '/contact' },
];

export const PORTAL_SIDEBAR_LINKS = {
  citizen: [
    { label: 'Dashboard', to: '/citizen/dashboard', icon: LayoutDashboard },
    { label: 'My Profile', to: '/citizen/profile', icon: User },
    { label: 'My Applications', to: '/citizen/applications', icon: FileText },
    { label: 'Apply for Service', to: '/citizen/apply/income-certificate', icon: Briefcase },
    { label: 'Documents', to: '/citizen/documents', icon: FolderOpen },
    { label: 'Appointments', to: '/citizen/appointments', icon: CalendarClock },
    { label: 'Notifications', to: '/citizen/notifications', icon: Bell },
    { label: 'AI Assistant', to: '/citizen/ai-assistant', icon: Bot },
  ],
  officer: [
    { label: 'Officer Dashboard', to: '/officer/dashboard', icon: LayoutDashboard },
    {
      label: 'Application Review',
      to: '/officer/applications/SGV-2026-0104',
      icon: ClipboardCheck,
    },
    { label: 'Appointments', to: '/officer/appointments', icon: CalendarClock },
    { label: 'Notifications', to: '/officer/notifications', icon: Bell },
  ],
  admin: [
    { label: 'Admin Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Users & Officers', to: '/admin/users', icon: Users },
    { label: 'Services', to: '/admin/services', icon: Briefcase },
    { label: 'Schemes', to: '/admin/schemes', icon: Award },
    { label: 'Applications', to: '/admin/applications', icon: FileText },
    { label: 'Announcements', to: '/admin/announcements', icon: Megaphone },
    { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
    { label: 'Reports', to: '/admin/reports', icon: FileSpreadsheet },
    { label: 'Settings', to: '/admin/settings', icon: Settings },
  ],
};

export const PORTAL_LABELS = {
  citizen: 'Citizen Portal',
  officer: 'Government Officer Portal',
  admin: 'Administrator Portal',
};
