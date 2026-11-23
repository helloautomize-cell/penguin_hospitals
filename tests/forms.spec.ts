import { test, expect, type Page } from "@playwright/test";

test.setTimeout(90000);

async function openBooking(page: Page) {
  await page.goto("/book/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Accept" }).click().catch(() => {});
  // 390px shows a 3-step flow; walk to the details step when it is present
  const nameField = page.getByLabel("Patient name");
  for (let i = 0; i < 3 && !(await nameField.isVisible().catch(() => false)); i++) {
    const next = page.getByRole("button", { name: "Next", exact: true });
    if (!(await next.isVisible().catch(() => false))) break;
    await next.click();
  }
}

async function fillBase(page: Page) {
  await openBooking(page);
  await page.waitForTimeout(3500); // >3s minimum fill time
  await page.getByLabel("Patient name").fill("Test Patient");
  await page.getByLabel("Mobile").fill("9876543210");
}

test("validation errors show summary and keep data", async ({ page }) => {
  await openBooking(page);
  await page.waitForTimeout(3500);
  await page.getByLabel("Patient name").fill("Test Patient");
  await page.getByLabel("Mobile").fill("9876543210");
  await page.getByRole("spinbutton", { name: "Age" }).fill("10");
  await page.getByRole("checkbox", { name: /agree that Penguin Hospital/ }).check();
  await page.getByRole("button", { name: "Send on WhatsApp" }).click();
  await expect(page.getByRole("alert").first()).toBeVisible();
  await expect(page.getByLabel("Mobile")).toHaveValue("9876543210");
});

test("under-18 unticked is blocked", async ({ page }) => {
  await fillBase(page);
  await page.getByRole("spinbutton", { name: "Age" }).fill("10");
  await page.getByRole("checkbox", { name: /agree that Penguin Hospital/ }).check();
  const b1 = page.getByRole("button", { name: "Send on WhatsApp" });
  await b1.scrollIntoViewIfNeeded(); await b1.click();
  await expect(page.getByRole("alert").first()).toContainText("guardian consent", { timeout: 15000 });
});

test("under-18 ticked without guardian name is blocked", async ({ page }) => {
  await fillBase(page);
  await page.getByRole("spinbutton", { name: "Age" }).fill("10");
  await page.getByRole("checkbox", { name: /patient is under 18/i }).check();
  await page.getByRole("checkbox", { name: /agree that Penguin Hospital/ }).check();
  const b1 = page.getByRole("button", { name: "Send on WhatsApp" });
  await b1.scrollIntoViewIfNeeded(); await b1.click();
  await expect(page.getByRole("alert").first()).toContainText("Guardian name is required", { timeout: 15000 });
});

test("honeypot blocks submission", async ({ page, context }) => {
  await context.route(/wa\.me/, (r) => r.abort());
  const waReq = context.waitForEvent("request", { predicate: (r) => r.url().includes("wa.me"), timeout: 4000 }).catch(() => null);
  await fillBase(page);
  await page.locator('input[name="company"]').fill("spam");
  await page.getByRole("button", { name: "Send on WhatsApp" }).click();
  await page.waitForTimeout(1500);
  await expect(page).not.toHaveURL(/thank-you|wa\.me/);
  expect(await waReq).toBeNull();
});

test("success opens WhatsApp with the request", async ({ page, context }) => {
  await context.route(/wa\.me/, (r) => r.abort());
  const waReq = context.waitForEvent("request", { predicate: (r) => r.url().includes("wa.me/919518904156"), timeout: 15000 });
  await fillBase(page);
  await page.getByRole("spinbutton", { name: "Age" }).fill("28");
  await page.getByRole("checkbox", { name: /agree that Penguin Hospital/ }).check();
  const b2 = page.getByRole("button", { name: "Send on WhatsApp" });
  await b2.scrollIntoViewIfNeeded(); await b2.click();
  const url = decodeURIComponent((await waReq).url());
  expect(url).toContain("Test Patient");
  expect(url).toContain("9876543210");
  await expect(page.getByText("Your message is ready in WhatsApp")).toBeVisible();
});

test("contact form also opens WhatsApp", async ({ page, context }) => {
  await context.route(/wa\.me/, (r) => r.abort());
  const waReq = context.waitForEvent("request", { predicate: (r) => r.url().includes("wa.me/919518904156"), timeout: 15000 });
  await page.goto("/contact/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Accept" }).click().catch(() => {});
  await page.waitForTimeout(3500);
  await page.getByLabel("Patient name").fill("Contact Sender");
  await page.getByLabel("Mobile").fill("9876543210");
  await page.getByLabel("Message").fill("Do you see children for vaccinations?");
  await page.getByRole("checkbox", { name: /agree that Penguin Hospital/ }).check();
  await page.getByRole("button", { name: "Send on WhatsApp" }).click();
  const url = decodeURIComponent((await waReq).url());
  expect(url).toContain("Contact Sender");
  expect(url).toContain("vaccinations");
});

test("no GA or third-party requests before consent", async ({ page }) => {
  const third: string[] = [];
  page.on("request", (r) => {
    const u = r.url();
    if (/googletagmanager|google-analytics|youtube|maps\.google/.test(u)) third.push(u);
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);
  expect(third).toEqual([]);
});
