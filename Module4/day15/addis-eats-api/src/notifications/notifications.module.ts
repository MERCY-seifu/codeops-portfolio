import { Module } from '@nestjs/common';
import { RestaurantsModule } from '../restaurants/restaurants.module';
import { ConsoleMailerService } from './console-mailer.service';
import { BrokenMailerService } from './broken-mailer.service';
import { NotificationsService } from './notifications.service';
import {
  InMemorySentNotificationsStore,
} from './sent-notifications.store';
import { MAILER, SENT_NOTIFICATIONS } from './notification.tokens';

@Module({
  imports: [RestaurantsModule],
  providers: [
    NotificationsService,
    ConsoleMailerService,
    BrokenMailerService,
    {
      provide: MAILER,
      useClass:
        process.env.MAILER_MODE === 'broken'
          ? BrokenMailerService
          : ConsoleMailerService,
    },
    {
      provide: SENT_NOTIFICATIONS,
      useClass: InMemorySentNotificationsStore,
    },
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
