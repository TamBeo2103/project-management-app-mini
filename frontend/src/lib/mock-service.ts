import {
    MOCK_USERS,
    MOCK_WORKSPACES,
    MOCK_PROJECTS,
    MOCK_TASKS,
    MOCK_COMMENTS,
} from './mock-data';
import { User, Workspace, Project, Task, Comment } from './types';

class MockService {
    private users = [...MOCK_USERS];
    private workspaces = [...MOCK_WORKSPACES];
    private projects = [...MOCK_PROJECTS];
    private tasks = [...MOCK_TASKS];
    private comments = [...MOCK_COMMENTS];

    // Auth
    async login(email: string) {
        const user = this.users.find(u => u.email === email);
        if (!user) throw { response: { status: 401, data: { message: 'Invalid credentials' } } };
        return { user, accessToken: 'mock-jwt-token' };
    }

    async register(data: { email: string, name: string }) {
        const existing = this.users.find(u => u.email === data.email);
        if (existing) throw { response: { status: 400, data: { message: 'User already exists' } } };

        const newUser: User = {
            id: `user-${Date.now()}`,
            email: data.email,
            name: data.name,
            avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.name}`,
        };
        this.users.push(newUser);
        return { user: newUser, accessToken: 'mock-jwt-token' };
    }

    async me() {
        // Return first user as default authenticated user for demo
        return { user: this.users[0] };
    }

    async logout() {
        return true;
    }

    // Workspaces
    async getWorkspaces() {
        return this.workspaces;
    }

    async createWorkspace(data: { name: string }) {
        const newWs: Workspace = {
            id: `ws-${Date.now()}`,
            name: data.name,
            description: '',
            createdAt: new Date().toISOString(),
            ownerId: this.users[0].id,
            members: [this.users[0]],
        };
        this.workspaces.push(newWs);
        return newWs;
    }

    async getWorkspace(id: string) {
        const ws = this.workspaces.find(w => w.id === id);
        if (!ws) throw { response: { status: 404 } };
        return ws;
    }

    // Projects
    async getWorkspaceProjects(workspaceId: string) {
        return this.projects.filter(p => p.workspaceId === workspaceId);
    }

    async createProject(workspaceId: string, data: { name: string, description: string }) {
        const newProj: Project = {
            id: `proj-${Date.now()}`,
            name: data.name,
            description: data.description,
            status: 'ACTIVE',
            workspaceId,
            deadline: new Date(Date.now() + 86400000 * 7).toISOString(),
            color: '#3b82f6',
        };
        this.projects.push(newProj);
        return newProj;
    }

    async getProject(id: string) {
        const p = this.projects.find(proj => proj.id === id);
        if (!p) throw { response: { status: 404 } };
        return p;
    }

    // Tasks
    async getTasks(projectId: string) {
        return this.tasks.filter(t => t.projectId === projectId);
    }

    async createTask(data: { projectId: string, title: string, priority: string }) {
        const newTask: Task = {
            id: `task-${Date.now()}`,
            title: data.title,
            description: '',
            status: 'TODO',
            priority: data.priority as any,
            projectId: data.projectId,
            assignees: [], // Initially empty
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            labels: [],
            // Initialize relational fields for frontend compatibility
            Comment: [],
            TaskAssignee: []
        };
        this.tasks.push(newTask);
        return newTask;
    }

    async getTask(id: string) {
        const t = this.tasks.find(task => task.id === id);
        if (!t) throw { response: { status: 404 } };

        const taskComments = this.comments.filter(c => c.taskId === id).map(c => ({
            ...c,
            user: this.users.find(u => u.id === c.user.id) || c.user
        }));

        // TaskAssignee is handled in MOCK_TASKS generation or here. 
        // If not present in 't', mock it from assignees
        const taskAssignees = t.assignees?.map(u => ({
            userId: u.id,
            user: u
        })) || [];

        return {
            ...t,
            Comment: taskComments,
            TaskAssignee: taskAssignees
        };
    }

    async updateTask(id: string, data: Partial<Task>) {
        const index = this.tasks.findIndex(t => t.id === id);
        if (index === -1) throw { response: { status: 404 } };

        this.tasks[index] = { ...this.tasks[index], ...data, updatedAt: new Date().toISOString() };
        return this.tasks[index];
    }

    // Comments
    async createComment(taskId: string, content: string) {
        const newComment: Comment = {
            id: `comment-${Date.now()}`,
            content,
            taskId,
            user: this.users[0],
            createdAt: new Date().toISOString()
        };
        this.comments.push(newComment);
        return newComment;
    }
}

export const mockService = new MockService();
