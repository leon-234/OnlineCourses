import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { ModulesService } from './modules.service';

@Controller('modules')
export class ModulesController {
  constructor(private readonly modulesService: ModulesService) {}

  @Get()
  findAll() {
    return this.modulesService.findAll();
  }

  @Get('course/:courseId')
  findByCourseId(@Param('courseId') courseId: string) {
    return this.modulesService.findByCourseId(courseId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.modulesService.findOne(id);
  }

  @Post()
  create(@Body() module: any) {
    return this.modulesService.create(module);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() patch: any) {
    return this.modulesService.update(id, patch);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.modulesService.remove(id);
  }
}
