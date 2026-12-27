import { expect, type Page, test } from "@playwright/test";

test.use({ contextOptions: { reducedMotion: "reduce" } });

async function checkWordmark(page: Page) {
  await expect(page.locator("#mast .mast-inner")).toHaveCSS("background-color", "rgb(28, 28, 28)");
  const mark = page.locator("#mast .brand img");
  await expect(mark).toHaveAttribute("src", /AHS-Two-Line-Transparent\.svg$/);
  await expect
    .poll(() =>
      mark.evaluate((img) => {
        const box = img.getBoundingClientRect();
        const bar = document.querySelector(".mast-inner")?.getBoundingClientRect();
        const action = document.querySelector(".mast-action")?.getBoundingClientRect();
        const menu = document.querySelector(".nav-switch")?.getBoundingClientRect();
        return (
          img instanceof HTMLImageElement &&
          img.naturalWidth > 0 &&
          bar &&
          menu &&
          box.top >= bar.top &&
          box.bottom <= bar.bottom &&
          box.left > menu.right &&
          (action?.width ? box.right < action.left : Math.abs(box.left + box.right - bar.width) < 2)
        );
      }),
    )
    .toBe(true);
}

async function checkHero(page: Page) {
  const hero = page.locator("main [data-hero]");
  await expect(hero).toBeInViewport();
  await expect
    .poll(() => hero.evaluate((e) => Math.round(e.getBoundingClientRect().height)))
    .toBe(page.viewportSize()?.height);
  await expect(page.locator("#mast")).toHaveClass(/over/);
  await checkWordmark(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

test("the mast shrinks on scroll and keeps Get Started in view", async ({ page }) => {
  await page.goto("/");
  await checkHero(page);
  const mobile = (page.viewportSize()?.width ?? 0) <= 760;
  const bar = page.locator("#mast .mast-inner");
  const fullHeight = await bar.evaluate((el) => getComputedStyle(el).height);
  const action = bar.locator(".mast-action");
  const heroAction = page.locator("#opening .hero-inquiry");
  const compactHeight = mobile ? "56px" : "64px";

  await page.evaluate(() => window.scrollTo({ top: 64, behavior: "instant" }));
  await expect(bar).toHaveCSS("height", compactHeight);
  await expect(page.locator("#mast")).toHaveClass(/over/);
  await expect(action).toHaveAccessibleName("Get Started");
  await expect(action).toBeInViewport({ ratio: 1 });
  await expect(heroAction).toBeHidden();
  await checkWordmark(page);

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(bar).toHaveCSS("height", fullHeight);
  await expect(mobile ? heroAction : action).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "Scroll to our services" }).click();
  await expect(page.locator("#mast")).not.toHaveClass(/over/);
  await expect(bar).toHaveCSS("height", compactHeight);
  await expect(action).toBeInViewport({ ratio: 1 });
  await action.click();
  await expect(page).toHaveURL("/get-started");
});

test("desktop photo and text sections share the viewport center", async ({ page, isMobile }) => {
  test.skip(isMobile, "Phone layouts stack the panels.");
  for (const [path, panels] of [
    ["/", ["#services .svc-photos", ".neighborhood"]],
    ["/services", ["#services .svc-photos", "#svc-explorer .svc-photos"]],
    ["/our-work", [".pw-caption"]],
    ["/meet-jose", [".pj-lead", ".pj-story .scene", ".pj-topics"]],
  ] as const) {
    await page.goto(path);
    for (const panel of panels) {
      const offset = await page.locator(panel).evaluate((el) => {
        return el.getBoundingClientRect().left - document.documentElement.clientWidth / 2;
      });
      expect(Math.abs(offset), `${path} ${panel}`).toBeLessThan(1);
    }
  }
});

test("home, comparison and neighborhood stories are interactive with reduced motion", async ({
  page,
}) => {
  await page.goto("/");
  await checkHero(page);
  await expect(page.locator("#opening")).not.toContainText("Good work gets around.");
  await expect(page.locator("#opening .current img")).toHaveCSS("animation-name", "none");
  await expect(page.getByRole("heading", { name: /What.s worth keeping/i })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Look a little closer/i })).toHaveCount(0);
  await page.getByRole("button", { name: "Play motion" }).click();
  await page.getByRole("button", { name: "Pause motion" }).click();
  await page.getByRole("button", { name: "Scroll to our services" }).click();
  await expect(page.locator("#services")).toBeFocused();
  await expect(page.locator("#svc-index-heading")).toBeInViewport();
  await expect(page.locator("#mast")).not.toHaveClass(/over/);
  await checkWordmark(page);
  const slider = page.getByRole("slider");
  const initialSplit = (page.viewportSize()?.width ?? 0) <= 700 ? 32 : 34;
  await expect(slider).toHaveValue(String(initialSplit));
  await slider.press("ArrowRight");
  await expect(slider).toHaveValue(String(initialSplit + 1));
  const stories = page.locator("#services + #neighbors");
  await expect(stories).toHaveCSS("background-color", "rgb(236, 220, 196)");
  const story = stories.locator("blockquote");
  await expect(story).toHaveCSS("color", "rgb(28, 28, 28)");
  const initial = await story.innerText();
  await page.getByRole("button", { name: "Next story" }).click();
  await expect(story).not.toHaveText(initial);
  await page.locator(".neighborhood button").first().click();
  await expect(story).toHaveText(initial);
  const footerLogo = page.locator("#base img");
  await expect(footerLogo).toHaveAttribute("src", "/brand/06-Light.svg");
  await expect(footerLogo).toHaveCSS("background-image", "none");
  await page.locator("#base").getByRole("button", { name: "Privacy" }).click();
  await expect(page.getByRole("dialog")).toContainText("fictional information");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("the staircase reveal keeps both layers fixed and opens the full remodel", async ({ page }) => {
  await page.goto("/#compare");
  const section = page.locator("#compare");
  await expect(section).toHaveCSS("background-color", "rgb(28, 28, 28)");
  await expect(section.locator("h2")).toHaveCSS("color", "rgb(236, 220, 196)");
  await expect(section.locator(".divider span")).toHaveCSS("color", "rgb(28, 28, 28)");
  const slider = section.getByRole("slider", { name: /staircase and living area/ });
  const frame = section.locator(".comparison");
  await frame.scrollIntoViewIfNeeded();
  const variant = (page.viewportSize()?.width ?? 0) <= 700 ? "mobile" : "desktop";
  for (const phase of ["before", "after"]) {
    const image = frame.locator(`.${phase} img`);
    await expect
      .poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth && el.currentSrc))
      .toContain(`/grand-staircase/staircase-${phase}-${variant}.webp`);
  }
  const before = frame.locator("picture.before");
  const after = frame.locator("picture.after");
  const clips = new Set<string>();
  for (const [key, value] of [
    ["Home", "0"],
    ["End", "100"],
  ]) {
    await slider.press(key);
    await expect(slider).toHaveValue(value);
    await expect(slider).toHaveAttribute(
      "aria-valuetext",
      `${value}% before, ${100 - Number(value)}% after`,
    );
    await expect(before).toHaveCSS("clip-path", /inset/);
    clips.add(await before.evaluate((el) => getComputedStyle(el).clipPath));
    expect(await before.boundingBox()).toEqual(await frame.boundingBox());
    expect(await after.boundingBox()).toEqual(await frame.boundingBox());
  }
  expect(clips.size).toBe(2);
  const trigger = section.getByRole("button", { name: "See the full remodel" });
  await trigger.click();
  const gallery = page.getByRole("dialog", { name: "Grand staircase" });
  await expect(gallery.getByRole("heading", { name: "The original entry" })).toBeVisible();
  await gallery.getByRole("button", { name: "Previous photo" }).click();
  await expect(
    gallery.getByRole("heading", { name: "The staircase and living area" }),
  ).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(gallery.getByRole("heading", { name: "The original entry" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("touch previews a service before opening its details", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto("/");
  const list = page.locator("#services");
  const bath = list.getByRole("button", { name: "Bathroom renovations" });
  const kitchen = list.getByRole("button", { name: "Kitchen renovations" });
  await expect(kitchen).toHaveAttribute("aria-expanded", "true");
  await bath.tap();
  await expect(kitchen).toHaveAttribute("aria-expanded", "false");
  await expect(bath).toHaveAttribute("aria-expanded", "true");
  await bath.tap();
  await expect(list.getByRole("link")).toHaveCount(0);
  await bath.tap();
  await expect(list.locator(".bathroom")).toHaveCSS("opacity", "1");
  await list.getByRole("link", { name: "Explore bathroom renovations" }).tap();
  await expect(page).toHaveURL("/services?room=bathroom#svc-explorer");
});

test("Follow the build opens the staircase story and links back to the reveal", async ({ page }) => {
  await page.goto("/");
  const project = page.locator("main > #project");
  await expect(project).toHaveCSS("background-color", "rgb(28, 28, 28)");
  await expect(project.locator(".project-caption")).toHaveCSS("background-color", "rgb(28, 28, 28)");
  await expect(project.getByRole("heading")).toHaveCSS("color", "rgb(236, 220, 196)");
  await expect(project.getByRole("heading")).toHaveText("Rebuilding the staircase.");
  await expect(page.locator("#neighbors + #compare h2")).toHaveText("Before & after");
  await project.getByRole("link", { name: "Follow the build" }).click();
  await expect(page).toHaveURL("/blog/grand-staircase");
  const post = page.getByRole("article");
  await expect(post.getByRole("heading", { level: 1 })).toHaveText("Rebuilding the grand staircase.");
  await expect(post.getByRole("img")).toHaveCount(9);
  await expect(post.getByRole("link", { name: "Tell us about your project" })).toHaveAttribute(
    "href",
    "/get-started?room=interior",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await post.getByRole("link", { name: "Compare before and after" }).click();
  await expect(page).toHaveURL("/#compare");
  await expect(page.getByRole("slider", { name: /staircase/ })).toBeInViewport();
});

test("the homepage has the requested story, comparison, and build order", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main [data-hero]")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByText("What are you looking to improve?")).toHaveCount(0);
  await expect(page.locator("#our-work")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Three seats at the counter" })).toHaveCount(0);
  await expect(page.locator("#opening + #services + #neighbors")).toHaveCount(1);
  await expect(page.locator("#neighbors + #compare h2")).toHaveText("Before & after");
  await expect(page.locator("#compare + #project h2")).toHaveText("Rebuilding the staircase.");
});

test("Get Started opens the room question before the project scope", async ({ page }) => {
  await page.goto("/");
  const mobile = (page.viewportSize()?.width ?? 0) <= 760;
  const action = page.locator(mobile ? "#opening .hero-inquiry" : "#mast .mast-action");
  await expect(action).toHaveAccessibleName("Get Started");
  await action.click();
  await expect(page).toHaveURL("/get-started");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "What are you looking to improve?",
  );
  await page.getByRole("button", { name: "Bathroom", exact: true }).click();
  await expect(page.getByRole("button", { name: "Redo the entire space" })).toBeVisible();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByRole("button", { name: "Bathroom", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("menu and Jose’s introduction restore keyboard focus", async ({ page }) => {
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open menu" });
  await menu.click();
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(nav).toBeVisible();
  await checkWordmark(page);
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await nav.getByRole("link", { name: "Meet Jose" }).click();
  await expect(page).toHaveURL("/meet-jose");
  await checkHero(page);
  await expect(nav).toBeHidden();
  const hear = page.getByRole("button", { name: "Hear from Jose" });
  await hear.click();
  const film = page.getByRole("dialog");
  await film.getByRole("button", { name: "Next frame" }).click();
  await expect(film).toContainText(/02\s*\//);
  await page.keyboard.press("Escape");
  await expect(hear).toBeFocused();
  await page.getByText("Can you price it from a photo?").click();
  await expect(page.getByText(/I’ll still need to visit/)).toBeVisible();
  await page.locator("main").getByRole("link", { name: "Get Started", exact: true }).click();
  await expect(page).toHaveURL("/get-started");
  await checkWordmark(page);
  await page.getByRole("button", { name: "Close questionnaire" }).click();
  await expect(page).toHaveURL("/meet-jose");
});

test("the Services submenu previews each room and returns focus on Escape", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open menu" });
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const services = nav.getByRole("button", { name: "Services", exact: true });
  const kitchen = nav.getByRole("link", { name: /Kitchen renovations/ });
  await menu.click();
  await expect(services).toHaveAttribute("aria-expanded", "false");
  await expect(kitchen).toBeHidden();
  await services.click();
  await expect(services).toHaveAttribute("aria-expanded", "true");
  await expect(nav.getByRole("link", { name: /All services/i })).toHaveAttribute(
    "href",
    "/services",
  );
  await expect(nav.getByText("Featured", { exact: true })).toBeVisible();
  await expect(kitchen).toContainText("Featured");
  const preview = nav.locator(".menu-frames .scene.selected");
  for (const [name, room] of [
    ["Kitchen renovations", "kitchen"],
    ["Bathroom renovations", "bathroom"],
    ["Interior remodeling", "interior"],
    ["Outdoor kitchens", "outdoor"],
  ]) {
    const link = nav.getByRole("link", { name });
    await expect(link).toHaveAttribute("href", `/services?room=${room}#svc-explorer`);
    if (!isMobile) {
      await link.hover();
      await expect(preview).toContainClass(room);
      await expect(preview).toHaveCSS("opacity", "1");
    }
  }
  await kitchen.focus();
  if (!isMobile) await expect(preview).toContainClass("kitchen");
  await page.keyboard.press("Escape");
  await expect(services).toBeFocused();
  await expect(services).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
});

test("the menu opens a room and can reselect it after a floor plan change", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  async function expandServices() {
    await page.getByRole("button", { name: "Open menu" }).click();
    const services = nav.getByRole("button", { name: "Services", exact: true });
    if (isMobile) await services.tap();
    else await services.click();
  }
  async function openKitchen() {
    await expandServices();
    const kitchen = nav.getByRole("link", { name: /Kitchen renovations/ });
    if (isMobile) await kitchen.tap();
    else await kitchen.click();
    await expect(nav).toBeHidden();
    await expect(page).toHaveURL("/services?room=kitchen#svc-explorer");
    await expect(page.locator("#svc-heading")).toBeInViewport();
    await expect(page.locator("#svc-detail")).toContainText("Kitchen renovations");
  }
  await openKitchen();
  const detail = page.locator("#svc-detail");
  await page.getByRole("button", { name: "2. Bathroom renovations" }).click();
  await expect(detail).toContainText("Bathroom renovations");
  await openKitchen();
  await page.locator("#base").scrollIntoViewIfNeeded();
  await openKitchen();
  await expandServices();
  await nav.getByRole("link", { name: /All services/i }).click();
  await expect(page).toHaveURL("/services");
  await expect(page.locator("#svc-index-heading")).toBeInViewport();
});

test("a room follows the homeowner from services to the gallery and into the questionnaire", async ({
  page,
  isMobile,
}) => {
  await page.goto("/services");
  await checkHero(page);
  await page.getByRole("button", { name: "Bathroom renovations", exact: true }).click();
  const room = page.locator("#svc-detail");
  await expect(room).toContainText("Bathroom renovations");
  await page.getByRole("button", { name: "4. Outdoor kitchens" }).click();
  await expect(room).toContainText("Outdoor kitchens");
  await page.getByRole("link", { name: "See our work" }).click();
  await expect(page).toHaveURL("/our-work?room=outdoor");
  await checkHero(page);
  await expect(page.locator(".pw-lead")).toContainText("From framing to finished grill");
  if (!isMobile) {
    const kitchens = page.getByRole("button", { name: "01 Kitchens" });
    await kitchens.dispatchEvent("pointerover", { pointerType: "mouse" });
    await expect(page.locator(".pw-lead")).toContainText("From framing to finished grill");
    await kitchens.hover();
    await expect(page.locator(".pw-lead")).toContainText("Three seats at the counter");
    await page.mouse.move(0, 0);
    await expect(page.locator(".pw-lead")).toContainText("From framing to finished grill");
  }
  await page.getByRole("button", { name: "Next project" }).click();
  await expect(page.locator(".pw-lead")).toContainText("Three seats at the counter");
  await page.getByRole("button", { name: "Step inside" }).click();
  await page.getByRole("button", { name: "Next detail" }).click();
  await expect(page.locator(".pw-count")).toContainText("02 of");
  await page.getByRole("link", { name: "Explore services" }).click();
  await expect(page).toHaveURL("/services?room=kitchen#svc-explorer");
  await expect(page.locator("#svc-heading")).toBeInViewport();
  await expect(room).toContainText("Kitchen renovations");
  await page
    .locator(".svc-actions")
    .getByRole("link", { name: "Get Started", exact: true })
    .click();
  await expect(page).toHaveURL("/get-started");
  const kitchen = page.getByRole("button", { name: "Kitchen", exact: true });
  await expect(kitchen).toHaveAttribute("aria-pressed", "true");
  await kitchen.click();
  await expect(page.getByRole("button", { name: "Redo the entire space" })).toBeVisible();
});

test("a direct inquiry can close a dialog without leaving the form", async ({ page }) => {
  await page.goto("/get-started");
  await page.getByRole("button", { name: "Kitchen", exact: true }).click();
  await page.getByRole("button", { name: "Privacy" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: "Redo the entire space" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL("/");
  const mobile = (page.viewportSize()?.width ?? 0) <= 760;
  const headerAction = page.locator("#mast .mast-action");
  const heroAction = page.locator("#opening .hero-inquiry");
  await expect(headerAction).toBeVisible({ visible: !mobile });
  await expect(heroAction).toBeVisible({ visible: mobile });
  await (mobile ? heroAction : headerAction).click();
  const kitchen = page.getByRole("button", { name: "Kitchen", exact: true });
  await expect(kitchen).toHaveAttribute("aria-pressed", "true");
  await kitchen.click();
  await expect(page.getByRole("button", { name: "Redo the entire space" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Redo the entire space" })).toBeVisible();
});

test("the hero wraps both ways and stays paused under reduced motion", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator("#opening");
  const heading = hero.getByRole("heading", { level: 1, name: "Kitchen & Bath Remodeling" });
  const current = hero.locator(".current img");
  const counter = hero.locator(".reel-progress");
  const play = hero.getByRole("button", { name: "Play motion" });
  await expect(heading).toBeInViewport();
  await expect(play).toBeVisible();
  await expect(counter).toHaveText(/01\s*08/);

  await hero.getByRole("button", { name: "Previous slide" }).click();
  await expect(current).toHaveAttribute("src", /08-freestanding-bath/);
  await expect(counter).toHaveText(/08\s*08/);
  await expect(play).toBeVisible();

  await hero.getByRole("button", { name: "Next slide" }).click();
  await expect(current).toHaveAttribute("src", /07-curved-iron/);
  await expect(counter).toHaveText(/01\s*08/);
  await expect(play).toBeVisible();
  await expect(current).toHaveCSS("animation-name", "none");

  await hero.getByRole("link", { name: "Explore our work" }).click();
  await expect(page).toHaveURL("/our-work");
});

test("the portfolio loads one crop per photo and loops back to the staircase", async ({
  page,
  isMobile,
}) => {
  const requests = new Set<string>();
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/hero/")) requests.add(path);
  });
  await page.goto("/");
  const crop = isMobile ? "mobile" : "desktop";
  const current = page.locator("#opening .current img");
  const queued = page.locator("#opening .queued");
  const visibleSource = () => current.evaluate((img: HTMLImageElement) => img.currentSrc);
  const order = [
    "07-curved-iron",
    "09-pool-terrace",
    "01-white-kitchen",
    "02-waterfall-island",
    "03-two-tone-kitchen",
    "04-espresso-kitchen",
    "06-paneled-stair",
    "08-freestanding-bath",
  ];
  await expect.poll(visibleSource).toContain(`/hero/${order[0]}-${crop}.webp`);
  await expect(queued).toHaveAttribute("data-ready", "true");
  expect(requests.size).toBe(2);
  await page.getByRole("button", { name: "Play motion" }).click();
  for (const id of order) {
    await expect.poll(visibleSource).toContain(`/hero/${id}-${crop}.webp`);
    await expect(queued).toHaveCSS("animation-name", "dissolve");
    await queued.evaluate((picture) => {
      for (const animation of picture.getAnimations()) animation.finish();
    });
  }
  await expect.poll(visibleSource).toContain(`/hero/${order[0]}-${crop}.webp`);
  expect(requests.size).toBe(order.length);

  await page.getByRole("button", { name: "Pause motion" }).click();
  await expect(queued).toHaveCSS("animation-play-state", "paused");
  await page.setViewportSize(isMobile ? { width: 844, height: 390 } : { width: 390, height: 844 });
  const rotated = isMobile ? "desktop" : "mobile";
  await expect.poll(visibleSource).toContain(`/hero/${order[0]}-${rotated}.webp`);
});

test("the unobstructed hero remembers pause when returning home", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const opening = page.locator("#opening");
  await expect(opening.locator("img:not(.reel img), .opening-brand")).toHaveCount(0);
  await expect(page.locator("#mast .brand")).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(opening.locator(".queued")).toHaveCSS("animation-play-state", "paused");
  await page.keyboard.press("Escape");
  await expect(opening.locator(".queued")).toHaveCSS("animation-play-state", "running");
  await page.getByRole("button", { name: "Pause motion" }).click();
  await page.getByRole("button", { name: "Open menu" }).click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Our Work" })
    .click();
  await expect(page).toHaveURL("/our-work");
  await page.locator("#mast .brand").click();
  await expect(page.getByRole("button", { name: "Play motion" })).toBeVisible();
  await page.getByRole("button", { name: "Play motion" }).click();
  await expect(page.getByRole("button", { name: "Pause motion" })).toBeVisible();
});

test("old inquiry links keep room and referral details", async ({ page }) => {
  const query = "?room=kitchen&utm_campaign=referral";
  await page.goto(`/get-joses-take${query}`);
  await expect(page).toHaveURL(`/get-started${query}`);
  await expect(page.getByRole("button", { name: "I’d like an expert opinion" })).toBeVisible();
});
