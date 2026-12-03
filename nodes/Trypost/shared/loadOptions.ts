import type { IDataObject, ILoadOptionsFunctions, INodePropertyOptions } from 'n8n-workflow';

type ListResponse = {
	data: IDataObject[];
	meta?: { current_page: number; last_page: number };
};

const listAll = async (context: ILoadOptionsFunctions, path: string): Promise<IDataObject[]> => {
	const credentials = await context.getCredentials<{ baseUrl: string }>('trypostApi');
	const items: IDataObject[] = [];
	let page = 1;
	let lastPage = 1;

	do {
		const response = (await context.helpers.httpRequestWithAuthentication.call(context, 'trypostApi', {
			method: 'GET',
			url: `${credentials.baseUrl}/api${path}`,
			qs: { page },
			headers: { Accept: 'application/json' },
			json: true,
		})) as ListResponse;

		items.push(...response.data);
		lastPage = response.meta?.last_page ?? page;
		page++;
	} while (page <= lastPage);

	return items;
};

const byName = (first: INodePropertyOptions, second: INodePropertyOptions): number =>
	first.name.localeCompare(second.name);

export async function getChannels(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const channels = await listAll(this, '/social-accounts');

	return channels
		.map((channel) => ({
			name: `${channel.display_name} (${channel.platform})`,
			value: channel.id as string,
		}))
		.sort(byName);
}

export async function getLabels(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const labels = await listAll(this, '/labels');

	return labels.map((label) => ({ name: label.name as string, value: label.id as string })).sort(byName);
}
