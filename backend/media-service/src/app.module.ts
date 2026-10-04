import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import s3Config from './configs/s3.config';
import appConfig from './configs/app.config';
import { ObjectStorageController } from './controllers/objectStorage.controller';
import { ObjectStorageService } from './services/objectStorage.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [appConfig, s3Config] }),
  ],
  controllers: [ObjectStorageController],
  providers: [ObjectStorageService],
})
export class AppModule {}
