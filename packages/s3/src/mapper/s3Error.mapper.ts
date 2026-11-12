import {
  AccessDenied,
  InvalidObjectState,
  InvalidRequest,
  NoSuchBucket,
  NoSuchKey,
  NotFound,
  S3ServiceException,
} from "@aws-sdk/client-s3";
import { AppError } from "@packages/pattern";

export const S3ErrorCode = {
  S3_OBJECT_NOT_FOUND: "S3_OBJECT_NOT_FOUND",
  S3_BUCKET_NOT_FOUND: "S3_BUCKET_NOT_FOUND",
  S3_ACCESS_DENIED: "S3_ACCESS_DENIED",
  S3_INVALID_REQUEST: "S3_INVALID_REQUEST",
  S3_INVALID_OBJECT_STATE: "S3_INVALID_OBJECT_STATE",
  S3_NETWORK_ERROR: "S3_NETWORK_ERROR",
  S3_SERVICE_ERROR: "S3_SERVICE_ERROR",
  S3_UNKNOWN_ERROR: "S3_UNKNOWN_ERROR",
} as const;

export type S3ErrorCodeType = (typeof S3ErrorCode)[keyof typeof S3ErrorCode];

const NETWORK_ERROR_CODES = new Set([
  "ECONNREFUSED",
  "ECONNRESET",
  "ENOTFOUND",
  "ETIMEDOUT",
  "EAI_AGAIN",
  "EHOSTUNREACH",
  "EPIPE",
]);

export function isS3NotFoundError(error: unknown): boolean {
  if (error instanceof NoSuchKey || error instanceof NotFound) {
    return true;
  }

  if (error instanceof S3ServiceException) {
    return (
      error.name !== "NoSuchBucket" &&
      (error.name === "NoSuchKey" ||
        error.name === "NotFound" ||
        error.$metadata?.httpStatusCode === 404)
    );
  }

  return false;
}

export const S3ErrorMapper = (
  error: unknown,
  context?: Record<string, unknown>,
): AppError => {
  if (error instanceof AppError) {
    return context
      ? new AppError(error.code, error.internalMessage, {
          ...error.context,
          ...context,
        })
      : error;
  }

  if (error instanceof S3ServiceException) {
    const httpStatusCode = error.$metadata?.httpStatusCode;
    const baseContext: Record<string, unknown> = {
      source: "S3",
      awsErrorName: error.name,
      httpStatusCode,
      fault: error.$fault,
      requestId: error.$metadata?.requestId,
      ...context,
    };

    if (error instanceof NoSuchBucket || error.name === "NoSuchBucket") {
      return new AppError(
        S3ErrorCode.S3_BUCKET_NOT_FOUND,
        error.message || "S3 bucket not found",
        baseContext,
      );
    }

    if (
      error instanceof NoSuchKey ||
      error instanceof NotFound ||
      error.name === "NoSuchKey" ||
      error.name === "NotFound" ||
      httpStatusCode === 404
    ) {
      return new AppError(
        S3ErrorCode.S3_OBJECT_NOT_FOUND,
        error.message || "S3 object not found",
        baseContext,
      );
    }

    if (
      error instanceof AccessDenied ||
      error.name === "AccessDenied" ||
      error.name === "InvalidAccessKeyId" ||
      error.name === "SignatureDoesNotMatch" ||
      httpStatusCode === 403
    ) {
      return new AppError(
        S3ErrorCode.S3_ACCESS_DENIED,
        error.message || "S3 access denied",
        baseContext,
      );
    }

    if (
      error instanceof InvalidObjectState ||
      error.name === "InvalidObjectState"
    ) {
      return new AppError(
        S3ErrorCode.S3_INVALID_OBJECT_STATE,
        error.message || "S3 object is in an invalid state",
        baseContext,
      );
    }

    if (
      error instanceof InvalidRequest ||
      error.name === "InvalidRequest" ||
      error.name === "InvalidArgument" ||
      error.name === "EntityTooLarge" ||
      httpStatusCode === 400
    ) {
      return new AppError(
        S3ErrorCode.S3_INVALID_REQUEST,
        error.message || "Invalid S3 request",
        baseContext,
      );
    }

    return new AppError(
      S3ErrorCode.S3_SERVICE_ERROR,
      error.message || "S3 service error",
      baseContext,
    );
  }

  const nodeError = error as { code?: string; name?: string; message?: string };
  if (
    (nodeError?.code && NETWORK_ERROR_CODES.has(nodeError.code)) ||
    nodeError?.name === "TimeoutError" ||
    nodeError?.name === "NetworkingError"
  ) {
    return new AppError(
      S3ErrorCode.S3_NETWORK_ERROR,
      nodeError.message || "S3 network connection error",
      {
        source: "S3",
        errorCode: nodeError.code,
        errorName: nodeError.name,
        ...context,
      },
    );
  }

  return new AppError(
    S3ErrorCode.S3_UNKNOWN_ERROR,
    error instanceof Error ? error.message : "Unknown S3 error",
    {
      source: "S3",
      ...context,
    },
  );
};
