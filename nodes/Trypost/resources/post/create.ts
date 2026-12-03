import type { INodeProperties } from 'n8n-workflow';
import {
	channelLoadOptions,
	contentTypeOptions,
	labelLoadOptions,
	mediaItemsExpression,
	mediaUrlValues,
	metaJsonExpression,
} from '../../shared/fields';

const showOnlyForPostCreate = {
	operation: ['create'],
	resource: ['post'],
};

export const postCreateDescription: INodeProperties[] = [
	{
		displayName: 'Channel Name or ID',
		name: 'channelId',
		type: 'options',
		typeOptions: channelLoadOptions,
		required: true,
		default: '',
		displayOptions: { show: showOnlyForPostCreate },
		description:
			'The connected social account to post on. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
		routing: {
			send: {
				type: 'body',
				property: 'social_account_id',
			},
		},
	},
	{
		displayName: 'Content',
		name: 'content',
		type: 'string',
		typeOptions: {
			rows: 4,
		},
		default: '',
		displayOptions: { show: showOnlyForPostCreate },
		description: 'Text of the post. It must fit the channel limit to be scheduled or published.',
		routing: {
			send: {
				type: 'body',
				property: 'content',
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
				description: 'Keep the post as a draft to edit in TryPost',
			},
			{
				name: 'Schedule',
				value: 'scheduled',
				description: 'Publish at a date and time, or in the channel queue',
			},
			{
				name: 'Publish Now',
				value: 'publishing',
				description: 'Publish the post right away',
			},
		],
		default: 'draft',
		displayOptions: { show: showOnlyForPostCreate },
		routing: {
			send: {
				type: 'body',
				property: 'status',
			},
		},
	},
	{
		displayName: 'Schedule Mode',
		name: 'scheduleMode',
		type: 'options',
		options: [
			{
				name: 'At a Date and Time',
				value: 'date',
			},
			{
				name: 'Add to Queue',
				value: 'queue',
				description: 'Use the posting times set for the channel in TryPost',
			},
		],
		default: 'date',
		displayOptions: {
			show: {
				...showOnlyForPostCreate,
				status: ['scheduled'],
			},
		},
	},
	{
		displayName: 'Scheduled At',
		name: 'scheduledAt',
		type: 'dateTime',
		required: true,
		default: '',
		displayOptions: {
			show: {
				...showOnlyForPostCreate,
				status: ['scheduled'],
				scheduleMode: ['date'],
			},
		},
		description: 'When to publish the post. It must be in the future.',
		routing: {
			send: {
				type: 'body',
				property: 'scheduled_at',
				value: '={{ DateTime.fromISO($value, { zone: $now.zoneName }).toUTC().toISO() }}',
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
				description: 'Take the first free posting time of the channel',
			},
			{
				name: 'Top of Queue',
				value: 'top',
				description: 'Take the first posting time and move the queued posts back',
			},
		],
		default: 'next',
		displayOptions: {
			show: {
				...showOnlyForPostCreate,
				status: ['scheduled'],
				scheduleMode: ['queue'],
			},
		},
		routing: {
			send: {
				type: 'body',
				property: 'queue',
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
		displayOptions: { show: showOnlyForPostCreate },
		description: 'Images, videos or PDFs to attach, in order',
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
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: showOnlyForPostCreate },
		options: [
			{
				displayName: 'Content Type',
				name: 'contentType',
				type: 'options',
				options: contentTypeOptions,
				default: 'x_post',
				description:
					'Post format. It must belong to the channel network. When omitted, TryPost picks it from the media.',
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
					'Labels of the workspace to add to the post. Choose from the list, or specify IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
				routing: {
					send: {
						type: 'body',
						property: 'label_ids',
					},
				},
			},
			{
				displayName: 'Network Settings (JSON)',
				name: 'meta',
				type: 'json',
				default: '{}',
				description:
					'Settings of the channel network, such as the TikTok privacy level or the Pinterest board. See the TryPost API reference for each network.',
				routing: {
					send: {
						type: 'body',
						property: 'meta',
						value: metaJsonExpression,
					},
				},
			},
		],
	},
];
