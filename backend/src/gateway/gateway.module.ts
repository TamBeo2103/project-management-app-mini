import { Module, Global } from '@nestjs/common';
import { GatewayGateway } from './gateway.gateway';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';

@Global()
@Module({
  imports: [JwtModule, ConfigModule],
  providers: [GatewayGateway],
  exports: [GatewayGateway],
})
export class GatewayModule { }
