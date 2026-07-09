import { execSync } from 'node:child_process';
import path from 'node:path';

const REPO_ROOT = path.resolve(__dirname, '../..');
const API_TAGS_URL = 'http://localhost:8080/api/tags';
const MAX_WAIT_MS = 90_000;

async function waitForBackend(): Promise<void> {
	const start = Date.now();
	while (Date.now() - start < MAX_WAIT_MS) {
		try {
			const response = await fetch(API_TAGS_URL);
			if (response.ok) return;
		} catch {
			// backend ainda subindo
		}
		await new Promise((resolve) => setTimeout(resolve, 1_000));
	}
	throw new Error(`Backend não respondeu em ${API_TAGS_URL} após restart`);
}

export default async function globalSetup(): Promise<void> {
	if (process.env.SKIP_BACKEND_RESET === '1') return;

	console.log('[global-setup] Reiniciando backend (docker compose restart backend)…');
	execSync('docker compose restart backend', { cwd: REPO_ROOT, stdio: 'inherit' });
	await waitForBackend();
	console.log('[global-setup] Backend pronto.');
}
