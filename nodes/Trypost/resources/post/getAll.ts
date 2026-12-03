import type { INodeProperties } from 'n8n-workflow';
import { channelLoadOptions, labelLoadOptions } from '../../shared/fields';
import { returnAllAndLimit } from '../../shared/pagination';

const showOnlyForPostGetMany = {
	operation: ['getAll'],
	resource: ['post'],
};

export const postGetManyDescription: INodeProperties[] = [
	...returnAllAndLimit(showOnlyForPostGetMany),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: showOnlyForPostGetMany },
		options: [
			{
				displayName: 'Channel Names or IDs',
				name: 'channelIds',
				type: 'multiOptions',
				typeOptions: channelLoadOptions,
				default: [],
				description:
					'Only posts on these channels. Choose from the list, or specify IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
				routing: {
					send: {
						type: 'query',
						property: 'channels',
					},
				},
			},
			{
				displayName: 'Label Names or IDs',
				name: 'labelIds',
				type: 'multiOptions',
				typeOptions: labelLoadOptions,
				default: [],
				description:
					'Only posts with any of these labels. Choose from the list, or specify IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
				routing: {
					send: {
						type: 'query',
						property: 'labels',
					},
				},
			},
			{
				displayName: 'Without Labels',
				name: 'untagged',
				type: 'boolean',
				default: false,
				description: 'Whether to return only posts without labels',
				routing: {
					send: {
						type: 'query',
						property: 'untagged',
					},
				},
			},
		],
	},
];
