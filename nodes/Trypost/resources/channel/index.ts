import type { INodeProperties } from 'n8n-workflow';
import { paginatedListRouting, returnAllAndLimit } from '../../shared/pagination';

const showOnlyForChannels = {
	resource: ['channel'],
};

export const channelDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: showOnlyForChannels,
		},
		options: [
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many channels',
				description: 'Get the social accounts connected to the workspace',
				routing: paginatedListRouting('/social-accounts'),
			},
		],
		default: 'getAll',
	},
	...returnAllAndLimit({ ...showOnlyForChannels, operation: ['getAll'] }),
];
