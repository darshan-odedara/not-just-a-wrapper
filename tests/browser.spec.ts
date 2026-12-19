import { test, expect } from '@playwright/test';

test('published pages and core navigation', async ({page}) => {
  const errors:string[]=[];
  page.on('pageerror', error=>errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'Understand the systems behind intelligent software.'})).toBeVisible();
  await page.getByRole('link',{name:'Start learning →'}).first().click();
  await expect(page.getByRole('heading',{name:'Model landscape and lifecycle',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Play',exact:true}).click();
  await page.getByRole('button',{name:'Pause',exact:true}).click();
  await page.getByRole('button',{name:'Step',exact:true}).click();
  await page.getByRole('button',{name:'Reset',exact:true}).click();
  await page.getByRole('button',{name:'Search'}).click();
  await page.getByRole('searchbox').or(page.getByRole('textbox',{name:'Search lessons'})).fill('causal mask');
  await expect(page.getByRole('link',{name:/Transformer and attention/}).first()).toBeVisible();
  expect(errors).toEqual([]);
});
test('progress and notes persist after reload',async({page})=>{
  await page.goto('/learn/m01/tokenization/');
  await page.getByRole('textbox',{name:'Your notes'}).fill('Token IDs depend on tokenizer.');
  await page.getByRole('button',{name:'Save notes'}).click();
  await page.getByRole('button',{name:'Bookmark',exact:true}).click();
  await page.getByRole('button',{name:'Mark lesson complete'}).click();
  await expect(page.getByRole('button',{name:'Completed · undo'})).toBeVisible();
  await page.reload();
  await expect(page.getByRole('textbox',{name:'Your notes'})).toBeEnabled();
  await expect(page.getByRole('textbox',{name:'Your notes'})).toHaveValue('Token IDs depend on tokenizer.');
  await expect(page.getByRole('button',{name:'Bookmarked'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Completed · undo'})).toBeVisible();
  await page.goto('/settings/');
  const download = page.waitForEvent('download');
  await page.getByRole('button',{name:'Export backup'}).click();
  expect((await download).suggestedFilename()).toBe('njaw-learning.json');
});
test('mobile curriculum and theme',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/learn/m01/transformer-and-attention/');
  await page.getByRole('button',{name:'Browse curriculum'}).click();
  await expect(page.getByRole('complementary',{name:'Curriculum'})).toBeVisible();
  await page.getByRole('button',{name:'Browse curriculum'}).click();
  const current=await page.locator('html').getAttribute('data-theme');
  await page.getByRole('button',{name:/Use (light|dark) theme/}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme',current==='dark'?'light':'dark');
});


