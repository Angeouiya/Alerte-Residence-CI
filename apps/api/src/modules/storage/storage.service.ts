import { Injectable, BadRequestException } from '@nestjs/common';
import * as path from 'path';
import { StorageProvider, UploadFileParams } from './storage-provider.interface';
import { LocalStorageProvider } from './providers/local-storage.provider';
import { S3StorageProvider } from './providers/s3-storage.provider';

@Injectable()
export class StorageService {
  private provider: StorageProvider;

  constructor(
    private localProvider: LocalStorageProvider,
    private s3Provider: S3StorageProvider,
  ) {
    const driver = process.env.STORAGE_DRIVER || 'local';
    this.provider = driver === 's3' ? this.s3Provider : this.localProvider;
  }

  async uploadFile(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Aucun fichier fourni.');
    }

    // L'extension enregistrée découle du type autorisé, jamais du nom fourni par le client :
    // un « page.html » annoncé comme image/png est stocké (et servi) en .png, pas en .html.
    const extensionByMimeType: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/heic': '.heic',
      'video/mp4': '.mp4',
      'application/pdf': '.pdf',
    };
    const safeExtension = extensionByMimeType[file.mimetype];

    if (!safeExtension) {
      throw new BadRequestException(
        `Type de fichier non autorisé (${file.mimetype}). Formats acceptés : JPEG, PNG, WEBP, MP4, PDF.`,
      );
    }

    return this.provider.uploadFile({
      buffer: file.buffer,
      filename: `${path.basename(file.originalname, path.extname(file.originalname))}${safeExtension}`,
      mimeType: file.mimetype,
      sizeBytes: file.size,
    });
  }

  async getPresignedUploadUrl(filename: string, mimeType: string) {
    if (this.provider.getPresignedUploadUrl) {
      return this.provider.getPresignedUploadUrl(filename, mimeType);
    }

    // Si le provider local ne supporte pas les presigned URLs, renvoyer l'URL standard d'upload
    const apiBase = process.env.API_BASE_URL || 'http://localhost:3001';
    return {
      uploadUrl: `${apiBase}/storage/upload`,
      fileUrl: '',
      key: '',
    };
  }
}
