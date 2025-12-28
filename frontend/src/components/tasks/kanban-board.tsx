'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { DndContext, DragOverlay, closestCorners, KeyboardSensor, PointerSensor, useSensor, useSensors, DragStartEvent, DragEndEvent, useDraggable, useDroppable } from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Task } from '@/lib/types'; // Define types later

import { TaskDetails } from './task-details';
import { useSocket } from '@/lib/useSocket';

const COLUMNS = [
    { id: 'TODO', title: 'To Do' },
    { id: 'IN_PROGRESS', title: 'In Progress' },
    { id: 'REVIEW', title: 'Review' },
    { id: 'DONE', title: 'Done' }
];

export function KanbanBoard({ projectId }: { projectId: string }) {
    useSocket(projectId);
    const queryClient = useQueryClient();
    const [activeId, setActiveId] = useState<string | null>(null);
    const [detailsId, setDetailsId] = useState<string | null>(null);

    const { data: tasks } = useQuery({
        queryKey: ['tasks', projectId],
        queryFn: async () => (await api.get(`/tasks?projectId=${projectId}`)).data
    });

    const updateTaskStatus = useMutation({
        mutationFn: async ({ id, status }: { id: string, status: string }) => {
            return (await api.patch(`/tasks/${id}`, { status })).data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
        }
    });

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    function handleDragStart(event: DragStartEvent) {
        setActiveId(event.active.id as string);
    }

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            // Find column
            const taskId = active.id as string;
            const overId = over.id as string;

            // Simple check: if over a column container or a task in that column
            // For simplicity in this rough impl, let's assume dropping on column header or task implies status change
            // A robust implementation requires Droppable containers for columns.

            // Since implementing full dnd-kit sortable logic in one go is complex, I'll use a simplified version:
            // Drop targets are columns.
            const newStatus = overId; // Expecting overId to be a column ID

            if (COLUMNS.find(c => c.id === newStatus)) {
                updateTaskStatus.mutate({ id: taskId, status: newStatus });
            }
        }
        setActiveId(null);
    }

    // Group tasks
    const tasksByStatus = COLUMNS.reduce((acc, col) => {
        acc[col.id] = tasks?.filter((t: any) => t.status === col.id) || [];
        return acc;
    }, {} as Record<string, any[]>);

    // Note: For full DnD, we need Droppable columns and Draggable items.
    // I will write a simplified draggable task card and droppable column here.

    const DraggableTask = ({ task }: { task: any }) => {
        const { attributes, listeners, setNodeRef, transform } = useDraggable({
            id: task.id,
        });
        const style = transform ? {
            transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        } : undefined;

        return (
            <div ref={setNodeRef} style={style} {...listeners} {...attributes} className="mb-2 cursor-grab touch-none" onClick={() => setDetailsId(task.id)}>
                <Card className="p-3 hover:shadow-md">
                    <div className="font-medium text-sm">{task.title}</div>
                    <div className="max-h-20 overflow-hidden text-xs text-gray-500 mt-1">{task.description}</div>
                    <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline" className="text-[10px]">{task.priority}</Badge>
                    </div>
                </Card>
            </div>
        );
    };

    const DroppableColumn = ({ colId, title, tasks }: { colId: string, title: string, tasks: any[] }) => {
        const { setNodeRef } = useDroppable({
            id: colId,
        });

        return (
            <div ref={setNodeRef} className="flex-1 bg-gray-100/50 dark:bg-gray-800/50 rounded-lg p-2 flex flex-col min-w-[250px] min-h-[500px]">
                <div className="font-semibold text-sm mb-3 px-2 flex justify-between items-center">
                    {title}
                    <span className="text-xs text-gray-400 font-normal">{tasks.length}</span>
                </div>
                <div className="flex-1">
                    {tasks.map(task => <DraggableTask key={task.id} task={task} />)}
                </div>
            </div>
        );
    };

    return (
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            <div className="flex gap-4 h-full overflow-x-auto pb-4">
                {COLUMNS.map(col => (
                    <DroppableColumn key={col.id} colId={col.id} title={col.title} tasks={tasksByStatus[col.id]} />
                ))}
            </div>
            <DragOverlay>
                {activeId ? (
                    <Card className="p-3 w-[250px] opacity-80 rotate-2">
                        Draft Task
                    </Card>
                ) : null}
            </DragOverlay>

            <TaskDetails
                taskId={detailsId}
                open={!!detailsId}
                onOpenChange={(open) => !open && setDetailsId(null)}
            />
        </DndContext>
    );
}
