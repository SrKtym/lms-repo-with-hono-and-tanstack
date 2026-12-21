import type { Context } from "hono";

type ValidationResult = {
	success: boolean;
	error?: { issues: { message: string }[] };
};

// バリデーションエラーをレスポンスとして返すためのヘルパー関数
export const validationErrorResponse = (
	result: ValidationResult,
	c: Context,
) => {
	const firstError = result.error?.issues[0]?.message;
	return c.json({ error: firstError }, 400);
};

// zValidatorに渡すhook
export const validationHook = (result: ValidationResult, c: Context) => {
	if (!result.success) {
		return validationErrorResponse(result, c);
	}
};
