import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Priority, Prisma } from '@prisma/client';
import { GatewayGateway } from '../gateway/gateway.gateway';

@Injectable()
export class TasksService {
    constructor(private prisma: PrismaService, private gateway: GatewayGateway) { }

    async create(userId: string, projectId: string, data: { title: string; description?: string; priority?: Priority; status?: string }) {
        // Check project access
        const project = await this.prisma.project.findUnique({
            where: { id: projectId },
            include: { workspace: true }
        });
        if (!project) throw new NotFoundException('Project not found');
        // Check member
        const member = await this.prisma.workspaceMember.findUnique({
            where: { workspaceId_userId: { workspaceId: project.workspace.id, userId } }
        });
        if (!member) throw new ForbiddenException('Access denied');

        const task = await this.prisma.task.create({
            data: {
                projectId,
                title: data.title,
                description: data.description,
                priority: data.priority || Priority.NONE,
                status: data.status || 'TODO',
                creatorId: userId,
            }
        });

        this.gateway.emitProjectUpdate(projectId, 'taskCreated', task);
        return task;
    }

    async findAll(projectId: string, userId: string) {
        // Check access
        const project = await this.prisma.project.findUnique({
            where: { id: projectId },
            include: { workspace: true }
        });
        if (!project) throw new NotFoundException('Project not found');
        const member = await this.prisma.workspaceMember.findUnique({
            where: { workspaceId_userId: { workspaceId: project.workspaceId, userId } }
        });
        if (!member) throw new ForbiddenException('Access denied');

        return this.prisma.task.findMany({
            where: { projectId },
            orderBy: { order: 'asc' },
            include: {
                TaskAssignee: { include: { user: true } },
                TaskLabel: { include: { label: true } },
                Comment: true,
                Attachment: true,
            }
        });
    }

    async findOne(id: string, userId: string) {
        const task = await this.prisma.task.findUnique({
            where: { id },
            include: {
                project: true,
                TaskAssignee: { include: { user: true } },
                TaskLabel: { include: { label: true } },
                Comment: { include: { user: true }, orderBy: { createdAt: 'desc' } },
                Attachment: true,
                Subtask: true
            }
        });
        if (!task) throw new NotFoundException('Task not found');

        // Check access via project workspace
        const member = await this.prisma.workspaceMember.findUnique({
            where: { workspaceId_userId: { workspaceId: task.project.workspaceId, userId } }
        });
        if (!member) throw new ForbiddenException('Access denied');

        return task;
    }

    async update(id: string, userId: string, data: Prisma.TaskUpdateInput) {
        const task = await this.findOne(id, userId); // verify access
        const updated = await this.prisma.task.update({
            where: { id },
            data,
        });
        this.gateway.emitProjectUpdate(task.projectId, 'taskUpdated', updated);
        return updated;
    }

    async remove(id: string, userId: string) {
        const task = await this.findOne(id, userId);
        await this.prisma.task.delete({
            where: { id }
        });
        this.gateway.emitProjectUpdate(task.projectId, 'taskDeleted', id);
        return { success: true };
    }
}
