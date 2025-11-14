import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { Building2, Globe, CheckCircle2, XCircle, Trash2, AlertCircle } from 'lucide-react';
import { type Tenant } from '@/types';

interface CustomDomain {
    id: number;
    domain: string;
    is_verified: boolean;
    verification_token: string;
    verified_at: string | null;
    created_at: string;
    updated_at: string;
}

interface CustomDomainsProps {
    tenant: Tenant;
    customDomains: CustomDomain[];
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
    {
        title: 'Custom Domains',
        href: '#',
    },
];

export default function CustomDomains({ tenant, customDomains }: CustomDomainsProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        domain: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/tenants/${tenant.id}/custom-domains`, {
            preserveScroll: true,
            onSuccess: () => {
                reset();
            },
        });
    };

    const handleDelete = (customDomainId: number) => {
        if (confirm('Are you sure you want to remove this custom domain?')) {
            router.delete(`/tenants/${tenant.id}/custom-domains/${customDomainId}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Custom Domains" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Custom Domains for {tenant.name}
                    </h1>
                    <p className="text-muted-foreground">
                        Add custom domains that tenants can use instead of subdomains
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <Globe className="size-5" />
                                <CardTitle>Add Custom Domain</CardTitle>
                            </div>
                            <CardDescription>
                                Add a custom domain for this tenant (e.g., app.tenantcompany.com)
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="domain">
                                        Custom Domain <span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        id="domain"
                                        type="text"
                                        value={data.domain}
                                        onChange={(e) => setData('domain', e.target.value)}
                                        placeholder="e.g., app.tenantcompany.com"
                                        required
                                        aria-invalid={errors.domain ? 'true' : 'false'}
                                    />
                                    <InputError message={errors.domain} />
                                    <p className="text-sm text-muted-foreground">
                                        Enter the full domain name. The tenant will need to configure DNS to point this domain to your server.
                                    </p>
                                </div>

                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Adding...' : 'Add Custom Domain'}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Current Custom Domains</CardTitle>
                            <CardDescription>
                                {customDomains.length === 0
                                    ? 'No custom domains added yet'
                                    : `${customDomains.length} custom domain(s) configured`}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {customDomains.length === 0 ? (
                                <div className="text-center py-8 text-muted-foreground">
                                    <Globe className="size-12 mx-auto mb-4 opacity-50" />
                                    <p>No custom domains added yet</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {customDomains.map((customDomain) => (
                                        <div
                                            key={customDomain.id}
                                            className="flex items-center justify-between p-3 border rounded-lg"
                                        >
                                            <div className="flex items-center gap-3">
                                                {customDomain.is_verified ? (
                                                    <CheckCircle2 className="size-5 text-green-500" />
                                                ) : (
                                                    <XCircle className="size-5 text-yellow-500" />
                                                )}
                                                <div>
                                                    <div className="font-medium">{customDomain.domain}</div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {customDomain.is_verified ? (
                                                            <span className="text-green-600">
                                                                Verified
                                                                {customDomain.verified_at &&
                                                                    ` on ${new Date(customDomain.verified_at).toLocaleDateString()}`}
                                                            </span>
                                                        ) : (
                                                            <span className="text-yellow-600">
                                                                Pending verification
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDelete(customDomain.id)}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <AlertCircle className="size-5 text-yellow-500" />
                            <CardTitle>DNS Configuration Required</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2 text-sm">
                            <p className="font-medium">To use a custom domain, configure DNS:</p>
                            <ol className="list-decimal list-inside space-y-1 ml-2 text-muted-foreground">
                                <li>Add an A record pointing to your server IP</li>
                                <li>Or add a CNAME record pointing to your main domain</li>
                                <li>Wait for DNS propagation (5 minutes to 48 hours)</li>
                                <li>The domain will be automatically verified once DNS is configured</li>
                            </ol>
                            <p className="mt-4 text-muted-foreground">
                                <strong>Example:</strong> If adding <code className="bg-muted px-1 rounded">app.tenantcompany.com</code>,
                                add an A record: <code className="bg-muted px-1 rounded">app.tenantcompany.com → YOUR_SERVER_IP</code>
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <div className="flex justify-end">
                    <Link href="/tenants">
                        <Button variant="outline">Back to Tenants</Button>
                    </Link>
                </div>
            </div>
        </AppLayout>
    );
}


