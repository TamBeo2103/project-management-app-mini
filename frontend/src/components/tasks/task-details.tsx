'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';
import { formatDistanceToNow } from 'date-fns';

export function TaskDetails({ taskId, open, onOpenChange }: { taskId: string | null; open: boolean; onOpenChange: (open: boolean) => void }) {
    const queryClient = useQueryClient();
    const [comment, setComment] = useState('');

    const { data: task, isLoading } = useQuery({
        queryKey: ['task', taskId],
        queryFn: async () => (await api.get(`/tasks/${taskId}`)).data,
        enabled: !!taskId && open
    });

    const commentMutation = useMutation({
        mutationFn: async (content: string) => (await api.post(`/tasks/${taskId}/comments`, { content })).data,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['task', taskId] });
            setComment('');
        }
    });

    const handleComment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!comment.trim()) return;
        commentMutation.mutate(comment);
    };

    if (!taskId) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl h-[80vh] flex flex-col p-0">
                <DialogHeader className="px-6 py-4 border-b">
                    <DialogTitle className="text-xl flex items-center gap-2">
                        {isLoading ? 'Loading...' : task?.title}
                        <span className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full font-normal">
                            {task?.status}
                        </span>
                    </DialogTitle>
                </DialogHeader>

                <div className="flex-1 flex overflow-hidden">
                    <div className="flex-1 p-6 overflow-y-auto space-y-6">
                        {/* Description */}
                        <div>
                            <h3 className="font-semibold mb-2">Description</h3>
                            <div className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap">
                                {task?.description || 'No description provided.'}
                            </div>
                        </div>

                        {/* Comments */}
                        <div>
                            <h3 className="font-semibold mb-4">Comments</h3>
                            <div className="space-y-4 mb-4">
                                {task?.Comment?.map((c: any) => (
                                    <div key={c.id} className="flex gap-3">
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage src={c.user?.avatarUrl} />
                                            <AvatarFallback>{c.user?.name?.[0]}</AvatarFallback>
                                        </Avatar>
                                        <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg flex-1">
                                            <div className="flex justify-between items-start mb-1">
                                                <span className="font-medium text-sm">{c.user?.name}</span>
                                                <span className="text-xs text-gray-400">{formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</span>
                                            </div>
                                            <p className="text-sm">{c.content}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <form onSubmit={handleComment} className="flex gap-2">
                                <Input
                                    placeholder="Write a comment..."
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                />
                                <Button type="submit" disabled={commentMutation.isPending}>Send</Button>
                            </form>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="w-64 border-l bg-gray-50/50 p-4 space-y-4">
                        <div>
                            <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Assignees</h4>
                            <div className="flex -space-x-2">
                                {task?.TaskAssignee?.length === 0 && <span className="text-sm text-gray-400">Unassigned</span>}
                                {task?.TaskAssignee?.map((a: any) => (
                                    <Avatar key={a.userId} className="h-8 w-8 border-2 border-white">
                                        <AvatarFallback>{a.user.name[0]}</AvatarFallback>
                                    </Avatar>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Details</h4>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Priority</span>
                                    <span className="font-medium">{task?.priority}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Due Date</span>
                                    <span className="font-medium">{task?.dueDate ? format(new Date(task.dueDate), 'MMM d') : '-'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
