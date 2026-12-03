import type { IDisplayOptions, INodeProperties, INodePropertyRouting } from 'n8n-workflow';
import { throwTryPostApiError } from './errors';

export const paginatedListRouting = (url: string): INodePropertyRouting => ({
	request: {
		method: 'GET',
		url,
	},
	send: {
		paginate: true,
	},
	operations: {
		pagination: {
			type: 'generic',
			properties: {
				continue:
					'={{ $response.body.meta.current_page < $response.body.meta.last_page && ($parameter.returnAll || $response.body.meta.current_page * $response.body.meta.per_page < $parameter.limit) }}',
				request: {
					url: '={{ $response.body ? $response.body.links.next : $request.url }}',
				},
			},
		},
	},
	output: {
		postReceive: [
			throwTryPostApiError,
			{
				type: 'rootProperty',
				properties: {
					property: 'data',
				},
			},
		],
	},
});

export const returnAllAndLimit = (show: IDisplayOptions['show']): INodeProperties[] => [
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		displayOptions: { show },
		default: false,
		description: 'Whether to return all results or only up to a given limit',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		displayOptions: {
			show: {
				...show,
				returnAll: [false],
			},
		},
		typeOptions: {
			minValue: 1,
		},
		default: 50,
		description: 'Max number of results to return',
		routing: {
			output: {
				maxResults: '={{$value}}',
			},
		},
	},
];
