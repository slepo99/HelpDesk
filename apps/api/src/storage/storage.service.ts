/// <reference types="multer" />
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import { UploadedFileInfo } from './types/storage.type.js';

@Injectable()
export class StorageService {
  private readonly client: SupabaseClient;
  private readonly bucket: string;
  private readonly urls = new Map<string, { url: string; expiresAt: number }>();
  
  constructor(config: ConfigService) {
    this.client = createClient(
      config.getOrThrow<string>('SUPABASE_URL'),
      config.getOrThrow<string>('SUPABASE_SECRET_KEY'),
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    this.bucket = config.getOrThrow<string>('SUPABASE_BUCKET');
  }

  async upload(file: Express.Multer.File): Promise<UploadedFileInfo> {
    const fileKey = `${randomUUID()}.${file.mimetype.split('/')[1]}`;

    const { error } = await this.client.storage
      .from(this.bucket)
      .upload(fileKey, file.buffer, { contentType: file.mimetype });
    if (error) throw new InternalServerErrorException('File upload failed');

    return {
      fileKey,
      fileName: Buffer.from(file.originalname, 'latin1').toString('utf8'),
      mimeType: file.mimetype,
      size: file.size,
    };
  }

   async getUrl(fileKey: string) {
    const cached = this.urls.get(fileKey);
    if (cached && cached.expiresAt > Date.now()) return cached.url;

    const { data, error } = await this.client.storage
      .from(this.bucket)
      .createSignedUrl(fileKey, 60 * 60);
    if (error) throw new InternalServerErrorException('Cannot create file link');

    this.urls.set(fileKey, {
      url: data.signedUrl,
      expiresAt: Date.now() + 50 * 60 * 1000,
    });

    return data.signedUrl;
  }

  async remove(fileKey: string) {
    await this.client.storage.from(this.bucket).remove([fileKey]);
  }
}