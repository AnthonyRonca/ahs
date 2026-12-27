import { expect, type Locator, test } from "@playwright/test";
import { projects } from "../src/content/portfolio";

test.use({ contextOptions: { reducedMotion: "reduce" } });

async function expectPhoto(scene: Locator, file: string) {
  await expect(scene).toBeAttached();
  await expect
    .poll(() => scene.evaluate((el) => getComputedStyle(el, "::before").backgroundImage))
    .toContain(file);
}

test("the home and inquiry photos follow the homeowner’s selection", async ({ page }) => {
  await page.goto("/");
  const cover = page.locator("#our-work .pw-stills img");
  await expect(cover).toHaveAttribute("src", "/projects/06-01.webp");
  await expect(cover).toHaveAttribute("loading", "lazy");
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

test("the project picker opens a second kitchen and keeps it on reload", async ({ page }) => {
  await page.goto("/our-work?room=kitchen");
  const picker = page.getByRole("combobox", { name: "Choose a project" });
  await expect(picker.locator("option")).toHaveCount(15);
  await picker.selectOption({ label: "Four seats around one corner" });
  await expect(page).toHaveURL("/our-work?room=kitchen&project=white-kitchen");
  await page.reload();
  await expect(page.locator(".pw-lead h2")).toHaveText("Four seats around one corner");
  await expect(page.locator(".pw-stills img")).toHaveAttribute("src", "/projects/03a-06.webp");
  await page.getByRole("button", { name: "Next project" }).click();
  await expect(page.locator(".pw-lead h2")).toHaveText("Taking out the raised bar");
  await expect(page.locator(".pw-count")).toHaveText("01 of 03");
});

test("wide galleries keep the full shower and staircase clear of the title and navigation", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "Portrait screens keep the edge-to-edge cover.");
  await page.setViewportSize({ width: 1440, height: 822 });
  await page.goto("/our-work?project=tub-to-shower");
  const gallery = page.getByRole("region", { name: "Project gallery" });
  const image = gallery.locator(".pw-stills img");
  for (const room of ["Bathrooms", "Interiors"]) {
    await gallery.getByRole("button", { name: new RegExp(room) }).click();
    await expect(image).toHaveCSS("object-fit", "contain");
    await expect(image).toBeInViewport({ ratio: 1 });
    const bounds = await image.evaluate((img) => img.getBoundingClientRect().toJSON());
    const edge = (selector: string, side: "top" | "bottom" | "right") =>
      page.locator(selector).evaluate((el, key) => el.getBoundingClientRect()[key], side);
    expect(bounds.height).toBeGreaterThan(450);
    expect(bounds.top).toBeGreaterThanOrEqual(await edge("#mast", "bottom"));
    expect(bounds.bottom).toBeLessThanOrEqual(await edge(".pw-projects", "top"));
    expect(bounds.left).toBeGreaterThanOrEqual(await edge(".pw-lead h2", "right"));
  }
  await gallery.getByRole("button", { name: /Kitchens/ }).click();
  await expect(image).toHaveCSS("object-fit", "cover");
});

for (const project of projects) {
  test(`the ${project.id} tour shows its photos in order and wraps`, async ({ page }) => {
    await page.goto(`/our-work?room=${project.room}&project=${project.id}`);
    await expect(page.locator(".pw-lead h2")).toHaveText(project.title);
    await expect(page.locator(".pw-stills img")).toHaveAttribute(
      "src",
      project.shots[project.cover].src,
    );
    await page.getByRole("button", { name: "Step inside" }).click();
    await expect(page.locator(".pw-intro")).toHaveText(project.intro);
    const detail = page.locator(".pw-monitor img");
    for (const photo of project.shots) {
      await expect(detail).toHaveAttribute("src", photo.src);
      await expect(detail).toHaveAttribute("alt", photo.alt);
      await expect
        .poll(() => detail.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
      await expect(page.locator(".pw-copy p")).toHaveText(photo.text);
      await page.getByRole("button", { name: "Next detail" }).click();
    }
    await expect(detail).toHaveAttribute("src", project.shots[0].src);
  });
}
