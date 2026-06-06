import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Creator, CreatorSchema } from '../schemas';
import { CreatorsController } from './creators.controller';
import { CreatorsService } from './creators.service';
import { ApplicationsModule } from '../applications/applications.module';
import { ReviewsModule } from '../reviews/reviews.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Creator.name, schema: CreatorSchema }]),
    ApplicationsModule,
    ReviewsModule,
  ],
  controllers: [CreatorsController],
  providers: [CreatorsService],
  exports: [CreatorsService],
})
export class CreatorsModule {}
