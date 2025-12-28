import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WorkspaceRole } from '@prisma/client';

@Injectable()
export class WorkspacesService {
    constructor(private prisma: PrismaService) { }

    async create(userId: string, name: string, description?: string) {
        // Transaction to create workspace and add creator as ADMIN
        return this.prisma.$transaction(async (tx) => {
            const workspace = await tx.workspace.create({
                data: {
                    name,
                    description,
                    ownerId: userId,
                }
            });

            await tx.workspaceMember.create({
                data: {
                    workspaceId: workspace.id,
                    userId,
                    role: WorkspaceRole.ADMIN,
                }
            });

            return workspace;
        });
    }

    async findAllForUser(userId: string) {
        return this.prisma.workspace.findMany({
            where: {
                WorkspaceMember: {
                    some: {
                        userId,
                    }
                }
            },
            include: {
                WorkspaceMember: true, // simplified
            }
        });
    }

    async findOne(id: string, userId: string) {
        const workspace = await this.prisma.workspace.findUnique({
            where: { id },
            include: {
                WorkspaceMember: true,
                Project: true,
            }
        });

        if (!workspace) {
            throw new NotFoundException('Workspace not found');
        }

        const isMember = workspace.WorkspaceMember.some(m => m.userId === userId);
        if (!isMember) {
            throw new ForbiddenException('Access denied');
        }

        return workspace;
    }

    async addMember(workspaceId: string, email: string) {
        const user = await this.prisma.user.findUnique({ where: { email } });
        if (!user) {
            throw new NotFoundException('User not found');
        }

        // Check if already member
        const existing = await this.prisma.workspaceMember.findFirst({
            where: { workspaceId, userId: user.id }
        });

        if (existing) {
            return existing;
        }

        return this.prisma.workspaceMember.create({
            data: {
                workspaceId,
                userId: user.id,
                role: WorkspaceRole.MEMBER,
            }
        });
    }
}
