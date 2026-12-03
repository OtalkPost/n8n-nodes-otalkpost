import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { channelDescription } from './resources/channel';
import { mediaDescription } from './resources/media';
import { postDescription } from './resources/post';
import { getChannels, getLabels } from './shared/loadOptions';

export class Trypost implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'TryPost',
		name: 'trypost',
		icon: { light: 'file:trypost.svg', dark: 'file:trypost.dark.svg' },
		group: ['output'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Schedule and publish social media posts with TryPost',
		defaults: {
			name: 'TryPost',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'trypostApi', required: true }],
		requestDefaults: {
			baseURL: '={{ $credentials.baseUrl }}/api',
			ignoreHttpStatusErrors: true,
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Channel',
						value: 'channel',
					},
					{
						name: 'Media',
						value: 'media',
					},
					{
						name: 'Post',
						value: 'post',
					},
				],
				default: 'post',
			},
			...postDescription,
			...mediaDescription,
			...channelDescription,
		],
	};

	methods = {
		loadOptions: {
			getChannels,
			getLabels,
		},
	};
}
