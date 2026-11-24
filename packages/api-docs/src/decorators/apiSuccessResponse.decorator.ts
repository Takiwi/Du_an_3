import { applyDecorators, SetMetadata, Type } from "@nestjs/common";
import { ApiExtraModels, ApiResponse, getSchemaPath } from "@nestjs/swagger";
import { ApiSuccessResponseDto } from "../dto/successResponse.dto";

export const RESPONSE_MESSAGE_KEY = "response_message";

export const ApiSuccessResponse = <TModel extends Type<any>>({
  status = 200,
  model,
  message,
  isArray = false,
}: {
  status?: number;
  model?: TModel;
  message: string;
  isArray?: boolean;
}) => {
  const dataSchema = model
    ? isArray
      ? { type: "array", items: { $ref: getSchemaPath(model) } }
      : { $ref: getSchemaPath(model) }
    : { type: "object", nullable: true, example: null };

  return applyDecorators(
    SetMetadata(RESPONSE_MESSAGE_KEY, message),
    ApiExtraModels(ApiSuccessResponseDto, ...(model ? [model] : [])),
    ApiResponse({
      status,
      schema: {
        allOf: [
          { $ref: getSchemaPath(ApiSuccessResponseDto) },
          {
            properties: {
              data: dataSchema,
              message: { type: "string", example: message },
            },
          },
        ],
      },
    }),
  );
};
