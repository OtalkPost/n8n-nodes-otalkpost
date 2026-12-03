import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class TrypostApi implements ICredentialType {
	name = 'trypostApi';

	displayName = 'TryPost API';

	icon: Icon = { light: 'file:trypost.svg', dark: 'file:trypost.dark.svg' };

	documentationUrl = 'https://github.com/trypostit/n8n-nodes-trypost?tab=readme-ov-file#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description: 'Create one in TryPost under Settings > Integrations > API',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			required: true,
			default: 'https://app.trypost.it',
			description: 'Change it only if you host TryPost yourself',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{ $credentials.baseUrl }}/api',
			url: '/workspace',
		},
	};
}
