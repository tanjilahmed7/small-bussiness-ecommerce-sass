import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { resolveUrl } from '@/lib/utils';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const page = usePage();
    
    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => (
                    <NavItemComponent key={item.title} item={item} page={page} />
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}

function NavItemComponent({ item, page }: { item: NavItem; page: any }) {
    const hasSubItems = item.items && item.items.length > 0;
    const isActive = item.href ? page.url.startsWith(resolveUrl(item.href)) : false;
    const hasActiveSubItem = item.items?.some(subItem => 
        subItem.href && page.url.startsWith(resolveUrl(subItem.href))
    );

    // Initialize open state if sub-item is active
    const [isOpen, setIsOpen] = useState(hasActiveSubItem);

    // Update open state when active sub-item changes
    useEffect(() => {
        if (hasActiveSubItem) {
            setIsOpen(true);
        }
    }, [hasActiveSubItem]);

    // If item has sub-items, make it collapsible
    if (hasSubItems) {
        // Use controlled state - open if hasActiveSubItem or user clicked to open
        const openState = hasActiveSubItem || isOpen;
        
        return (
            <SidebarMenuItem>
                <Collapsible
                    open={openState}
                    onOpenChange={(open) => {
                        // Only update if not forced open by active sub-item
                        if (!hasActiveSubItem) {
                            setIsOpen(open);
                        } else if (open) {
                            // If hasActiveSubItem and trying to open, ensure it's open
                            setIsOpen(true);
                        }
                    }}
                >
                    <CollapsibleTrigger asChild>
                        <SidebarMenuButton
                            isActive={isActive || hasActiveSubItem}
                            tooltip={{ children: item.title }}
                            type="button"
                        >
                            {item.icon && <item.icon />}
                            <span>{item.title}</span>
                            <ChevronRight
                                className={`ml-auto h-4 w-4 transition-transform duration-200 ${
                                    openState ? 'rotate-90' : ''
                                }`}
                            />
                        </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <SidebarMenuSub>
                            {item.items!.map((subItem) => (
                                <SidebarMenuSubItem key={subItem.title}>
                                    <SidebarMenuSubButton
                                        asChild
                                        isActive={subItem.href ? page.url.startsWith(resolveUrl(subItem.href)) : false}
                                    >
                                        <Link href={subItem.href!} prefetch>
                                            {subItem.icon && <subItem.icon />}
                                            <span>{subItem.title}</span>
                                        </Link>
                                    </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                            ))}
                        </SidebarMenuSub>
                    </CollapsibleContent>
                </Collapsible>
            </SidebarMenuItem>
        );
    }

    // Regular menu item without sub-items
    return (
        <SidebarMenuItem>
            <SidebarMenuButton
                asChild
                isActive={isActive}
                tooltip={{ children: item.title }}
            >
                <Link href={item.href!} prefetch>
                    {item.icon && <item.icon />}
                    <span>{item.title}</span>
                </Link>
            </SidebarMenuButton>
        </SidebarMenuItem>
    );
}
