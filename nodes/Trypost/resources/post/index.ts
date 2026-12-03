import type { INodeProperties } from 'n8n-workflow';
import { throwTryPostApiError } from '../../shared/errors';
import { paginatedListRouting } from '../../shared/pagination';
import { postCreateDescription } from './create';
import { postGetManyDescription } from './getAll';
import { postIdDescription } from './postId';
import { postUpdateDescription } from './update';

const showOnlyForPosts = {
	resource: ['post'],
};

const postUrl = '=/posts/{{ toPathSegment($parameter.postId) }}';

export const postDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: showOnlyForPosts,
		},
		options: [
			{
				name: 'Create',
				value: 'create',
				action: 'Create a post',
				description: 'Create a draft, scheduled or published post on one channel',
				routing: {
					request: {
						method: 'POST',
						url: '/posts',
					},
					output: {
						postReceive: [throwTryPostApiError],
					},
				},
			},
			{
				name: 'Delete',
				value: 'delete',
				action: 'Delete a post',
				description: 'Delete a post',
				routing: {
					request: {
						method: 'DELETE',
						url: postUrl,
					},
					output: {
						postReceive: [
							throwTryPostApiError,
							{
								type: 'set',
								properties: {
									value: '={{ { "deleted": true } }}',
								},
							},
						],
					},
				},
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get a post',
				description: 'Get a post',
				routing: {
					request: {
						method: 'GET',
						url: postUrl,
					},
					output: {
						postReceive: [throwTryPostApiError],
					},
				},
			},
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many posts',
				description: 'Get many posts of the workspace',
				routing: paginatedListRouting('/posts'),
			},
			{
				name: 'Update',
				value: 'update',
				action: 'Update a post',
				description: 'Update a post',
				routing: {
					request: {
						method: 'PUT',
						url: postUrl,
					},
					output: {
						postReceive: [throwTryPostApiError],
					},
				},
			},
		],
		default: 'create',
	},
	...postCreateDescription,
	postIdDescription('get'),
	postIdDescription('delete'),
	...postUpdateDescription,
	...postGetManyDescription,
];
