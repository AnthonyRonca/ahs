import { expect, type Locator, test } from "@playwright/test";

test.use({ contextOptions: { reducedMotion: "reduce" } });

async function expectPhoto(scene: Locator, file: string) {
  await expect(scene).toBeAttached();
  await expect
    .poll(() => scene.evaluate((el) => getComputedStyle(el, "::before").backgroundImage))
    .toContain(file);
}

test("the home and inquiry photos follow the homeowner’s selection", async ({ page }) => {
  await page.goto("/");
  await expectPhoto(page.locator("#invitation .scene"), "/projects/16-05.webp");
  const stages = page.locator("#project img");
  await expect(stages).toHaveCount(3);
  for (const [index, name] of ["04-paneling", "06-lower-flight", "07-rails"].entries()) {
    const stage = stages.nth(index);
    await stage.scrollIntoViewIfNeeded();
    await expect(stage).toHaveAttribute("src", `/grand-staircase/gallery/${name}.webp`);
    await expect.poll(() => stage.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1200);
  }
  await page.goto("/get-started");
  const panel = page.locator("main aside > .scene");
  await expectPhoto(panel, "/projects/16-05.webp");
  await page.getByRole("button", { name: "Something else", exact: true }).click();
  await expectPhoto(panel, "/projects/05-04.webp");
});

test("the desktop menu shows a project and a fireplace for the two overview links", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "The phone menu has no image panel.");
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const preview = nav.locator(".menu-frames .scene.selected");
  await nav.getByRole("link", { name: "Our Work", exact: true }).focus();
  await expectPhoto(preview, "/projects/06-01.webp");
  await nav.getByRole("button", { name: "Services", exact: true }).focus();
  await expectPhoto(preview, "/projects/04-04.webp");
});

test("Meet Jose keeps the grinder hero and family dinner story", async ({ page }) => {
  await page.goto("/meet-jose");
  await expectPhoto(page.locator(".pj-hero .scene"), "/meet-jose/grinder-");
  const family = page.locator(".pj-story .scene");
  await expectPhoto(family, "/frames.webp");
  await expect(family).toHaveAccessibleName("A family sharing dinner across a kitchen island");
  await page.getByRole("button", { name: "Hear from Jose" }).click();
  const dialog = page.getByRole("dialog");
  const current = dialog.locator(".scene.active");
  await expectPhoto(current, "/meet-jose/grinder-");
  for (const id of ["03a-01", "03a-06", "03a-05"]) {
    await dialog.getByRole("button", { name: "Next frame" }).click();
    await expectPhoto(current, `/projects/${id}.webp`);
  }
});

const tours = {
  kitchen: ["03a-01", "03a-03", "03a-05"],
  bathroom: ["12-07", "12-03"],
  interior: ["03c-07", "03c-09"],
  outdoor: ["01-03", "01-09"],
};

for (const [room, photos] of Object.entries(tours)) {
  test(`the ${room} tour cycles through distinct photos and returns to the start`, async ({
    page,
  }) => {
    await page.goto(`/our-work?room=${room}`);
    await expectPhoto(page.locator(".pw-stills .pw-on"), `/images/services/${room}-`);
    await page.getByRole("button", { name: "Step inside" }).click();
    const detail = page.locator(".pw-monitor .pw-shot");
    for (const id of photos) {
      await expectPhoto(detail, `/projects/${id}.webp`);
      await page.getByRole("button", { name: "Next detail" }).click();
    }
    await expectPhoto(detail, `/projects/${photos[0]}.webp`);
  });
}
