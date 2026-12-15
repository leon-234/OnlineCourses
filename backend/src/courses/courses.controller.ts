import { Controller, Get, Post, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Get()
  findAll(@Query('instructorId') instructorId?: string) {
    if (instructorId) {
      return this.coursesService.findByInstructor(instructorId);
    }
    return this.coursesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.coursesService.findOne(id);
  }

  @Get(':id/modules')
  getModules(@Param('id') id: string) {
    return this.coursesService.getModules(id);
  }

  @Get('modules/:moduleId/lessons')
  getLessons(@Param('moduleId') moduleId: string) {
    return this.coursesService.getLessons(moduleId);
  }

  @Post()
  create(@Body() createCourseDto: CreateCourseDto) {
    return this.coursesService.create(createCourseDto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCourseDto: UpdateCourseDto) {
    return this.coursesService.update(id, updateCourseDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.coursesService.remove(id);
  }
}
