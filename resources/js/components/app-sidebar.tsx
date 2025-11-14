import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { BookOpen, Building2, Folder, LayoutGrid, Settings, Globe, Users, Database } from 'lucide-react';
import AppLogo from './app-logo';

export function AppSidebar() {
    const page = usePage<SharedData>();
    const isTenantDomain = page.props.isTenantDomain ?? false;

    // Only show "Tenants" menu on main domain (landlord), not on tenant domains
    const mainNavItems: NavItem[] = [
        {
            title: 'Dashboard',
            href: dashboard(),
            icon: LayoutGrid,
        },
        // Only show Tenants menu if NOT on a tenant domain
        ...(isTenantDomain
            ? [
                  // Tenant-specific expandable menu
                  {
                      title: 'Settings',
                      icon: Settings,
                      items: [
                          {
                              title: 'Profile',
                              href: '/settings/profile',
                              icon: Users,
                          },
                          {
                              title: 'Custom Domains',
                              href: '/settings/custom-domains',
                              icon: Globe,
                          },
                      ],
                  },
              ]
            : [
                  // Landlord expandable menu
                  {
                      title: 'Tenants',
                      icon: Building2,
                      items: [
                          {
                              title: 'All Tenants',
                              href: '/tenants',
                              icon: Building2,
                          },
                          {
                              title: 'Create Tenant',
                              href: '/tenants/create',
                              icon: Building2,
                          },
                      ],
                  },
                  {
                      title: 'Settings',
                      icon: Settings,
                      items: [
                          {
                              title: 'Profile',
                              href: '/settings/profile',
                              icon: Users,
                          },
                          {
                              title: 'Database',
                              href: '#',
                              icon: Database,
                          },
                      ],
                  },
              ]),
    ];

    const footerNavItems: NavItem[] = [
        {
            title: 'Repository',
            href: 'https://github.com/laravel/react-starter-kit',
            icon: Folder,
        },
        {
            title: 'Documentation',
            href: 'https://laravel.com/docs/starter-kits#react',
            icon: BookOpen,
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
