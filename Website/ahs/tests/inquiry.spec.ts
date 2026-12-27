import { expect, test } from "@playwright/test";
import type { InquiryInput } from "../src/lib/inquiry";

test("seven questions preserve the draft and retry a failed save before confirming", async ({
  page,
  isMobile,
}) => {
  const attempts: InquiryInput[] = [];
  await page.route("**/api/inquiries", (route) => {
    const payload = route.request().postDataJSON();
    attempts.push(payload);
    return attempts.length === 1
      ? route.fulfill({ status: 503, json: { error: "Try again after reconnecting." } })
      : route.fulfill({
          json: { submissionId: payload.submissionId, uploadToken: "mock-uploads" },
        });
  });
  await page.goto("/get-started?designer=Test+Studio&utm_campaign=referral");
  const choose = async (name: string) => {
    const button = page.getByRole("button", { name, exact: true });
    if (isMobile) await button.tap();
    else await button.click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  };
  await choose("Kitchen");
  await choose("Redo the entire space");
  const goal = page.getByRole("checkbox", { name: "We need more storage" });
  await goal.click();
  await choose("Continue");
  await choose("Back");
  await expect(goal).toBeChecked();
  await choose("Continue");
  await choose("As soon as possible");
  await choose("I’m not sure yet");
  const notes = page.getByLabel("Project notes");
  await notes.fill("A little more pantry space.");
  await page.reload();
  await expect(notes).toHaveValue("A little more pantry space.");
  await choose("Continue");
  await page.getByLabel("First name").fill("Pat");
  const zip = page.getByLabel("Project ZIP code");
  await zip.fill("891");
  await page.getByLabel("Phone", { exact: true }).fill("(702) 555-0123");
  await choose("Send my project");
  await expect(zip).toBeFocused();
  await expect(page.getByText(/five-digit/)).toBeVisible();
  expect(attempts).toHaveLength(0);
  await zip.fill("89144");
  const text = page.getByRole("radio", { name: "Text" });
  if (isMobile) await text.tap();
  else {
    await page.getByRole("radio", { name: "Call" }).focus();
    await page.keyboard.press("ArrowRight");
  }
  await expect(text).toBeChecked();
  await expect(text).toHaveCSS("background-color", "rgb(236, 220, 196)");
  await choose("Send my project");
  const failure = page.getByRole("main").getByRole("alert");
  await expect(failure).toContainText("Try again after reconnecting.");
  await expect(failure).toBeInViewport();
  const success = page.getByRole("heading", { name: "Your project is in." });
  await expect(success).toHaveCount(0);
  await choose("Try again");
  await expect(success).toBeVisible();
  expect(attempts).toHaveLength(2);
  expect(attempts[1]).toEqual(attempts[0]);
  expect(attempts[0]).toMatchObject({
    room: "kitchen",
    scope: "Redo the entire space",
    goals: ["We need more storage"],
    timing: "As soon as possible",
    zip: "89144",
    method: "Text",
    source: "designer",
    designer: "Test Studio",
    campaign: "referral",
  });
  expect(attempts[0].budget).toBeUndefined();
  await expect(page.getByText("Undecided")).toBeVisible();
});

test("a missing video retries against the saved inquiry without duplicating it", async ({
  page,
}) => {
  let inquiryCount = 0;
  const uploadRequests: string[] = [];
  let completed = false;
  await page.route("**/api/inquiries", (route) => {
    inquiryCount++;
    return route.fulfill({
      json: { submissionId: route.request().postDataJSON().submissionId, uploadToken: "example" },
    });
  });
  await page.route("**/api/uploads", (route) => {
    expect(inquiryCount).toBe(1);
    uploadRequests.push(route.request().postDataJSON().fileId);
    return uploadRequests.length === 1
      ? route.fulfill({ status: 503, json: { error: "Test interruption" } })
      : route.fulfill({ json: { signedUrl: "/test-private-video" } });
  });
  await page.route("**/test-private-video", (route) => {
    expect(route.request().method()).toBe("PUT");
    expect(route.request().headers()["content-type"]).toBe("video/mp4");
    return route.fulfill({ status: 200 });
  });
  await page.route("**/api/uploads/complete", (route) => {
    expect(route.request().postDataJSON().fileId).toBe(uploadRequests[0]);
    completed = true;
    return route.fulfill({ json: { complete: true } });
  });
  await page.goto("/get-started?room=kitchen");
  const choose = (name: string) => page.getByRole("button", { name, exact: true }).click();
  await choose("Redo the entire space");
  await choose("Continue");
  await choose("As soon as possible");
  await choose("I’m not sure yet");
  await page.getByLabel("Add photos or videos").setInputFiles({
    name: "walkthrough.mp4",
    mimeType: "video/mp4",
    buffer: Buffer.from("mock-video"),
  });
  await expect(page.getByRole("button", { name: "Remove walkthrough.mp4" })).toBeVisible();
  await choose("Continue");
  await page.getByLabel("First name").fill("Pat");
  await page.getByLabel("Project ZIP code").fill("89144");
  await page.getByLabel("Phone", { exact: true }).fill("7025550123");
  await choose("Send my project");
  await expect(page.getByRole("heading", { name: "Your project is in." })).toBeVisible();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Your project is saved.");
  await choose("Retry walkthrough.mp4");
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  expect(uploadRequests).toHaveLength(2);
  expect(uploadRequests[0]).toEqual(uploadRequests[1]);
  expect(inquiryCount).toBe(1);
  expect(completed).toBe(true);
});
