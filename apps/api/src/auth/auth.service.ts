import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import { authenticator } from 'otplib';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import type { JwtPayload } from '@qazan/types';

/** الجلسة تبقى مفتوحة 30 يوماً من آخر استخدام (الرمز الطويل يتجدد مع كل تجديد) */
const REFRESH_DAYS = 30;

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: dto.identifier }, { phone: dto.identifier }],
        deletedAt: null,
        status: 'active',
      },
      include: {
        userRoles: { include: { role: true } },
      },
    });

    if (!user) throw new UnauthorizedException('Invalid credentials');

    const valid = await argon2.verify(user.passwordHash, dto.password);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    if (user.is2faEnabled) {
      if (!dto.totpCode) {
        return { requires2fa: true, userId: user.id };
      }
      if (!user.totpSecret || !authenticator.verify({ token: dto.totpCode, secret: user.totpSecret })) {
        throw new UnauthorizedException('Invalid 2FA code');
      }
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const roles = user.userRoles.map((ur) => ur.role.name);
    const tokens = await this.issueTokens(user.id, user.email, user.tenantId, roles);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        tenantId: user.tenantId,
        roles,
      },
    };
  }

  async register(dto: RegisterDto, tenantSlug = 'qazan-amman') {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new ConflictException('Tenant not found');

    const existing = await this.prisma.user.findFirst({
      where: { tenantId: tenant.id, email: dto.email },
    });
    if (existing) throw new ConflictException('Email already registered');

    const passwordHash = await argon2.hash(dto.password);
    const customerRole = await this.prisma.role.findFirst({
      where: { name: 'customer', tenantId: tenant.id },
    });

    const user = await this.prisma.user.create({
      data: {
        tenantId: tenant.id,
        email: dto.email,
        phone: dto.phone,
        passwordHash,
        fullName: dto.fullName,
        userRoles: customerRole
          ? { create: [{ roleId: customerRole.id }] }
          : undefined,
      },
      include: { userRoles: { include: { role: true } } },
    });

    const roles = user.userRoles.map((ur) => ur.role.name);
    const tokens = await this.issueTokens(user.id, user.email, user.tenantId, roles);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        tenantId: user.tenantId,
        roles,
      },
    };
  }

  async refresh(refreshToken: string) {
    let payload: JwtPayload;
    try {
      payload = this.jwt.verify<JwtPayload>(refreshToken, {
        secret: this.config.get('JWT_REFRESH_SECRET', 'qazan-refresh-secret'),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (payload.type !== 'refresh') throw new UnauthorizedException('Invalid token type');

    const hash = createHash('sha256').update(refreshToken).digest('hex');
    const stored = await this.prisma.refreshToken.findFirst({
      where: { userId: payload.sub, tokenHash: hash, expiresAt: { gt: new Date() } },
    });
    if (!stored) throw new UnauthorizedException('Refresh token revoked or expired');

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: { userRoles: { include: { role: true } } },
    });
    if (!user || user.status !== 'active') throw new UnauthorizedException();

    const roles = user.userRoles.map((ur) => ur.role.name);
    return this.issueTokens(user.id, user.email, user.tenantId, roles);
  }

  private async issueTokens(userId: string, email: string, tenantId: string | null, roles: string[]) {
    const accessPayload: JwtPayload = {
      sub: userId,
      email,
      tenantId,
      roles,
      type: 'access',
    };
    const refreshPayload: JwtPayload = {
      sub: userId,
      email,
      tenantId,
      roles,
      type: 'refresh',
    };

    const accessToken = this.jwt.sign(accessPayload, {
      secret: this.config.get('JWT_SECRET', 'qazan-dev-secret-change-in-production'),
      expiresIn: this.config.get('JWT_ACCESS_EXPIRES', '15m'),
    });

    const refreshToken = this.jwt.sign(refreshPayload, {
      secret: this.config.get('JWT_REFRESH_SECRET', 'qazan-refresh-secret'),
      expiresIn: `${REFRESH_DAYS}d`,
    });

    const tokenHash = createHash('sha256').update(refreshToken).digest('hex');
    const expiresAt = new Date(Date.now() + REFRESH_DAYS * 24 * 60 * 60 * 1000);

    await this.prisma.refreshToken.create({
      data: { userId, tokenHash, expiresAt },
    });

    return { accessToken, refreshToken };
  }

  async setup2fa(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    const secret = authenticator.generateSecret();
    await this.prisma.user.update({
      where: { id: userId },
      data: { totpSecret: secret },
    });
    const otpauth = authenticator.keyuri(user.email, 'Qazan Motors', secret);
    return { secret, otpauth };
  }

  async enable2fa(userId: string, totpCode: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.totpSecret) throw new BadRequestException('Setup 2FA first');
    if (!authenticator.verify({ token: totpCode, secret: user.totpSecret })) {
      throw new UnauthorizedException('Invalid 2FA code');
    }
    await this.prisma.user.update({
      where: { id: userId },
      data: { is2faEnabled: true },
    });
    return { enabled: true };
  }

  async disable2fa(userId: string, totpCode: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.totpSecret || !authenticator.verify({ token: totpCode, secret: user.totpSecret })) {
      throw new UnauthorizedException('Invalid 2FA code');
    }
    await this.prisma.user.update({
      where: { id: userId },
      data: { is2faEnabled: false, totpSecret: null },
    });
    return { enabled: false };
  }
}
