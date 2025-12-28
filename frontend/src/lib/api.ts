import { mockService } from './mock-service';

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock Axios ResponseWrapper
const mockResponse = <T>(data: T) => ({ data });

export const api = {
    get: async (url: string) => {
        await delay(300); // 300ms delay

        // Auth
        if (url === '/auth/me') return mockResponse(await mockService.me());

        // Workspaces
        if (url === '/workspaces') return mockResponse(await mockService.getWorkspaces());
        const matchWsProjects = url.match(/^\/workspaces\/(.+)\/projects$/);
        if (matchWsProjects) return mockResponse(await mockService.getWorkspaceProjects(matchWsProjects[1]));

        // Projects
        const matchProject = url.match(/^\/projects\/(.+)$/);
        if (matchProject) return mockResponse(await mockService.getProject(matchProject[1]));

        // Tasks
        if (url.startsWith('/tasks?projectId=')) {
            const urlObj = new URL('http://dummy' + url); // helper to parse query
            const projectId = urlObj.searchParams.get('projectId');
            return mockResponse(await mockService.getTasks(projectId!));
        }
        const matchTask = url.match(/^\/tasks\/(.+)$/);
        if (matchTask) return mockResponse(await mockService.getTask(matchTask[1]));

        console.warn(`Mock API: Unhandled GET ${url}`);
        return mockResponse({});
    },

    post: async (url: string, data?: any) => {
        await delay(300);

        // Auth
        if (url === '/auth/login') return mockResponse(await mockService.login(data.email)); // Mock login just checks email existence in logic
        if (url === '/auth/register') return mockResponse(await mockService.register(data));
        if (url === '/auth/logout') return mockResponse(await mockService.logout());

        // Workspaces
        if (url === '/workspaces') return mockResponse(await mockService.createWorkspace(data));
        if (url.match(/^\/workspaces\/(.+)\/projects$/)) {
            const wsId = url.split('/')[2];
            return mockResponse(await mockService.createProject(wsId, data));
        }

        // Tasks
        if (url === '/tasks') return mockResponse(await mockService.createTask(data));
        const matchComment = url.match(/^\/tasks\/(.+)\/comments$/);
        if (matchComment) return mockResponse(await mockService.createComment(matchComment[1], data.content));

        console.warn(`Mock API: Unhandled POST ${url}`);
        return mockResponse({});
    },

    patch: async (url: string, data?: any) => {
        await delay(300);

        const matchTask = url.match(/^\/tasks\/(.+)$/);
        if (matchTask) return mockResponse(await mockService.updateTask(matchTask[1], data));

        console.warn(`Mock API: Unhandled PATCH ${url}`);
        return mockResponse({});
    },

    delete: async (url: string) => {
        await delay(300);
        console.warn(`Mock API: DELETE ${url} simulated`);
        return mockResponse({ success: true });
    }
};
