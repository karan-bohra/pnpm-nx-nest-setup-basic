import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy, StrategyOptions } from 'passport-jwt';
import { CommonConfigService } from '../../app/config/common-config.service';
import { User } from '../../users/entities/user.entity';
import { UsersService } from '../../users/services/users.service';

interface JwtPayload {
  sub: string;
  iat?: number;
  exp?: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    readonly commonConfig: CommonConfigService,
    readonly usersService: UsersService
  ) {
    const opts: StrategyOptions = {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: commonConfig.secretJwtKey,
    };
    super(opts);
  }

  async validate(payload: JwtPayload): Promise<Partial<User>> {
    return await this.usersService.findOne(payload.sub);
  }
}
