import { applyDecorators, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes } from '@nestjs/swagger';
import { MAX_IMAGE_SIZE } from '../pipes/image-file.pipe.js';

export const ImageUpload = (field = 'file') =>
  applyDecorators(
    ApiConsumes('multipart/form-data'),
    UseInterceptors(
      FileInterceptor(field, { limits: { fileSize: MAX_IMAGE_SIZE } }),
    ),
  );