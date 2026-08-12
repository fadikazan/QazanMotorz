import { BadRequestException } from '@nestjs/common';
import { existsSync, mkdirSync } from 'fs';
import { extname, join } from 'path';
import { randomUUID } from 'crypto';
import type { Request } from 'express';
import { diskStorage } from 'multer';

export const PARTNERS_UPLOAD_DIR = join(process.cwd(), 'uploads', 'partners');

export function ensurePartnersUploadDir() {
  if (!existsSync(PARTNERS_UPLOAD_DIR)) mkdirSync(PARTNERS_UPLOAD_DIR, { recursive: true });
}

export function partnersPublicBase(req: Request): string {
  const configured = process.env.PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_URL;
  if (configured) return configured.replace(/\/v1\/?$/, '');
  const host = req.get('host') || 'localhost:4000';
  const proto = req.protocol || 'http';
  return `${proto}://${host}`;
}

export function isAllowedPartnerImage(file: { mimetype?: string; originalname?: string }): boolean {
  const mime = (file.mimetype || '').toLowerCase();
  if (mime.startsWith('image/')) return true;
  if (mime === 'application/octet-stream' || !mime) {
    return /\.(jpe?g|png|webp|gif|svg|heic|heif|bmp|avif)$/i.test(file.originalname || '');
  }
  return /\.(jpe?g|png|webp|gif|svg|heic|heif|bmp|avif)$/i.test(file.originalname || '');
}

export const partnersLogoStorage = diskStorage({
  destination: (_req, _file, cb) => {
    ensurePartnersUploadDir();
    cb(null, PARTNERS_UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = extname(file.originalname).toLowerCase() || '.png';
    cb(null, `${randomUUID()}${ext}`);
  },
});

export function partnersLogoFileFilter(
  _req: Request,
  file: Express.Multer.File,
  cb: (error: Error | null, acceptFile: boolean) => void,
) {
  if (!isAllowedPartnerImage(file)) {
    cb(new BadRequestException(`صيغة غير مدعومة: ${file.originalname}`) as never, false);
    return;
  }
  cb(null, true);
}

export function slugifyPartner(input: string): string {
  const base = input
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return base || `partner-${Date.now()}`;
}
