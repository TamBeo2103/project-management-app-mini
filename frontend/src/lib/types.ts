export interface User {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string;
}

export interface Workspace {
    id: string;
    name: string;
    description?: string;
    createdAt: string;
    ownerId: string;
    members: User[];
}

export interface Project {
    id: string;
    name: string;
    description?: string;
    status: 'ACTIVE' | 'ARCHIVED' | 'COMPLETED';
    workspaceId: string;
    deadline?: string;
    color?: string;
}

export interface Task {
    id: string;
    title: string;
    description?: string;
    status: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
    priority: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
    projectId: string;
    assignees?: User[];
    createdAt: string;
    updatedAt: string;
    dueDate?: string;
    labels?: string[];
    Comment?: Comment[];
    TaskAssignee?: { userId: string, user: User }[];
}

export interface Comment {
    id: string;
    content: string;
    taskId: string;
    user: User;
    createdAt: string;
}
