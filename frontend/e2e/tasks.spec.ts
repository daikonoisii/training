import { test, expect } from "@playwright/test";

const API = process.env.E2E_API_URL || "http://localhost:8000";

test.beforeEach(async ({ request }) => {
  const r = await request.get(`${API}/tasks`);
  const tasks = await r.json();
  for (const t of tasks) {
    await request.delete(`${API}/tasks/${t.id}`);
  }
});

test("create, update status, and delete a task", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "タスク管理" })).toBeVisible();

  await page.getByTestId("title-input").fill("買い物に行く");
  await page.getByTestId("description-input").fill("牛乳と卵");
  await page.getByTestId("create-button").click();

  const list = page.getByTestId("task-list");
  await expect(list.getByText("買い物に行く")).toBeVisible();
  await expect(list.getByText("牛乳と卵")).toBeVisible();

  const taskCard = page.locator('[data-testid^="task-"][data-testid$=""]').first();
  const statusSelect = page.locator('[data-testid^="status-select-"]').first();
  await statusSelect.selectOption("IN_PROGRESS");
  await expect(page.locator('[data-testid^="task-status-"]').first()).toHaveText("IN_PROGRESS");

  await statusSelect.selectOption("DONE");
  await expect(page.locator('[data-testid^="task-status-"]').first()).toHaveText("DONE");

  await page.locator('[data-testid^="delete-"]').first().click();
  await expect(page.getByText("タスクはありません")).toBeVisible();
});

test("create a task with a dependency", async ({ page }) => {
  await page.goto("/");

  await page.getByTestId("title-input").fill("親タスク");
  await page.getByTestId("create-button").click();
  await expect(page.locator('[data-testid^="task-title-"]', { hasText: "親タスク" })).toBeVisible();

  await page.getByTestId("title-input").fill("子タスク");
  await page.getByTestId("deps-select").selectOption({ label: "親タスク" });
  await page.getByTestId("create-button").click();

  await expect(page.getByText("依存: 親タスク")).toBeVisible();
});
