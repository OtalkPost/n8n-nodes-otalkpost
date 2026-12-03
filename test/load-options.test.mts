import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createServer, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join, resolve } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { promisify } from 'node:util';

const PACKAGE_ROOT = resolve(import.meta.dirname, '..');
const N8N_IMAGE = process.env.N8N_TEST_IMAGE ?? 'docker.n8n.io/n8nio/n8n:latest';
const API_KEY = 'test-api-key';
const CONTAINER = `trypost-n8n-load-options-${process.pid}`;
const OWNER = { email: 'owner@example.com', firstName: 'Test', lastName: 'Owner', password: 'TestPassw0rd!' };

const run = promisify(execFile);
const authorizations: Array<string | undefined> = [];

const respond = (response: ServerResponse, payload: unknown): void => {
	response.writeHead(200, { 'Content-Type': 'application/json' });
	response.end(JSON.stringify(payload));
};

const pageOf = (items: unknown[], currentPage: number) => ({
	data: [items[currentPage - 1]],
	meta: { current_page: currentPage, last_page: items.length, per_page: 1 },
});

const channels = [
	{ id: 'channel-x', display_name: 'TryPost', platform: 'x' },
	{ id: 'channel-bluesky', display_name: 'Acme', platform: 'bluesky' },
];
const labels = [
	{ id: 'label-launch', name: 'Launch' },
	{ id: 'label-blog', name: 'Blog' },
];

const sleep = async (milliseconds: number): Promise<void> =>
	await new Promise((done) => setTimeout(done, milliseconds));

describe('TryPost dropdowns in n8n', { timeout: 300_000 }, () => {
	let n8nUrl = '';
	let cookie = '';
	let credentialId = '';

	const server = createServer((request, response) => {
		const url = new URL(request.url ?? '/', 'http://localhost');
		const page = Number(url.searchParams.get('page') ?? '1');
		authorizations.push(request.headers.authorization);

		if (url.pathname === '/api/social-accounts') {
			return respond(response, pageOf(channels, page));
		}
		if (url.pathname === '/api/labels') {
			return respond(response, pageOf(labels, page));
		}
		response.writeHead(404).end();
	});

	const n8n = async (path: string, body: unknown): Promise<{ status: number; json: Record<string, unknown> }> => {
		const response = await fetch(`${n8nUrl}${path}`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Cookie: cookie },
			body: JSON.stringify(body),
		});
		const setCookie = response.headers.get('set-cookie');
		if (setCookie) {
			cookie = setCookie.split(';')[0];
		}
		return { status: response.status, json: (await response.json()) as Record<string, unknown> };
	};

	const options = async (nodeType: string, methodName: string) =>
		await n8n('/rest/dynamic-node-parameters/options', {
			nodeTypeAndVersion: { name: nodeType, version: 1 },
			path: 'parameters.channelId',
			methodName,
			currentNodeParameters: { resource: 'post', operation: 'create' },
			credentials: { trypostApi: { id: credentialId, name: 'TryPost test' } },
		});

	before(async () => {
		await new Promise<void>((done) => server.listen(0, '0.0.0.0', done));
		const { port } = server.address() as AddressInfo;

		await run('docker', [
			'run',
			'-d',
			'--name',
			CONTAINER,
			'-p',
			'127.0.0.1::5678',
			'--add-host=host.docker.internal:host-gateway',
			'-v',
			`${join(PACKAGE_ROOT, 'dist')}:/home/node/.n8n/custom/node_modules/@trypost/n8n-nodes-trypost/dist:ro`,
			'-v',
			`${join(PACKAGE_ROOT, 'package.json')}:/home/node/.n8n/custom/node_modules/@trypost/n8n-nodes-trypost/package.json:ro`,
			N8N_IMAGE,
		]);
		const { stdout } = await run('docker', ['port', CONTAINER, '5678']);
		n8nUrl = `http://${stdout.trim().split('\n')[0]}`;

		for (let attempt = 0; attempt < 90; attempt++) {
			const setup = await n8n('/rest/owner/setup', OWNER).catch(() => undefined);
			if (setup?.status === 200) {
				break;
			}
			await sleep(1000);
		}

		const credential = await n8n('/rest/credentials', {
			name: 'TryPost test',
			type: 'trypostApi',
			data: { apiKey: API_KEY, baseUrl: `http://host.docker.internal:${port}` },
		});
		credentialId = (credential.json.data as { id: string }).id;
	});

	after(async () => {
		server.close();
		await run('docker', ['rm', '-f', CONTAINER]).catch(() => undefined);
	});

	for (const nodeType of ['CUSTOM.trypost', 'CUSTOM.trypostTool']) {
		test(`lists every channel, sorted by name, in ${nodeType}`, async () => {
			const { json } = await options(nodeType, 'getChannels');

			assert.deepEqual(json.data, [
				{ name: 'Acme (bluesky)', value: 'channel-bluesky' },
				{ name: 'TryPost (x)', value: 'channel-x' },
			]);
		});

		test(`lists every label, sorted by name, in ${nodeType}`, async () => {
			const { json } = await options(nodeType, 'getLabels');

			assert.deepEqual(json.data, [
				{ name: 'Blog', value: 'label-blog' },
				{ name: 'Launch', value: 'label-launch' },
			]);
		});
	}

	test('signs every dropdown request with the API key', () => {
		assert.ok(authorizations.length > 0);
		for (const authorization of authorizations) {
			assert.equal(authorization, `Bearer ${API_KEY}`);
		}
	});
});
