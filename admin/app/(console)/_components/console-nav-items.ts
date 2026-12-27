import type { LucideIcon } from 'lucide-react';
import {
  Boxes,
  Building2,
  CreditCard,
  Globe,
  GraduationCap,
  Handshake,
  Home,
  LayoutGrid,
  LifeBuoy,
  Megaphone,
  MessageSquare,
  Receipt,
  Rocket,
  ScrollText,
  TrendingUp,
  UserRound,
  Users,
} from 'lucide-react';
import type { OperatorCapability } from '@wizeworks/operator';

// The operator console's navigation model — a GROUPED, capability-gated tree
// shared by the desktop rail and the mobile drawer (docs/apps/admin/build-plan.md).
// Grouping is what a growing platform needs that flat top-tabs can't give: as the
// console accretes sections (tenants, growth, money, support, infra, and the
// later cross-product areas), related destinations stay legible under a heading
// instead of overflowing a single row. Each item is default-deny: an operator
// only sees a section they hold the capability for, and an all-hidden group drops
// out entirely.

export interface ConsoleNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Capability required to see this item; omitted = always visible. */
  capability?: OperatorCapability;
  /** Treat `href` as a prefix so detail sub-routes keep the item active. */
  prefix?: boolean;
}

export interface ConsoleNavGroup {
  /** Section heading (shown in the expanded rail + mobile drawer). `null` = the
   *  ungrouped top cluster (Overview). */
  label: string | null;
  items: ConsoleNavItem[];
}

export const CONSOLE_NAV_GROUPS: ConsoleNavGroup[] = [
  {
    label: null,
    items: [{ href: '/', label: 'Overview', icon: Home }],
  },
  // Grouped by PRODUCT. The headings are product names, styled as written
  // (`sparx`, `RocketEase`, `NounIQ`), so the rail and drawer never uppercase them.
  {
    label: 'sparx',
    items: [
      {
        href: '/sparx/tenants',
        label: 'Tenants',
        icon: Building2,
        capability: 'support:read',
        prefix: true,
      },
      {
        href: '/sparx/users',
        label: 'Users',
        icon: Users,
        capability: 'user:read',
        prefix: true,
      },
      {
        href: '/sparx/sites',
        label: 'Sites',
        icon: LayoutGrid,
        capability: 'site:read',
        prefix: true,
      },
      {
        href: '/sparx/metrics',
        label: 'Metrics',
        icon: TrendingUp,
        capability: 'support:read',
        prefix: true,
      },
      {
        href: '/sparx/partners',
        label: 'Partners',
        icon: Handshake,
        capability: 'partner:read',
        prefix: true,
      },
      {
        href: '/sparx/bootcamps',
        label: 'Bootcamps',
        icon: GraduationCap,
        capability: 'partner:read',
        prefix: true,
      },
      {
        href: '/sparx/billing',
        label: 'Billing',
        icon: CreditCard,
        capability: 'billing:read',
        prefix: true,
      },
      {
        href: '/sparx/support',
        label: 'Support',
        icon: LifeBuoy,
        capability: 'support:read',
        prefix: true,
      },
      {
        href: '/sparx/feedback',
        label: 'Feedback',
        icon: MessageSquare,
        capability: 'feedback:respond',
        prefix: true,
      },
      {
        href: '/sparx/domains',
        label: 'Domains',
        icon: Globe,
        capability: 'domain:manage',
        prefix: true,
      },
    ],
  },
  {
    label: 'RocketEase',
    items: [
      {
        href: '/rocketease/organizations',
        label: 'Organizations',
        icon: Rocket,
        capability: 'rocketease:read',
        prefix: true,
      },
      {
        href: '/rocketease/spend',
        label: 'Our spend',
        icon: Receipt,
        capability: 'rocketease:spend',
        prefix: true,
      },
    ],
  },
  {
    label: 'NounIQ',
    items: [
      {
        href: '/nouniq/workspaces',
        label: 'Workspaces',
        icon: Boxes,
        capability: 'nouniq:read',
        prefix: true,
      },
      {
        href: '/nouniq/accounts',
        label: 'Accounts',
        icon: UserRound,
        capability: 'nouniq:read',
        prefix: true,
      },
      {
        href: '/nouniq/log',
        label: 'Log',
        icon: ScrollText,
        capability: 'nouniq:read',
        prefix: true,
      },
    ],
  },
  // Cross-brand, so NOT under a `/sparx/` href. One screen writes the header
  // notice for sparx.works and for meetpiggles.com; filing it under one brand's
  // section leaves an operator hunting for the other's.
  {
    label: 'Platform',
    items: [
      {
        href: '/platform/announcements',
        label: 'Header notices',
        icon: Megaphone,
        capability: 'announcement:manage',
        prefix: true,
      },
    ],
  },
];

/** Filter a group's items to those the operator can see; used by both navs. */
export function visibleItems(
  group: ConsoleNavGroup,
  capabilities: readonly OperatorCapability[]
): ConsoleNavItem[] {
  return group.items.filter((i) => !i.capability || capabilities.includes(i.capability));
}

/** Whether a nav href is active for the current pathname (exact, or prefix match
 *  for sections with detail sub-routes). Overview (`/`) is exact-only. */
export function isNavItemActive(item: ConsoleNavItem, pathname: string | null): boolean {
  if (!pathname) return false;
  if (item.href === '/') return pathname === '/';
  if (item.prefix) return pathname === item.href || pathname.startsWith(`${item.href}/`);
  return pathname === item.href;
}
