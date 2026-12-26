import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RestaurantsModule } from './restaurants/restaurants.module';
import { DishesModule } from './dishes/dishes.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { RequestContextMiddleware } from './common/request-context.middleware';
import { AllExceptionsFilter } from './domain-error.filter';

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL ?? 'info',
        genReqId: (req) =>
          req.headers['x-request-id'] ??
          `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
        redact: {
          paths: [
            'req.headers.authorization',
            "req.headers['x-api-key']",
            'req.body.password',
            'req.body.phone',
            '*.phone',
            'req.body.email',
            '*.email',
          ],
          censor: '[redacted]',
        },
        customProps: (req) => ({
          requestId: req.id,
        }),
        transport:
          process.env.NODE_ENV === 'development'
            ? { target: 'pino-pretty' }
            : undefined,
      },
    }),
    RestaurantsModule,
    DishesModule,
    OrdersModule,
    PaymentsModule,
  ],
  controllers: [AppController],
  providers: [AppService, AllExceptionsFilter],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestContextMiddleware).forRoutes('*');
  }
}
