import type { INodeProperties } from 'n8n-workflow';
import { throwTryPostApiError } from '../../shared/errors';
import { mediaItemsExpression, mediaUrlValues } from '../../shared/fields';

const showOnlyForMedia = {
	resource: ['media'],
};

const showOnlyForMediaAttach = {
	...showOnlyForMedia,
	operation: ['attachFromUrl'],
};

export const mediaDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: showOnlyForMedia,
		},
		options: [
			{
				name: 'Attach From URL',
				value: 'attachFromUrl',
				action: 'Attach media from a URL',
				description: 'Download files from public URLs and add them to a post',
				routing: {
					request: {
						method: 'POST',
						url: '=/posts/{{ toPathSegment($parameter.postId) }}/media/from-url',
					},
					output: {
						postReceive: [throwTryPostApiError],
					},
				},
			},
		],
		default: 'attachFromUrl',
	},
	{
		displayName: 'Post ID',
		name: 'postId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: { show: showOnlyForMediaAttach },
		description: 'ID of the post to add the media to',
	},
	{
		displayName: 'Files',
		name: 'files',
		type: 'fixedCollection',
		typeOptions: {
			multipleValues: true,
		},
		required: true,
		placeholder: 'Add File',
		default: {},
		displayOptions: { show: showOnlyForMediaAttach },
		description: 'Up to 10 files, added after the current media of the post',
		options: [
			{
				displayName: 'Items',
				name: 'items',
				values: mediaUrlValues,
			},
		],
		routing: {
			send: {
				type: 'body',
				property: 'urls',
				value: mediaItemsExpression,
			},
		},
	},
];
