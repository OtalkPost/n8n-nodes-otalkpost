import {
	NodeApiError,
	type IExecuteSingleFunctions,
	type IN8nHttpFullResponse,
	type INodeExecutionData,
	type JsonObject,
} from 'n8n-workflow';

type TryPostErrorBody = {
	message?: string;
	errors?: Record<string, string[]>;
};

const validationDetails = (body: TryPostErrorBody): string | undefined => {
	if (!body.errors) {
		return undefined;
	}

	return Object.values(body.errors).flat().join(' ');
};

export async function throwTryPostApiError(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	if (response.statusCode < 400) {
		return items;
	}

	const body = (response.body ?? {}) as TryPostErrorBody;

	throw new NodeApiError(this.getNode(), body as JsonObject, {
		message: body.message ?? `TryPost answered with status ${response.statusCode}`,
		description: validationDetails(body),
		httpCode: String(response.statusCode),
	});
}
