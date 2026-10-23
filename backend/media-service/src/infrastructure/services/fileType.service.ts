import { IFileType } from '@application/ports/IFileType.port';
import { Injectable } from '@nestjs/common';
import { fileTypeFromBuffer } from 'file-type';

@Injectable()
export class FileTypeService implements IFileType {
  async getFileTypeFromBuffer(target: Buffer) {
    return await fileTypeFromBuffer(target);
  }
}
