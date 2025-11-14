import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { 
    Building2, 
    Users, 
    Database, 
    Globe,
    CheckCircle2,
    Clock,
    Activity,
    TrendingUp,
    ArrowUpRight,
    Settings,
    Shield,
    Zap
} from 'lucide-react';
import { type Tenant } from '@/types';

interface TenantDashboardProps {
    tenant: Tenant;
    stats?: {
        totalUsers?: number;
        activeUsers?: number;
        customDomains?: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

export default function TenantDashboard({ tenant, stats }: TenantDashboardProps) {
    const totalUsers = stats?.totalUsers ?? 0;
    const activeUsers = stats?.activeUsers ?? 0;
    const customDomains = stats?.customDomains ?? 0;

    const quickStats = [
        { label: 'Total Users', value: totalUsers, icon: Users, color: 'text-blue-500', bgColor: 'bg-blue-500/10' },
        { label: 'Active Users', value: activeUsers, icon: Activity, color: 'text-green-500', bgColor: 'bg-green-500/10' },
        { label: 'Custom Domains', value: customDomains, icon: Globe, color: 'text-purple-500', bgColor: 'bg-purple-500/10' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-3xl font-bold tracking-tight">Welcome to {tenant.name}</h1>
                            <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Active
                            </Badge>
                        </div>
                        <p className="text-muted-foreground">
                            Manage your tenant settings and monitor activity
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Link href="/settings/custom-domains">
                            <Button variant="outline">
                                <Globe className="h-4 w-4 mr-2" />
                                Custom Domains
                            </Button>
                        </Link>
                        <Link href="/settings/profile">
                            <Button variant="outline">
                                <Settings className="h-4 w-4 mr-2" />
                                Settings
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-3">
                    {quickStats.map((stat, index) => {
                        const Icon = stat.icon;
                        return (
                            <Card key={index} className="relative overflow-hidden border-2 hover:border-primary/50 transition-colors">
                                <div className={`absolute top-0 right-0 w-32 h-32 ${stat.bgColor} rounded-full -mr-16 -mt-16`} />
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
                                    <div className={`h-8 w-8 rounded-full ${stat.bgColor} flex items-center justify-center`}>
                                        <Icon className={`h-4 w-4 ${stat.color}`} />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{stat.value}</div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        <span className="inline-flex items-center text-green-600 dark:text-green-400">
                                            <TrendingUp className="h-3 w-3 mr-1" />
                                            Growing
                                        </span>
                                    </p>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                {/* Main Content Grid */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {/* Tenant Information */}
                    <Card className="lg:col-span-1">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Building2 className="h-5 w-5" />
                                Tenant Information
                            </CardTitle>
                            <CardDescription>Your organization details</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Name</span>
                                    <span className="text-sm font-medium">{tenant.name}</span>
                                </div>
                                {tenant.domain && (
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-muted-foreground">Subdomain</span>
                                        <Badge variant="outline" className="font-mono text-xs">
                                            {tenant.domain}
                                        </Badge>
                                    </div>
                                )}
                                {tenant.database && (
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-muted-foreground">Database</span>
                                        <Badge variant="outline" className="font-mono text-xs">
                                            {tenant.database}
                                        </Badge>
                                    </div>
                                )}
                            </div>
                            <div className="pt-4 border-t">
                                <Link href="/settings/profile" className="block">
                                    <Button variant="outline" className="w-full" size="sm">
                                        <Settings className="h-4 w-4 mr-2" />
                                        Edit Settings
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Quick Actions */}
                    <Card className="lg:col-span-1">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Zap className="h-5 w-5" />
                                Quick Actions
                            </CardTitle>
                            <CardDescription>Common tasks and shortcuts</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <Link href="/settings/custom-domains" className="block">
                                <Button variant="outline" className="w-full justify-start" size="lg">
                                    <Globe className="h-4 w-4 mr-2" />
                                    Manage Domains
                                </Button>
                            </Link>
                            <Link href="/settings/profile" className="block">
                                <Button variant="outline" className="w-full justify-start" size="lg">
                                    <Settings className="h-4 w-4 mr-2" />
                                    Account Settings
                                </Button>
                            </Link>
                            <Button variant="outline" className="w-full justify-start" size="lg" disabled>
                                <Users className="h-4 w-4 mr-2" />
                                User Management
                            </Button>
                            <Button variant="outline" className="w-full justify-start" size="lg" disabled>
                                <Database className="h-4 w-4 mr-2" />
                                Database Tools
                            </Button>
                        </CardContent>
                    </Card>

                    {/* System Status */}
                    <Card className="lg:col-span-1">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="h-5 w-5" />
                                System Status
                            </CardTitle>
                            <CardDescription>Current system health</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex items-center gap-3 p-3 rounded-lg border bg-muted/50">
                                <div className="h-8 w-8 rounded-full bg-green-500/10 flex items-center justify-center">
                                    <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium">Database</p>
                                    <p className="text-xs text-muted-foreground">Connected</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 rounded-lg border bg-muted/50">
                                <div className="h-8 w-8 rounded-full bg-green-500/10 flex items-center justify-center">
                                    <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium">API</p>
                                    <p className="text-xs text-muted-foreground">Operational</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 rounded-lg border bg-muted/50">
                                <div className="h-8 w-8 rounded-full bg-green-500/10 flex items-center justify-center">
                                    <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium">Storage</p>
                                    <p className="text-xs text-muted-foreground">Available</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Recent Activity */}
                    <Card className="lg:col-span-3">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Activity className="h-5 w-5" />
                                Recent Activity
                            </CardTitle>
                            <CardDescription>Latest events and updates for your tenant</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex items-start gap-4 pb-4 border-b">
                                    <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                                        <Users className="h-5 w-5" />
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <p className="text-sm font-medium leading-none">New user registered</p>
                                        <p className="text-xs text-muted-foreground">2 hours ago</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4 pb-4 border-b">
                                    <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center text-green-500">
                                        <CheckCircle2 className="h-5 w-5" />
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <p className="text-sm font-medium leading-none">Custom domain verified</p>
                                        <p className="text-xs text-muted-foreground">1 day ago</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4">
                                    <div className="h-10 w-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500">
                                        <Settings className="h-5 w-5" />
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <p className="text-sm font-medium leading-none">Settings updated</p>
                                        <p className="text-xs text-muted-foreground">3 days ago</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
