import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { 
    Building2, 
    Plus, 
    TrendingUp, 
    Users, 
    Database, 
    Activity,
    ArrowUpRight,
    ArrowDownRight,
    Globe,
    CheckCircle2,
    Clock,
    AlertCircle
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

interface DashboardProps {
    stats?: {
        totalTenants?: number;
        activeTenants?: number;
        totalUsers?: number;
        totalDatabases?: number;
    };
}

export default function Dashboard({ stats }: DashboardProps) {
    const totalTenants = stats?.totalTenants ?? 0;
    const activeTenants = stats?.activeTenants ?? 0;
    const totalUsers = stats?.totalUsers ?? 0;
    const totalDatabases = stats?.totalDatabases ?? 0;

    const recentActivity = [
        { id: 1, type: 'tenant_created', message: 'New tenant "Acme Corp" created', time: '2 hours ago', icon: Building2, color: 'text-green-500' },
        { id: 2, type: 'user_registered', message: '5 new users registered', time: '5 hours ago', icon: Users, color: 'text-blue-500' },
        { id: 3, type: 'database_migrated', message: 'Database migration completed', time: '1 day ago', icon: Database, color: 'text-purple-500' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                        <p className="text-muted-foreground">
                            Welcome back! Here's what's happening with your tenants.
                        </p>
                    </div>
                    <Link href="/tenants/create">
                        <Button size="lg" className="w-full md:w-auto">
                            <Plus className="size-4 mr-2" />
                            Create Tenant
                        </Button>
                    </Link>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card className="relative overflow-hidden border-2 hover:border-primary/50 transition-colors">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16" />
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                <Building2 className="h-4 w-4 text-primary" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{totalTenants}</div>
                            <p className="text-xs text-muted-foreground mt-1">
                                <span className="inline-flex items-center text-green-600 dark:text-green-400">
                                    <TrendingUp className="h-3 w-3 mr-1" />
                                    +12%
                                </span>
                                {' '}from last month
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="relative overflow-hidden border-2 hover:border-green-500/50 transition-colors">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full -mr-16 -mt-16" />
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Tenants</CardTitle>
                            <div className="h-8 w-8 rounded-full bg-green-500/10 flex items-center justify-center">
                                <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{activeTenants}</div>
                            <p className="text-xs text-muted-foreground mt-1">
                                <span className="inline-flex items-center text-green-600 dark:text-green-400">
                                    <ArrowUpRight className="h-3 w-3 mr-1" />
                                    Active
                                </span>
                                {' '}tenants running
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="relative overflow-hidden border-2 hover:border-blue-500/50 transition-colors">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -mr-16 -mt-16" />
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                            <div className="h-8 w-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                                <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{totalUsers}</div>
                            <p className="text-xs text-muted-foreground mt-1">
                                <span className="inline-flex items-center text-blue-600 dark:text-blue-400">
                                    <TrendingUp className="h-3 w-3 mr-1" />
                                    +8%
                                </span>
                                {' '}from last week
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="relative overflow-hidden border-2 hover:border-purple-500/50 transition-colors">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full -mr-16 -mt-16" />
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Databases</CardTitle>
                            <div className="h-8 w-8 rounded-full bg-purple-500/10 flex items-center justify-center">
                                <Database className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{totalDatabases}</div>
                            <p className="text-xs text-muted-foreground mt-1">
                                <span className="inline-flex items-center text-purple-600 dark:text-purple-400">
                                    <Database className="h-3 w-3 mr-1" />
                                    Managed
                                </span>
                                {' '}databases
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Content Grid */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {/* Quick Actions */}
                    <Card className="lg:col-span-1">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Activity className="h-5 w-5" />
                                Quick Actions
                            </CardTitle>
                            <CardDescription>Common tasks and shortcuts</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <Link href="/tenants/create" className="block">
                                <Button variant="outline" className="w-full justify-start" size="lg">
                                    <Plus className="h-4 w-4 mr-2" />
                                    Create New Tenant
                                </Button>
                            </Link>
                            <Link href="/tenants" className="block">
                                <Button variant="outline" className="w-full justify-start" size="lg">
                                    <Building2 className="h-4 w-4 mr-2" />
                                    Manage Tenants
                                </Button>
                            </Link>
                            <Button variant="outline" className="w-full justify-start" size="lg" disabled>
                                <Database className="h-4 w-4 mr-2" />
                                Database Management
                            </Button>
                            <Button variant="outline" className="w-full justify-start" size="lg" disabled>
                                <Users className="h-4 w-4 mr-2" />
                                User Analytics
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Recent Activity */}
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="h-5 w-5" />
                                Recent Activity
                            </CardTitle>
                            <CardDescription>Latest events and updates</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {recentActivity.map((activity) => {
                                    const Icon = activity.icon;
                                    return (
                                        <div key={activity.id} className="flex items-start gap-4 pb-4 border-b last:border-0 last:pb-0">
                                            <div className={`h-10 w-10 rounded-full bg-muted flex items-center justify-center ${activity.color}`}>
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <div className="flex-1 space-y-1">
                                                <p className="text-sm font-medium leading-none">{activity.message}</p>
                                                <p className="text-xs text-muted-foreground">{activity.time}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </CardContent>
                    </Card>

                    {/* System Status */}
                    <Card className="lg:col-span-3">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Globe className="h-5 w-5" />
                                System Status
                            </CardTitle>
                            <CardDescription>Current system health and status</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4 md:grid-cols-3">
                                <div className="flex items-center gap-3 p-4 rounded-lg border bg-muted/50">
                                    <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center">
                                        <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Database</p>
                                        <p className="text-xs text-muted-foreground">All systems operational</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-4 rounded-lg border bg-muted/50">
                                    <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center">
                                        <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">API</p>
                                        <p className="text-xs text-muted-foreground">Response time: 120ms</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-4 rounded-lg border bg-muted/50">
                                    <div className="h-10 w-10 rounded-full bg-yellow-500/10 flex items-center justify-center">
                                        <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Storage</p>
                                        <p className="text-xs text-muted-foreground">75% capacity used</p>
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
