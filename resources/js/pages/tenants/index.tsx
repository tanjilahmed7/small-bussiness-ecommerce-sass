import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Building2, Plus, Trash2, Edit, Globe } from 'lucide-react';
import { type Tenant } from '@/types';

interface TenantsIndexProps {
    tenants: Tenant[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Tenants',
        href: '/tenants',
    },
];

export default function TenantsIndex({ tenants }: TenantsIndexProps) {
    const handleDelete = (tenantId: number) => {
        if (confirm('Are you sure you want to delete this tenant? This action cannot be undone.')) {
            router.delete(`/tenants/${tenantId}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tenants" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Tenants</h1>
                        <p className="text-muted-foreground">
                            Manage and create new tenants for your multi-tenant application
                        </p>
                    </div>
                    <Link href="/tenants/create">
                        <Button>
                            <Plus className="size-4" />
                            Create Tenant
                        </Button>
                    </Link>
                </div>

                {tenants.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12">
                            <Building2 className="size-12 text-muted-foreground mb-4" />
                            <h3 className="text-lg font-semibold mb-2">No tenants yet</h3>
                            <p className="text-muted-foreground text-center mb-4">
                                Get started by creating your first tenant
                            </p>
                            <Link href="/tenants/create">
                                <Button>
                                    <Plus className="size-4" />
                                    Create Your First Tenant
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {tenants.map((tenant) => (
                            <Card key={tenant.id} className="hover:shadow-md transition-shadow">
                                <CardHeader>
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-2">
                                            <Building2 className="size-5 text-muted-foreground" />
                                            <CardTitle className="text-lg">{tenant.name}</CardTitle>
                                        </div>
                                    </div>
                                    <CardDescription>
                                        {tenant.domain || 'No domain configured'}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2 mb-4">
                                        {tenant.database && (
                                            <div className="text-sm">
                                                <span className="text-muted-foreground">Database: </span>
                                                <span className="font-medium">{tenant.database}</span>
                                            </div>
                                        )}
                                        <div className="text-sm text-muted-foreground">
                                            Created {new Date(tenant.created_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Link href={`/tenants/${tenant.id}/custom-domains`} className="flex-1">
                                            <Button variant="outline" size="sm" className="w-full">
                                                <Globe className="size-4" />
                                                Domains
                                            </Button>
                                        </Link>
                                        <Link href={`/tenants/${tenant.id}/edit`}>
                                            <Button variant="outline" size="sm">
                                                <Edit className="size-4" />
                                            </Button>
                                        </Link>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleDelete(tenant.id)}
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

