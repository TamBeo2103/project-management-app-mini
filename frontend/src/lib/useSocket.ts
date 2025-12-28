'use client';

// Mock Socket hook - no real connection
export const useSocket = (projectId: string) => {
    // in a mock environment without multi-client, we don't need real sockets.
    // The local state updates drive the UI.
    // If we wanted to simulate 'incoming' changes from others, we'd use setInterval here.
    // For now, doing nothing is sufficient to prevent connection errors.
};
