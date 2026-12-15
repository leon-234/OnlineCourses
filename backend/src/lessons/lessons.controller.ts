import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { LessonsService } from './lessons.service';

@Controller('lessons')
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Get()
  findAll() {
    return this.lessonsService.findAll();
  }

  @Get('module/:moduleId')
  findByModuleId(@Param('moduleId') moduleId: string) {
    return this.lessonsService.findByModuleId(moduleId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.lessonsService.findOne(id);
  }

  @Post()
  create(@Body() lesson: any) {
    return this.lessonsService.create(lesson);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() patch: any) {
    return this.lessonsService.update(id, patch);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.lessonsService.remove(id);
  }
}
