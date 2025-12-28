import { User, Workspace, Project, Task, Comment } from './types';

// MOCK DATA

export const MOCK_USERS: User[] = [
    {
        id: 'user-1',
        name: 'Alice Johnson',
        email: 'alice@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
    },
    {
        id: 'user-2',
        name: 'Bob Smith',
        email: 'bob@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
    },
    {
        id: 'user-3',
        name: 'Charlie Davis',
        email: 'charlie@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Charlie',
    },
    {
        id: 'user-4',
        name: 'Diana Evans',
        email: 'diana@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Diana',
    },
    {
        id: 'user-5',
        name: 'Evan Wright',
        email: 'evan@example.com',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Evan',
    },
];

export const MOCK_WORKSPACES: Workspace[] = [
    {
        id: 'ws-1',
        name: 'Acme Corp',
        description: 'Main workspace for Acme Corporation products',
        createdAt: new Date('2024-01-15').toISOString(),
        ownerId: 'user-1',
        members: [MOCK_USERS[0], MOCK_USERS[1], MOCK_USERS[2]],
    },
    {
        id: 'ws-2',
        name: 'Startup Inc',
        description: 'Fast-paced environment for new ideas',
        createdAt: new Date('2024-03-10').toISOString(),
        ownerId: 'user-2',
        members: [MOCK_USERS[1], MOCK_USERS[3], MOCK_USERS[4]],
    },
];

export const MOCK_PROJECTS: Project[] = [
    {
        id: 'proj-1',
        name: 'Website Redesign',
        description: 'Overhaul of the corporate website',
        status: 'ACTIVE',
        workspaceId: 'ws-1',
        deadline: new Date(Date.now() + 86400000 * 30).toISOString(),
        color: '#3b82f6',
    },
    {
        id: 'proj-2',
        name: 'Mobile App',
        description: 'iOS and Android application development',
        status: 'ACTIVE',
        workspaceId: 'ws-1',
        deadline: new Date(Date.now() + 86400000 * 60).toISOString(),
        color: '#10b981',
    },
    {
        id: 'proj-3',
        name: 'Marketing Campaign',
        description: 'Q3 Marketing push',
        status: 'ACTIVE',
        workspaceId: 'ws-1',
        deadline: new Date(Date.now() + 86400000 * 14).toISOString(),
        color: '#f59e0b',
    },
    {
        id: 'proj-4',
        name: 'Internal Tools',
        description: 'Maintenance of internal dashboards',
        status: 'ACTIVE',
        workspaceId: 'ws-2',
        deadline: new Date(Date.now() + 86400000 * 90).toISOString(),
        color: '#8b5cf6',
    },
    {
        id: 'proj-5',
        name: 'Data Migration',
        description: 'Moving from legacy DB to cloud',
        status: 'COMPLETED',
        workspaceId: 'ws-2',
        deadline: new Date(Date.now() - 86400000 * 10).toISOString(),
        color: '#64748b',
    },
];

const statuses: Task['status'][] = ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'];
const priorities: Task['priority'][] = ['NONE', 'LOW', 'MEDIUM', 'HIGH', 'URGENT'];

export const MOCK_TASKS: Task[] = Array.from({ length: 40 }).map((_, i) => {
    const projectId = MOCK_PROJECTS[i % MOCK_PROJECTS.length].id;
    return {
        id: `task-${i + 1}`,
        title: `Task ${i + 1}: ${['Fix bug', 'Implement feature', 'Write docs', 'Refactor code', 'Design UI'][i % 5]}`,
        description: `This is a detailed description for task ${i + 1}. contain instructions and requirements.`,
        status: statuses[i % 4],
        priority: priorities[i % 5],
        projectId,
        assignees: [MOCK_USERS[i % MOCK_USERS.length]],
        createdAt: new Date(Date.now() - 86400000 * (i + 1)).toISOString(),
        updatedAt: new Date().toISOString(),
        dueDate: i % 3 === 0 ? new Date(Date.now() + 86400000 * Math.floor(Math.random() * 10)).toISOString() : undefined,
        labels: i % 2 === 0 ? ['frontend', 'bug'] : ['backend'],
        Comment: [],
        TaskAssignee: [{ userId: MOCK_USERS[i % MOCK_USERS.length].id, user: MOCK_USERS[i % MOCK_USERS.length] }]
    };
});

export const MOCK_COMMENTS: Comment[] = Array.from({ length: 20 }).map((_, i) => ({
    id: `comment-${i + 1}`,
    content: `This is a comment ${i + 1} about the task progress.`,
    taskId: `task-${(i % 10) + 1}`,
    user: MOCK_USERS[i % MOCK_USERS.length],
    createdAt: new Date(Date.now() - 3600000 * i).toISOString(),
}));

// Populate comments in tasks (reverse helper if needed, but not strictly required if service handles it)
