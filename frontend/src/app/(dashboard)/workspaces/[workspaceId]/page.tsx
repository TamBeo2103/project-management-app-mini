'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Calendar, Flag } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useState } from 'react';
import { toast } from 'sonner';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function WorkspacePage() {
    const { workspaceId } = useParams();
    const queryClient = useQueryClient();
    const [open, setOpen] = useState(false);

    // Form State
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');

    const { data: projects, isLoading } = useQuery({
        queryKey: ['projects', workspaceId],
        queryFn: async () => (await api.get(`/workspaces/${workspaceId}/projects`)).data,
        enabled: !!workspaceId
    });

    const createMutation = useMutation({
        mutationFn: async (data: any) => (await api.post(`/workspaces/${workspaceId}/projects`, data)).data,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects', workspaceId] });
            setOpen(false);
            setName('');
            setDescription('');
            toast.success('Project created');
        }
    });

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createMutation.mutate({ name, description });
    };

    if (isLoading) return <div>Loading projects...</div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> New Project
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create Project</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div className="space-y-2">
                                <Input placeholder="Project Name" value={name} onChange={(e) => setName(e.target.value)} required />
                            </div>
                            <div className="space-y-2">
                                <Textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
                            </div>
                            <Button type="submit" disabled={createMutation.isPending} className="w-full">
                                {createMutation.isPending ? 'Creating...' : 'Create Project'}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {projects?.map((project: any) => (
                    <Link key={project.id} href={`/projects/${project.id}`}>
                        <Card className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer h-full border-l-4" style={{ borderLeftColor: project.color }}>
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <CardTitle className="text-lg">{project.name}</CardTitle>
                                    {/* Status Badge could go here */}
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-gray-500 line-clamp-2 mb-4">{project.description || 'No description'}</p>
                                <div className="flex items-center space-x-4 text-xs text-gray-500">
                                    <div className="flex items-center">
                                        <Calendar className="mr-1 h-3 w-3" />
                                        {project.deadline ? new Date(project.deadline).toLocaleDateString() : 'No deadline'}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
                {projects?.length === 0 && (
                    <div className="col-span-full text-center py-10 text-gray-500">
                        No projects found in this workspace.
                    </div>
                )}
            </div>
        </div>
    );
}
