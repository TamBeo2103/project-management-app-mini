'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { KanbanBoard } from '@/components/tasks/kanban-board';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { TaskModal } from '@/components/tasks/task-modal';

export default function ProjectPage() {
    const { projectId } = useParams();
    const [taskModalOpen, setTaskModalOpen] = useState(false);

    const { data: project, isLoading: projectLoading } = useQuery({
        queryKey: ['project', projectId],
        queryFn: async () => (await api.get(`/projects/${projectId}`)).data,
        enabled: !!projectId
    });

    if (projectLoading) return <div>Loading project...</div>;
    if (!project) return <div>Project not found</div>;

    return (
        <div className="h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
                    <p className="text-gray-500">{project.description}</p>
                </div>
                <Button onClick={() => setTaskModalOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> Add Task
                </Button>
            </div>

            <Tabs defaultValue="kanban" className="flex-1 flex flex-col overflow-hidden">
                <TabsList>
                    <TabsTrigger value="kanban">Kanban Board</TabsTrigger>
                    <TabsTrigger value="list">List View</TabsTrigger>
                </TabsList>

                <TabsContent value="kanban" className="flex-1 overflow-hidden mt-4">
                    <KanbanBoard projectId={projectId as string} />
                </TabsContent>

                <TabsContent value="list" className="mt-4">
                    <div>List View (Coming Soon)</div>
                </TabsContent>
            </Tabs>

            <TaskModal
                open={taskModalOpen}
                onOpenChange={setTaskModalOpen}
                projectId={projectId as string}
            />
        </div>
    );
}
