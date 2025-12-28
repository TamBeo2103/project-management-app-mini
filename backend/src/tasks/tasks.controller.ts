import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request, Query } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { AuthGuard } from '@nestjs/passport';
import { Prisma, Priority } from '@prisma/client';

@UseGuards(AuthGuard('jwt'))
@Controller('tasks')
export class TasksController {
    constructor(private tasksService: TasksService) { }

    @Post()
    create(@Request() req: any, @Body() body: { projectId: string; title: string; description?: string; priority?: Priority; status?: string }) {
        return this.tasksService.create(req.user.id, body.projectId, body);
    }

    @Get()
    findAll(@Request() req: any, @Query('projectId') projectId: string) {
        if (!projectId) return [];
        return this.tasksService.findAll(projectId, req.user.id);
    }

    @Get(':id')
    findOne(@Request() req: any, @Param('id') id: string) {
        return this.tasksService.findOne(id, req.user.id);
    }

    @Patch(':id')
    update(@Request() req: any, @Param('id') id: string, @Body() body: Prisma.TaskUpdateInput) {
        return this.tasksService.update(id, req.user.id, body);
    }

    @Delete(':id')
    remove(@Request() req: any, @Param('id') id: string) {
        return this.tasksService.remove(id, req.user.id);
    }
}
