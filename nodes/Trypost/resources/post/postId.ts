import type { INodeProperties } from 'n8n-workflow';

export const postIdDescription = (operation: string): INodeProperties => ({
	displayName: 'Post ID',
	name: 'postId',
	type: 'string',
	required: true,
	default: '',
	displayOptions: {
		show: {
			operation: [operation],
			resource: ['post'],
		},
	},
	description: 'ID of the post',
});
