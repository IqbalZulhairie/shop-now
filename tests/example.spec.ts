import { expect, test } from "@playwright/test";

test("login page links to registration and requires credentials", async ({ page }) => {
  await page.goto("/login");

  await expect(
    page.getByRole("heading", { name: "Sign in to your account" })
  ).toBeVisible();
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
  await expect(page.getByRole("link", { name: "Create an account" })).toHaveAttribute(
    "href",
    "/register"
  );

  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByLabel("Email address")).toHaveAttribute("required", "");
  expect(
    await page.getByLabel("Email address").evaluate((element) => element.matches(":invalid"))
  ).toBe(true);
});

test("login displays an authentication error", async ({ page }) => {
  await page.route("**/auth/v1/token**", (route) =>
    route.fulfill({
      status: 400,
      contentType: "application/json",
      body: JSON.stringify({
        code: "invalid_credentials",
        message: "Invalid login credentials",
      }),
    })
  );

  await page.goto("/login");
  await page.getByLabel("Email address").fill("shopper@example.com");
  await page.getByLabel("Password").fill("incorrect-password");
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(
    page.getByRole("alert").filter({ hasText: "Invalid login credentials" })
  ).toHaveText("Invalid login credentials");
});

test("configured account can sign in", async ({ page }) => {
  test.skip(
    !process.env.LOGIN_TEST_EMAIL || !process.env.LOGIN_TEST_PASSWORD,
    "Set LOGIN_TEST_EMAIL and LOGIN_TEST_PASSWORD to run this test."
  );

  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Email address").fill(process.env.LOGIN_TEST_EMAIL!);
  await page.getByLabel("Password").fill(process.env.LOGIN_TEST_PASSWORD!);
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page).toHaveURL(/\/(customer|admin)$/);
});

test("forgot password sends a recovery email", async ({ page }) => {
  let recoveryRequestBody: string | null = null;
  await page.route("**/auth/v1/recover**", async (route) => {
    recoveryRequestBody = route.request().postData();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: "{}",
    });
  });

  await page.goto("/forgot-password");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("heading", { name: "Forgot your password?" })).toBeVisible();
  await page.getByLabel("Email address").fill("shopper@example.com");
  await page.getByRole("button", { name: "Send reset link" }).click();

  await expect(page.getByRole("status")).toContainText("Look out for a reset link.");
  expect(recoveryRequestBody).toContain("shopper@example.com");
});

test("registration validates required fields and reports signup errors", async ({ page }) => {
  await page.goto("/register");

  await expect(
    page.getByRole("heading", { name: "Create your account." })
  ).toBeVisible();
  await page.getByRole("button", { name: "Create account" }).click();
  expect(
    await page.getByLabel("Full name").evaluate((element) => element.matches(":invalid"))
  ).toBe(true);

  await page.route("**/auth/v1/signup**", (route) =>
    route.fulfill({
      status: 400,
      contentType: "application/json",
      body: JSON.stringify({
        code: "user_already_exists",
        message: "User already registered",
      }),
    })
  );

  await page.getByLabel("Full name").fill("balrie");
  await page.getByLabel("Email address").fill("balrie12@gmail.com");
  await page.getByLabel("Password").fill("@Balrie12");
  await page.getByLabel("I agree to the terms and privacy policy.").check();
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(
    page.getByRole("alert").filter({ hasText: "User already registered" })
  ).toHaveText("User already registered");
});
