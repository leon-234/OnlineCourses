import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { UsersModule } from './users/users.module';
import { CoursesModule } from './courses/courses.module';
import { AuthModule } from './auth/auth.module';
import { ModulesModule } from './modules/modules.module';
import { LessonsModule } from './lessons/lessons.module';
import { CategoriesModule } from './categories/categories.module';
import { EnrollmentsModule } from './enrollments/enrollments.module';

@Module({
  imports: [
    UsersModule,
    CoursesModule,
    AuthModule,
    ModulesModule,
    LessonsModule,
    CategoriesModule,
    EnrollmentsModule,
  ],
  controllers: [AppController],
  providers: [],
})
export class AppModule {}
