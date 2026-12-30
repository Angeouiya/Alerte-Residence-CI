import 'reflect-metadata';
import { describe, it, expect, vi } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { UserRole } from '@alerte-residence/shared';
import { StorageService } from '../storage.service';
import { StorageController } from '../storage.controller';
import { IS_PUBLIC_KEY, ROLES_KEY } from '../../../common/decorators';

function buildService() {
  const uploadFile = vi.fn(async (params: any) => ({ url: 'http://x', key: 'k', ...params }));
  const service = new StorageService({ uploadFile } as any, { uploadFile } as any);
  return { service, uploadFile };
}

const file = (originalname: string, mimetype: string) =>
  ({ originalname, mimetype, size: 10, buffer: Buffer.from('x') }) as any;

describe('StorageService.uploadFile', () => {
  it('impose l\'extension du type autorisé, pas celle du nom fourni', async () => {
    const { service, uploadFile } = buildService();
    await service.uploadFile(file('page.html', 'image/png'));
    expect(uploadFile.mock.calls[0][0].filename).toBe('page.png');
  });

  it('conserve le nom d\'une photo légitime', async () => {
    const { service, uploadFile } = buildService();
    await service.uploadFile(file('salon.jpg', 'image/jpeg'));
    expect(uploadFile.mock.calls[0][0].filename).toBe('salon.jpg');
  });

  it('refuse un type non autorisé', async () => {
    const { service, uploadFile } = buildService();
    await expect(service.uploadFile(file('page.html', 'text/html'))).rejects.toBeInstanceOf(BadRequestException);
    expect(uploadFile).not.toHaveBeenCalled();
  });
});

describe('StorageController — envoi de fichier', () => {
  it('n\'est plus public et reste réservé aux comptes qui publient des annonces', () => {
    const handler = StorageController.prototype.uploadFile;
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, handler)).toBeUndefined();
    expect(Reflect.getMetadata(ROLES_KEY, handler)).toEqual([UserRole.OWNER, UserRole.AGENCY_STAFF, UserRole.ADMIN]);
  });

  it('laisse la lecture des photos publique', () => {
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, StorageController.prototype.serveLocalFile)).toBe(true);
  });
});
