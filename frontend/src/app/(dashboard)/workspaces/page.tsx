'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { toast } from 'sonner';
import Link from 'next/link';
import { format } from 'date-fns';

export default function WorkspacesPage() {
    const queryClient = useQueryClient();
    const [open, setOpen] = useState(false);
    const [name, setName] = useState('');

    const { data: workspaces, isLoading } = useQuery({
        queryKey: ['workspaces'],
        queryFn: async () => (await api.get('/workspaces')).data
    });

    const createMutation = useMutation({
        mutationFn: async (name: string) => (await api.post('/workspaces', { name })).data,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['workspaces'] });
            setOpen(false);
            setName('');
            toast.success('Workspace created');
        }
    });

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createMutation.mutate(name);
    };

    if (isLoading) return <div>Loading workspaces...</div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Workspaces</h1>
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> Create Workspace
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create Workspace</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div className="space-y-2">
                                <Input
                                    placeholder="Workspace Name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>
                            <Button type="submit" disabled={createMutation.isPending} className="w-full">
                                {createMutation.isPending ? 'Creating...' : 'Create'}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {workspaces?.map((ws: any) => (
                    <Link key={ws.id} href={`/workspaces/${ws.id}`}>
                        <Card className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer h-full">
                            <CardHeader>
                                <CardTitle>{ws.name}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-gray-500">
                                    Created {format(new Date(ws.createdAt), 'PPP')}
                                </p>
                                {ws.description && <p className="text-sm mt-2">{ws.description}</p>}
                            </CardContent>
                        </Card>
                    </Link>
                ))}
                {workspaces?.length === 0 && (
                    <div className="col-span-full text-center py-10 text-gray-500">
                        You don't have any workspaces yet. Create one to get started.
                    </div>
                )}
            </div>
        </div>
    );
}
