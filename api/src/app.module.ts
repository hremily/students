import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './infrastructure/database/database.module';
import { LoggerModule } from './infrastructure/logger/logger.module';
import { CacheModule } from './infrastructure/cache/cache.module';
import { MailModule } from './infrastructure/mail/mail.module';
import { AppConfigModule } from './infrastructure/config/config.module';
import { SecurityModule } from './shared/security/security.modules';
import { SharedModule } from './shared/shared.module';
import { UserModule } from './modules/user/user.module';
import { SubjectModule } from './modules/subject/subject.module';

@Module({
  imports: [
    DatabaseModule,
    LoggerModule,
    CacheModule,
    MailModule,
    AppConfigModule,
    SecurityModule,
    SharedModule,
    UserModule,
    SubjectModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
