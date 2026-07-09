import path from 'node:path';
import type { Page, TestInfo } from '@playwright/test';

export type TourDocs = 'tour-guiado' | 'tour-antissocial';

/** Max height of feed + sidebar below nav (avoids full-page Popular Tags scroll). */
const HOME_CONTENT_MAX_HEIGHT = 540;

async function attachScreenshot(
	page: Page,
	testInfo: TestInfo,
	name: string,
	tour: TourDocs,
	capture: () => Promise<void>,
) {
	const docsDir = path.resolve(__dirname, `../../docs/${tour}/screenshots`);
	const file = path.join(docsDir, `${name}.png`);
	await capture();
	await testInfo.attach(name, { path: file, contentType: 'image/png' });
}

export async function keyMoment(
	page: Page,
	testInfo: TestInfo,
	name: string,
	tour: TourDocs = 'tour-guiado',
) {
	await attachScreenshot(page, testInfo, name, tour, async () => {
		const file = path.join(
			path.resolve(__dirname, `../../docs/${tour}/screenshots`),
			`${name}.png`,
		);
		await page.screenshot({ path: file, fullPage: true });
	});
}

/** Home feed screenshots: nav + feed/sidebar, capped height like manual tour crops. */
export async function keyMomentHome(
	page: Page,
	testInfo: TestInfo,
	name: string,
	tour: TourDocs = 'tour-guiado',
) {
	await attachScreenshot(page, testInfo, name, tour, async () => {
		const file = path.join(
			path.resolve(__dirname, `../../docs/${tour}/screenshots`),
			`${name}.png`,
		);
		const nav = page.locator('nav');
		const container = page.locator('.home-page .container.page');
		await nav.waitFor({ state: 'visible' });
		await container.waitFor({ state: 'visible' });
		const navBox = await nav.boundingBox();
		const containerBox = await container.boundingBox();
		if (!navBox || !containerBox) {
			throw new Error('Home screenshot targets (nav + .home-page .container.page) not found');
		}
		const x = Math.min(navBox.x, containerBox.x);
		const right = Math.max(navBox.x + navBox.width, containerBox.x + containerBox.width);
		const contentHeight = Math.min(containerBox.height, HOME_CONTENT_MAX_HEIGHT);
		await page.screenshot({
			path: file,
			clip: {
				x,
				y: navBox.y,
				width: right - x,
				height: navBox.height + contentHeight,
			},
		});
	});
}
