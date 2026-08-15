import path from 'node:path';
import { expect, type Page, type TestInfo } from '@playwright/test';

export type TourDocs = 'tour-guiado' | 'tour-antissocial';

export async function waitForAuthenticatedShell(page: Page, username?: string): Promise<void> {
	await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
	if (username) {
		await expect(page.locator('nav')).toContainText(username);
	}
	await expect(page.getByText('Loading articles...')).not.toBeVisible({ timeout: 15_000 });
}

export async function waitForHomeFeedReady(page: Page): Promise<void> {
	await expect(page.getByText('Loading articles...')).not.toBeVisible();
}

export async function keyMoment(
	page: Page,
	testInfo: TestInfo,
	name: string,
	tour: TourDocs = 'tour-guiado',
) {
	const file = path.join(
		path.resolve(__dirname, `../../docs/${tour}/screenshots`),
		`${name}.png`,
	);
	await page.screenshot({ path: file, fullPage: true });
	await testInfo.attach(name, { path: file, contentType: 'image/png' });
}
