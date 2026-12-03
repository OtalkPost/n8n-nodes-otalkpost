import type { INodeProperties } from 'n8n-workflow';
import {
	contentTypeOptions,
	labelLoadOptions,
	mediaItemsExpression,
	mediaUrlValues,
	metaJsonExpression,
} from '../../shared/fields';
import { postIdDescription } from './postId';

const showOnlyForPostUpdate = {
	operation: ['update'],
	resource: ['post'],
};

export const postUpdateDescription: INodeProperties[] = [
	postIdDescription('update'),
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: showOnlyForPostUpdate },
		options: [
			{
				displayName: 'Content',
				name: 'content',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				default: '',
				description: 'New text of the post',
				routing: {
					send: {
						type: 'body',
						property: 'content',
					},
				},
			},
			{
				displayName: 'Content Type',
				name: 'contentType',
				type: 'options',
				options: contentTypeOptions,
				default: 'x_post',
				description: 'New post format. It must belong to the channel network.',
				routing: {
					send: {
						type: 'body',
						property: 'content_type',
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
					'Labels of the post, replacing the current ones. Choose from the list, or specify IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
				routing: {
					send: {
						type: 'body',
						property: 'label_ids',
					},
				},
			},
			{
				displayName: 'Media',
				name: 'media',
				type: 'fixedCollection',
				typeOptions: {
					multipleValues: true,
				},
				placeholder: 'Add Media',
				default: {},
				description: 'Media that replaces the current media of the post, in order',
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
						property: 'media',
						value: mediaItemsExpression,
					},
				},
			},
			{
				displayName: 'Network Settings (JSON)',
				name: 'meta',
				type: 'json',
				default: '{}',
				description:
					'Settings of the channel network, merged with the current ones. Send null for a key to clear it.',
				routing: {
					send: {
						type: 'body',
						property: 'meta',
						value: metaJsonExpression,
					},
				},
			},
			{
				displayName: 'Queue Position',
				name: 'queuePosition',
				type: 'options',
				options: [
					{
						name: 'Next Free Slot',
						value: 'next',
					},
					{
						name: 'Top of Queue',
						value: 'top',
					},
				],
				default: 'next',
				description: 'Put the post in the channel queue. Use it with the Schedule status.',
				routing: {
					send: {
						type: 'body',
						property: 'queue',
					},
				},
			},
			{
				displayName: 'Scheduled At',
				name: 'scheduledAt',
				type: 'dateTime',
				default: '',
				description: 'When to publish the post. Use it with the Schedule status.',
				routing: {
					send: {
						type: 'body',
						property: 'scheduled_at',
						value: '={{ DateTime.fromISO($value, { zone: $now.zoneName }).toUTC().toISO() }}',
					},
				},
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{
						name: 'Draft',
						value: 'draft',
					},
					{
						name: 'Schedule',
						value: 'scheduled',
					},
					{
						name: 'Publish Now',
						value: 'publishing',
					},
				],
				default: 'draft',
				routing: {
					send: {
						type: 'body',
						property: 'status',
					},
				},
			},
		],
	},
];
