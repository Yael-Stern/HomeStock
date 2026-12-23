import {
  House,
  LayoutDashboard,
  MessageCircle,
  Package,
  ShoppingCart,
  type LucideIcon,
} from 'lucide-react';

export interface NavigationItem {
  path: string;
  label: string;
  icon: LucideIcon;
}

export const navigationItems: NavigationItem[] = [
  { path: '/', label: 'ראשי', icon: LayoutDashboard },
  { path: '/inventory', label: 'מלאי', icon: Package },
  { path: '/shopping', label: 'קניות', icon: ShoppingCart },
  { path: '/assistant', label: 'עוזר', icon: MessageCircle },
  { path: '/household', label: 'הבית', icon: House },
];
