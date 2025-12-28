import { Controller, Get, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { AuthGuard } from '@nestjs/passport';
import { Prisma } from '@prisma/client';

@UseGuards(AuthGuard('jwt'))
@Controller('projects')
export class ProjectsController {
    constructor(private projectsService: ProjectsService) { }

    @Get(':id')
    findOne(@Request() req: any, @Param('id') id: string) {
        return this.projectsService.findOne(id, req.user.id);
    }

    @Patch(':id')
    update(@Request() req: any, @Param('id') id: string, @Body() body: Prisma.ProjectUpdateInput) {
        return this.projectsService.update(id, req.user.id, body);
    }

    @Delete(':id')
    remove(@Request() req: any, @Param('id') id: string) {
        return this.projectsService.remove(id, req.user.id);
    }
}
