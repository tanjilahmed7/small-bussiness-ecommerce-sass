import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Tenant } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { Building2 } from 'lucide-react';

interface EditTenantProps {
    tenant: Tenant;
}

const breadcrumbs = (tenant: Tenant): BreadcrumbItem[] => [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Tenants',
        href: '/tenants',
    },
    {
        title: `Edit ${tenant.name}`,
        href: `/tenants/${tenant.id}/edit`,
    },
];

interface TenantFormData {
    name: string;
    domain: string;
    database: string;
}

export default function EditTenant({ tenant }: EditTenantProps) {
    const { data, setData, put, processing, errors } = useForm<TenantFormData>({
        name: tenant.name || '',
        domain: tenant.domain || '',
        database: tenant.database || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/tenants/${tenant.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs(tenant)}>
            <Head title={`Edit ${tenant.name}`} />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Edit Tenant</h1>
                    <p className="text-muted-foreground">
                        Update tenant information
                    </p>
                </div>

                <Card className="max-w-2xl">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Building2 className="size-5" />
                            <CardTitle>Tenant Information</CardTitle>
                        </div>
                        <CardDescription>
                            Update the details for this tenant. All fields marked with * are required.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="name">
                                    Tenant Name <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="name"
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="e.g., Acme Corporation"
                                    required
                                    aria-invalid={errors.name ? 'true' : 'false'}
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="domain">
                                    Domain
                                </Label>
                                <Input
                                    id="domain"
                                    type="text"
                                    value={data.domain}
                                    onChange={(e) => setData('domain', e.target.value)}
                                    placeholder="e.g., acme.example.com"
                                    aria-invalid={errors.domain ? 'true' : 'false'}
                                />
                                <InputError message={errors.domain} />
                                <p className="text-sm text-muted-foreground">
                                    Optional. The domain used to identify this tenant. Leave empty if using path-based identification.
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="database">
                                    Database Name
                                </Label>
                                <Input
                                    id="database"
                                    type="text"
                                    value={data.database}
                                    onChange={(e) => setData('database', e.target.value)}
                                    placeholder="e.g., tenant_acme"
                                    aria-invalid={errors.database ? 'true' : 'false'}
                                />
                                <InputError message={errors.database} />
                                <p className="text-sm text-muted-foreground">
                                    Optional. The database name for this tenant. Leave empty if using a single database with tenant identification.
                                </p>
                            </div>

                            <div className="flex items-center gap-4 pt-4">
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Updating...' : 'Update Tenant'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}


