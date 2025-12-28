'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { LayoutDashboard, Folder, Settings, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function Sidebar() {
    const pathname = usePathname();
    const { data: workspaces } = useQuery({
        queryKey: ['workspaces'],
        queryFn: async () => (await api.get('/workspaces')).data
    });

    return (
        <div className="w-64 border-r bg-gray-100/40 dark:bg-gray-800/40 hidden md:block">
            <div className="flex flex-col h-full">
                <div className="h-14 flex items-center px-4 border-b font-bold tracking-tight">
                    Project App
                </div>
                <div className="flex-1 py-4 space-y-4 px-3">
                    <div className="space-y-1">
                        <Link href="/workspaces">
                            <Button variant={pathname === '/workspaces' ? 'secondary' : 'ghost'} className="w-full justify-start">
                                <LayoutDashboard className="mr-2 h-4 w-4" />
                                Workspaces
                            </Button>
                        </Link>
                    </div>

                    <div className="py-2">
                        <h3 className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                            Your Workspaces
                        </h3>
                        <div className="space-y-1">
                            {workspaces?.map((ws: any) => (
                                <Link key={ws.id} href={`/workspaces/${ws.id}`}>
                                    <Button variant="ghost" className="w-full justify-start text-sm">
                                        <Folder className="mr-2 h-4 w-4" />
                                        {ws.name}
                                    </Button>
                                </Link>
                            ))}
                            <Button variant="outline" className="w-full justify-start mt-2" size="sm">
                                <Plus className="mr-2 h-4 w-4" />
                                New Workspace
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
