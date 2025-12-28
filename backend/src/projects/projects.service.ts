import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ProjectStatus, Priority, Prisma } from '@prisma/client';

@Injectable()
export class ProjectsService {
    constructor(private prisma: PrismaService) { }

    async create(workspaceId: string, userId: string, data: { name: string; description?: string; deadline?: Date, color?: string }) {
        // Verify member access
        const member = await this.prisma.workspaceMember.findUnique({
            where: { workspaceId_userId: { workspaceId, userId } }
        });
        if (!member) throw new ForbiddenException('Not a member of this workspace');

        return this.prisma.project.create({
            data: {
                workspaceId,
                name: data.name,
                description: data.description,
                deadline: data.deadline,
                color: data.color || '#3B82F6',
                managerId: userId, // Default to creator
                status: ProjectStatus.PLANNING,
            }
        });
    }

    async findAllInWorkspace(workspaceId: string, userId: string) {
        // Verify member access
        const member = await this.prisma.workspaceMember.findUnique({
            where: { workspaceId_userId: { workspaceId, userId } }
        });
        if (!member) throw new ForbiddenException('Access denied');

        return this.prisma.project.findMany({
            where: { workspaceId },
            orderBy: { updatedAt: 'desc' }
        });
    }

    async findOne(id: string, userId: string) {
        const project = await this.prisma.project.findUnique({
            where: { id },
            include: {
                Task: { select: { status: true } } // minimal info for stats
            }
        });
        if (!project) throw new NotFoundException('Project not found');

        // Check access to workspace
        const member = await this.prisma.workspaceMember.findUnique({
            where: { workspaceId_userId: { workspaceId: project.workspaceId, userId } }
        });
        if (!member) throw new ForbiddenException('Access denied');

        return project;
    }

    async update(id: string, userId: string, data: Prisma.ProjectUpdateInput) {
        const project = await this.findOne(id, userId); // checks access
        return this.prisma.project.update({
            where: { id },
            data
        });
    }

    async remove(id: string, userId: string) {
        const project = await this.findOne(id, userId); // checks access
        return this.prisma.project.delete({
            where: { id }
        });
    }
}
