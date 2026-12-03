import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { chmodSync, mkdtempSync, writeFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { promisify } from 'node:util';

type RecordedRequest = {
	method: string;
	path: string;
	query: URLSearchParams;
	body: unknown;
	authorization: string | undefined;
};

type NodeItem = { json: Record<string, unknown> };

const PACKAGE_ROOT = resolve(import.meta.dirname, '..');
const N8N_IMAGE = process.env.N8N_TEST_IMAGE ?? 'docker.n8n.io/n8nio/n8n:latest';
const API_KEY = 'test-api-key';
const WORKFLOW_TIMEZONE = 'America/Sao_Paulo';
const POST_ID = '01a23c62-17a7-7172-bc8e-c8c1256bf1f3';
const X_CHANNEL = '019e1e4d-40fd-7094-a011-449fcbf77f08';
const BLUESKY_CHANNEL = '019df00d-0564-73f0-92bb-38bebfcb3a22';
const LABEL = '9c0d1e2f-3a4b-4c5d-8e6f-7a8b9c0d1e2f';
const NEXT_YEAR = new Date().getUTCFullYear() + 1;

const requests: RecordedRequest[] = [];
let baseUrl = '';
let output: Record<string, NodeItem[]> = {};

const post = (overrides: Record<string, unknown> = {}) => ({
	id: POST_ID,
	content: 'Hello from n8n',
	status: 'draft',
	media: [],
	...overrides,
});

const channel = (id: string, platform: string) => ({
	id,
	platform,
	display_name: 'TryPost',
	username: 'trypost',
});

const page = (path: string, data: unknown[], currentPage: number, lastPage: number, perPage: number) => ({
	data,
	links: {
		next: currentPage < lastPage ? `${baseUrl}/api${path}?page=${currentPage + 1}` : null,
	},
	meta: { current_page: currentPage, last_page: lastPage, per_page: perPage },
});

const respond = (response: ServerResponse, status: number, payload?: unknown): void => {
	if (payload === undefined) {
		response.writeHead(status).end();
		return;
	}
	response.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(payload));
};

const route = (request: RecordedRequest): [number, unknown?] => {
	const pageNumber = Number(request.query.get('page') ?? '1');
	const key = `${request.method} ${request.path}`;

	if (key === 'GET /api/social-accounts') {
		const channels = [channel(X_CHANNEL, 'x'), channel(BLUESKY_CHANNEL, 'bluesky')];
		return [200, page('/social-accounts', [channels[pageNumber - 1]], pageNumber, 2, 1)];
	}
	if (key === 'GET /api/posts') {
		const posts = [1, 2].map((index) => post({ id: `post-${pageNumber}-${index}` }));
		return [200, page('/posts', posts, pageNumber, 5, 2)];
	}
	if (key === 'POST /api/posts') {
		const body = request.body as Record<string, unknown>;
		if (body.content === 'too long') {
			return [422, { message: 'The content is too long for X.', errors: { content: ['The content is too long for X.'] } }];
		}
		return [201, post({ content: body.content, status: body.status })];
	}
	if (key === `GET /api/posts/${POST_ID}`) {
		return [200, post()];
	}
	if (key === `PUT /api/posts/${POST_ID}`) {
		return [200, post({ content: (request.body as Record<string, unknown>).content })];
	}
	if (key === `DELETE /api/posts/${POST_ID}`) {
		return [204];
	}
	if (key === `POST /api/posts/${POST_ID}/media/from-url`) {
		return [200, { post: post(), attached_count: 1, failed_urls: [], failures: [] }];
	}
	return [404, { message: `No route for ${key}` }];
};

const readBody = async (request: IncomingMessage): Promise<unknown> => {
	const chunks: Buffer[] = [];
	for await (const chunk of request) {
		chunks.push(chunk as Buffer);
	}
	const raw = Buffer.concat(chunks).toString();
	if (raw === '') {
		return undefined;
	}
	return JSON.parse(raw);
};

const trypostNode = (name: string, parameters: Record<string, unknown>, position: number) => ({
	id: name,
	name,
	type: 'CUSTOM.trypost',
	typeVersion: 1,
	position: [400, position * 120],
	parameters,
	credentials: { trypostApi: { id: 'trypost-test', name: 'TryPost test' } },
	onError: 'continueRegularOutput',
});

const testNodes = [
	trypostNode('Channels', { resource: 'channel', operation: 'getAll', returnAll: true }, 0),
	trypostNode(
		'Create draft',
		{
			resource: 'post',
			operation: 'create',
			channelId: X_CHANNEL,
			content: 'Hello from n8n',
			status: 'draft',
			media: {
				items: [
					{ url: 'https://example.com/a.jpg', alt: 'A cat' },
					{ url: 'https://example.com/b.mp4', alt: '' },
				],
			},
			additionalFields: {
				contentType: 'x_post',
				labelIds: [LABEL],
				meta: '{"reply_settings": "following"}',
			},
		},
		1,
	),
	trypostNode(
		'Schedule at date',
		{
			resource: 'post',
			operation: 'create',
			channelId: X_CHANNEL,
			content: 'Scheduled',
			status: 'scheduled',
			scheduleMode: 'date',
			scheduledAt: `${NEXT_YEAR}-01-15T10:00:00`,
		},
		2,
	),
	trypostNode(
		'Add to queue',
		{
			resource: 'post',
			operation: 'create',
			channelId: X_CHANNEL,
			content: 'Queued',
			status: 'scheduled',
			scheduleMode: 'queue',
			queuePosition: 'top',
		},
		3,
	),
	trypostNode(
		'Publish now',
		{ resource: 'post', operation: 'create', channelId: X_CHANNEL, content: 'Now', status: 'publishing' },
		4,
	),
	trypostNode(
		'Create rejected',
		{ resource: 'post', operation: 'create', channelId: X_CHANNEL, content: 'too long', status: 'publishing' },
		5,
	),
	trypostNode('Get post', { resource: 'post', operation: 'get', postId: POST_ID }, 6),
	trypostNode(
		'Update post',
		{
			resource: 'post',
			operation: 'update',
			postId: POST_ID,
			updateFields: { content: 'Updated', status: 'scheduled', queuePosition: 'next' },
		},
		7,
	),
	trypostNode('Delete post', { resource: 'post', operation: 'delete', postId: POST_ID }, 8),
	trypostNode(
		'Get posts',
		{
			resource: 'post',
			operation: 'getAll',
			returnAll: false,
			limit: 3,
			filters: { channelIds: [X_CHANNEL, BLUESKY_CHANNEL], labelIds: [LABEL], untagged: true },
		},
		9,
	),
	trypostNode(
		'Attach media',
		{
			resource: 'media',
			operation: 'attachFromUrl',
			postId: POST_ID,
			files: { items: [{ url: 'https://example.com/c.png', alt: 'Chart' }] },
		},
		10,
	),
];

const workflow = {
	id: 'trypost-node-test',
	name: 'TryPost node test',
	active: false,
	settings: { timezone: WORKFLOW_TIMEZONE },
	nodes: [
		{
			id: 'trigger',
			name: 'Start',
			type: 'n8n-nodes-base.manualTrigger',
			typeVersion: 1,
			position: [0, 0],
			parameters: {},
		},
		...testNodes,
	],
	connections: {
		Start: { main: [testNodes.map((node) => ({ node: node.name, type: 'main', index: 0 }))] },
	},
};

const runWorkflowInN8n = async (apiUrl: string): Promise<Record<string, NodeItem[]>> => {
	const workDir = mkdtempSync(join(tmpdir(), 'trypost-n8n-'));
	writeFileSync(join(workDir, 'workflow.json'), JSON.stringify([workflow]));
	writeFileSync(
		join(workDir, 'credentials.json'),
		JSON.stringify([
			{ id: 'trypost-test', name: 'TryPost test', type: 'trypostApi', data: { apiKey: API_KEY, baseUrl: apiUrl } },
		]),
	);
	chmodSync(workDir, 0o755);

	const { stdout } = await promisify(execFile)(
		'docker',
		[
			'run',
			'--rm',
			'--add-host=host.docker.internal:host-gateway',
			'-e',
			'N8N_ENCRYPTION_KEY=trypost-node-test',
			'-e',
			'N8N_ENV_FEAT_ENCRYPTION_KEY_ROTATION=false',
			'-v',
			`${join(PACKAGE_ROOT, 'dist')}:/home/node/.n8n/custom/node_modules/@trypost/n8n-nodes-trypost/dist:ro`,
			'-v',
			`${join(PACKAGE_ROOT, 'package.json')}:/home/node/.n8n/custom/node_modules/@trypost/n8n-nodes-trypost/package.json:ro`,
			'-v',
			`${workDir}:/work:ro`,
			'--entrypoint',
			'sh',
			N8N_IMAGE,
			'-c',
			'n8n import:credentials --input=/work/credentials.json && n8n import:workflow --input=/work/workflow.json && n8n execute --id=trypost-node-test --rawOutput',
		],
		{ encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
	).catch((error: { stdout?: string; stderr?: string }) => {
		throw new Error(`n8n failed:\n${(error.stdout ?? '').slice(-4000)}\n${(error.stderr ?? '').slice(-4000)}`);
	});

	const json = stdout.slice(stdout.search(/^\{$/m));
	const run = JSON.parse(json) as {
		data: { resultData: { runData: Record<string, Array<{ data: { main: NodeItem[][] } }>> } };
	};

	return Object.fromEntries(
		Object.entries(run.data.resultData.runData).map(([name, runs]) => [name, runs[0].data.main[0]]),
	);
};

const requestsTo = (method: string, path: string): RecordedRequest[] =>
	requests.filter((request) => request.method === method && request.path === path);

const bodyOfCreate = (content: string): Record<string, unknown> => {
	const match = requestsTo('POST', '/api/posts').find(
		(request) => (request.body as Record<string, unknown>).content === content,
	);
	assert.ok(match, `no create request with content "${content}"`);
	return match.body as Record<string, unknown>;
};

describe('TryPost node in n8n', { timeout: 300_000 }, () => {
	const server = createServer(async (request, response) => {
		const url = new URL(request.url ?? '/', 'http://localhost');
		const recorded: RecordedRequest = {
			method: request.method ?? 'GET',
			path: url.pathname,
			query: url.searchParams,
			body: await readBody(request),
			authorization: request.headers.authorization,
		};
		requests.push(recorded);
		const [status, payload] = route(recorded);
		respond(response, status, payload);
	});

	before(async () => {
		await new Promise<void>((done) => server.listen(0, '0.0.0.0', done));
		const { port } = server.address() as AddressInfo;
		baseUrl = `http://host.docker.internal:${port}`;
		output = await runWorkflowInN8n(baseUrl);
	});

	after(() => {
		server.close();
	});

	test('sends the API key as a bearer token on every request', () => {
		assert.ok(requests.length > 0);
		for (const request of requests) {
			assert.equal(request.authorization, `Bearer ${API_KEY}`);
		}
	});

	test('lists every channel across pages', () => {
		assert.deepEqual(
			requestsTo('GET', '/api/social-accounts').map((request) => request.query.get('page')),
			[null, '2'],
		);
		assert.deepEqual(
			output['Channels'].map((item) => item.json.id),
			[X_CHANNEL, BLUESKY_CHANNEL],
		);
	});

	test('creates a draft with media, alt text, labels, format and network settings', () => {
		assert.deepEqual(bodyOfCreate('Hello from n8n'), {
			social_account_id: X_CHANNEL,
			content: 'Hello from n8n',
			status: 'draft',
			media: [{ url: 'https://example.com/a.jpg', alt: 'A cat' }, { url: 'https://example.com/b.mp4' }],
			content_type: 'x_post',
			label_ids: [LABEL],
			meta: { reply_settings: 'following' },
		});
		assert.equal(output['Create draft'][0].json.id, POST_ID);
	});

	test('schedules at a date sent in UTC from the workflow time zone', () => {
		const body = bodyOfCreate('Scheduled');
		assert.equal(body.status, 'scheduled');
		assert.equal(body.scheduled_at, `${NEXT_YEAR}-01-15T13:00:00.000Z`);
		assert.equal(body.queue, undefined);
	});

	test('adds a post to the queue without a date', () => {
		const body = bodyOfCreate('Queued');
		assert.equal(body.status, 'scheduled');
		assert.equal(body.queue, 'top');
		assert.equal(body.scheduled_at, undefined);
	});

	test('publishes now without a date or queue', () => {
		const body = bodyOfCreate('Now');
		assert.equal(body.status, 'publishing');
		assert.equal(body.scheduled_at, undefined);
		assert.equal(body.queue, undefined);
		assert.deepEqual(body.media, []);
	});

	test('surfaces the API error message when TryPost refuses a post', () => {
		assert.equal(output['Create rejected'][0].json.error, 'The content is too long for X.');
	});

	test('gets a post by its ID', () => {
		assert.equal(requestsTo('GET', `/api/posts/${POST_ID}`).length, 1);
		assert.equal(output['Get post'][0].json.id, POST_ID);
	});

	test('updates only the fields that were set', () => {
		const [update] = requestsTo('PUT', `/api/posts/${POST_ID}`);
		assert.deepEqual(update.body, { content: 'Updated', status: 'scheduled', queue: 'next' });
	});

	test('deletes a post and reports it', () => {
		assert.equal(requestsTo('DELETE', `/api/posts/${POST_ID}`).length, 1);
		assert.deepEqual(output['Delete post'][0].json, { deleted: true });
	});

	test('keeps the filters on every page and stops at the limit', () => {
		const pages = requestsTo('GET', '/api/posts');
		assert.deepEqual(
			pages.map((request) => request.query.get('page')),
			[null, '2'],
		);
		for (const request of pages) {
			assert.equal(request.query.get('channels[0]'), X_CHANNEL);
			assert.equal(request.query.get('channels[1]'), BLUESKY_CHANNEL);
			assert.equal(request.query.get('labels[0]'), LABEL);
			assert.equal(request.query.get('untagged'), 'true');
		}
		assert.deepEqual(
			output['Get posts'].map((item) => item.json.id),
			['post-1-1', 'post-1-2', 'post-2-1'],
		);
	});

	test('attaches media from URLs to a post', () => {
		const [attach] = requestsTo('POST', `/api/posts/${POST_ID}/media/from-url`);
		assert.deepEqual(attach.body, { urls: [{ url: 'https://example.com/c.png', alt: 'Chart' }] });
		assert.equal(output['Attach media'][0].json.attached_count, 1);
	});
});
