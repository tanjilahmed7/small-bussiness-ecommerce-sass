import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { Building2 } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Tenants',
        href: '/tenants',
    },
    {
        title: 'Create Tenant',
        href: '/tenants/create',
    },
];

interface TenantFormData {
    name: string;
    domain: string;
    database: string;
}

export default function CreateTenant() {
    const { data, setData, post, processing, errors, reset } = useForm<TenantFormData>({
        name: '',
        domain: '',
        database: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/tenants', {
            preserveScroll: true,
            onSuccess: () => {
                reset();
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Tenant" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Create New Tenant</h1>
                    <p className="text-muted-foreground">
                        Add a new tenant to your multi-tenant application
                    </p>
                </div>

                <Card className="max-w-2xl">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Building2 className="size-5" />
                            <CardTitle>Tenant Information</CardTitle>
                        </div>
                        <CardDescription>
                            Enter the details for the new tenant. All fields marked with * are required.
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
                                    placeholder="e.g., aarong (auto-generated if empty)"
                                    aria-invalid={errors.domain ? 'true' : 'false'}
                                />
                                <InputError message={errors.domain} />
                                <p className="text-sm text-muted-foreground">
                                    Optional. The subdomain used to identify this tenant (e.g., "aarong" for aarong.spatie-laravel-multitenancy.test). If left empty, it will be auto-generated from the tenant name.
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="database">
                                    Database Name <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="database"
                                    type="text"
                                    value={data.database}
                                    onChange={(e) => setData('database', e.target.value)}
                                    placeholder="e.g., tenant_acme"
                                    required
                                    aria-invalid={errors.database ? 'true' : 'false'}
                                />
                                <InputError message={errors.database} />
                                <p className="text-sm text-muted-foreground">
                                    Required. The database name for this tenant. A new database will be created and migrations will run automatically.
                                </p>
                            </div>

                            <div className="flex items-center gap-4 pt-4">
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Creating...' : 'Create Tenant'}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => reset()}
                                    disabled={processing}
                                >
                                    Reset
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

