import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RbacModule } from './rbac/rbac.module';
import { InventoryItemsModule } from './inventory-items/inventory-items.module';
import { CategoriesModule } from './categories/categories.module';
import { LocationsModule } from './locations/locations.module';
import { CompaniesModule } from './companies/companies.module';
import { CompanyDataIsolationMiddleware } from './common/middleware/company-data-isolation.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({
        type: 'postgres',
        host: cfg.get<string>('DB_HOST'),
        port: Number(cfg.get<string>('DB_PORT')),
        username: cfg.get<string>('DB_USERNAME'),
        password: cfg.get<string>('DB_PASSWORD'),
        database: cfg.get<string>('DB_NAME'),
        autoLoadEntities: true,
        synchronize: true, // disable in production and run migrations instead
      }),
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => [
        {
          ttl: parseInt(cfg.get('THROTTLE_TTL') ?? '60', 10),
          limit: parseInt(cfg.get('THROTTLE_LIMIT') ?? '10', 10),
        },
      ],
    }),
    UsersModule,
    RbacModule,
    AuthModule,
    CompaniesModule,
    InventoryItemsModule,
    CategoriesModule,
    LocationsModule,
  ],
  providers: [
    // Global rate-limiting guard
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(CompanyDataIsolationMiddleware)
      .forRoutes(
        { path: 'companies/:id', method: RequestMethod.ALL },
        { path: 'companies/:id/(.*)', method: RequestMethod.ALL },
      );
  }
}
