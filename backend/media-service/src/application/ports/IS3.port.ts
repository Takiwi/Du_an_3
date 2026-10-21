export interface CreateUploadUrlOutput {
  uploadUrl: string;
  objectKey: string;
  expiresIn: number;
}

export const S3_TOKEN = 'IS3';

export interface IS3 {
  createUrl(
    objectKey: string,
    contentType: string,
  ): Promise<CreateUploadUrlOutput>;
}
