import { Metadata, status } from "@grpc/grpc-js";
import { RpcException } from "@nestjs/microservices";
import { ErrorInfo } from "../contracts/google/rpc/error_details";
import { Status } from "../contracts/google/rpc/status";

const DETAILS_KEY = "grpc-status-details-bin";
const ERROR_INFO_TYPE = "type.googleapis.com/google.rpc.ErrorInfo";

export interface AppErrorData {
  code: status;
  reason: string;
  domain: string;
  message: string;
  metadata?: Record<string, string>;
}

export class AppException extends RpcException {
  constructor(data: AppErrorData) {
    const md = new Metadata();

    const statusBytes = Status.encode({
      code: data.code,
      message: data.message,
      details: [
        {
          typeUrl: ERROR_INFO_TYPE,
          value: ErrorInfo.encode({
            reason: data.reason,
            domain: data.domain,
            metadata: data.metadata ?? {},
          }).finish(),
        },
      ],
    }).finish();

    md.set(DETAILS_KEY, Buffer.from(statusBytes));
    super({ code: data.code, message: data.message, metadata: md });
  }
}

export function decodeAppError(err: any): AppErrorData | null {
  const raw = err?.metadata?.get?.(DETAILS_KEY)?.[0];
  if (!raw) return null;

  const st = Status.decode(raw as Buffer);
  const any = st.details.find((d) => d.typeUrl === ERROR_INFO_TYPE);
  if (!any) return null;

  const info = ErrorInfo.decode(any.value);

  return {
    code: st.code,
    reason: info.reason,
    domain: info.domain,
    message: st.message,
    metadata: info.metadata,
  };
}
