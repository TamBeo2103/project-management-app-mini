import { Controller, Post, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { WorkspacesService } from './workspaces.service';
import { AuthGuard } from '@nestjs/passport';

@UseGuards(AuthGuard('jwt'))
@Controller('workspaces')
export class WorkspacesController {
    constructor(private workspacesService: WorkspacesService) { }

    @Post()
    create(@Request() req: any, @Body() body: { name: string; description?: string }) {
        return this.workspacesService.create(req.user.id, body.name, body.description);
    }

    @Get()
    findAll(@Request() req: any) {
        return this.workspacesService.findAllForUser(req.user.id);
    }

    @Get(':id')
    findOne(@Request() req: any, @Param('id') id: string) {
        return this.workspacesService.findOne(id, req.user.id);
    }

    @Post(':id/invite')
    addMember(@Param('id') id: string, @Body() body: { email: string }) {
        return this.workspacesService.addMember(id, body.email);
    }
}
