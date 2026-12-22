import { test, expect, type Page } from '@playwright/test';
import { qase } from 'playwright-qase-reporter';

// Specification: https://rihapetr.atlassian.net/browse/FTA-1
// The number in qase() is the test case ID in https://app.qase.io/project/FTA

const input = (page: Page) => page.getByPlaceholder('What needs to be done?');
const titles = (page: Page) => page.getByTestId('todo-title');
const counter = (page: Page) => page.getByTestId('todo-count');

async function addTodos(page: Page, ...todos: string[]) {
  for (const todo of todos) {
    await input(page).fill(todo);
    await input(page).press('Enter');
  }
}

test.beforeEach(async ({ page }) => {
  await page.goto('/todomvc/');
  await expect(input(page)).toBeVisible();
  await expect(titles(page)).toHaveCount(0);
});

test.describe('Add a todo item', () => {
  test(qase(1, 'AC1: Add a single todo item'), async ({ page }) => {
    await addTodos(page, 'Buy milk');
    await expect(titles(page)).toHaveText(['Buy milk']);
    await expect(input(page)).toHaveValue('');
  });

  test(qase(2, 'AC1: Spaces around the todo text are removed'), async ({ page }) => {
    await addTodos(page, '  Buy milk  ');
    await expect(titles(page)).toHaveCount(1);
    // toHaveText ignores surrounding whitespace, so compare the raw text.
    expect(await titles(page).textContent()).toBe('Buy milk');
  });

  test(qase(3, 'AC2: Todo items are listed in the order they were added'), async ({ page }) => {
    await addTodos(page, 'Buy milk', 'Call Bob', 'Pay rent');
    await expect(titles(page)).toHaveText(['Buy milk', 'Call Bob', 'Pay rent']);
  });

  test(qase(4, 'AC3: Counter shows the number of todo items'), async ({ page }) => {
    await addTodos(page, 'Buy milk');
    await expect(counter(page)).toHaveText('1 item left');
    await addTodos(page, 'Call Bob');
    await expect(counter(page)).toHaveText('2 items left');
  });

  test(qase(5, 'AC3: Counter does not include completed todo items'), async ({ page }) => {
    await addTodos(page, 'Buy milk', 'Call Bob');
    await expect(counter(page)).toHaveText('2 items left');
    await page.getByRole('listitem').filter({ hasText: 'Buy milk' }).getByRole('checkbox').check();
    await expect(counter(page)).toHaveText('1 item left');
    await expect(titles(page)).toHaveText(['Buy milk', 'Call Bob']);
  });

  // The AC4 tests add a valid item afterwards: seeing only that item proves
  // that Enter was processed and the empty input was really ignored.
  test(qase(6, 'AC4: Empty input does not add a todo item'), async ({ page }) => {
    await input(page).press('Enter');
    await expect(titles(page)).toHaveCount(0);
    await addTodos(page, 'Buy milk');
    await expect(titles(page)).toHaveText(['Buy milk']);
  });

  test(qase(7, 'AC4: Input with only spaces does not add a todo item'), async ({ page }) => {
    await addTodos(page, '   ');
    await expect(titles(page)).toHaveCount(0);
    await addTodos(page, 'Buy milk');
    await expect(titles(page)).toHaveText(['Buy milk']);
  });

  test(qase(8, 'AC5: Todo items remain after a page reload'), async ({ page }) => {
    await addTodos(page, 'Buy milk', 'Call Bob');
    await expect(titles(page)).toHaveText(['Buy milk', 'Call Bob']);
    await page.reload();
    await expect(titles(page)).toHaveText(['Buy milk', 'Call Bob']);
  });
});
