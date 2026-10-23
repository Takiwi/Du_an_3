export const FILE_TYPE_TOKEN = 'IFileType';

export interface IFileType {
  getFileTypeFromBuffer(
    target: Buffer,
  ): Promise<{ ext: string; mime: string } | undefined>;
}
