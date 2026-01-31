import { expect, test } from '@playwright/test'

test('auth flow and account settings', async ({ page }) => {
  await page.goto('/zh-hans/user/login')
  await page.waitForURL('**/user/login')
  await expect(page.getByText('欢迎登录')).toBeVisible()

  await page.getByRole('button', {
    name: '注册'
  }).click()
  await page.waitForURL('**/user/register')

  await page.getByPlaceholder('请填写邮箱').fill('user@example.com')
  await page.getByPlaceholder('请填写用户名').fill('Tester')
  await page.getByPlaceholder('请填写密码').fill('Password1234')
  await page.getByPlaceholder('请确认密码').fill('Password1234')
  await page.getByRole('button', {
    name: '注册'
  }).click()

  await page.waitForURL('**/user/login')
  await expect(page.getByText('欢迎登录')).toBeVisible()

  await page.getByText(/忘记密码/).click()
  await page.waitForURL('**/user/forgot-password')
  await page.getByPlaceholder('请填写邮箱').fill('user@example.com')
  await page.getByRole('button', {
    name: '发送重置链接'
  }).click()

  await page.waitForURL('**/user/login')
  await expect(page.getByText('欢迎登录')).toBeVisible()

  await page.goto('/zh-hans/user/reset-password?token=reset-token')
  await page.getByPlaceholder('请输入新密码').fill('Password5678')
  await page.getByPlaceholder('请确认密码').fill('Password5678')
  const resetResponsePromise = page.waitForResponse((response) => {
    return response.url().includes('/auth/reset-password')
      && response.request().method() === 'POST'
  })
  await page.getByRole('button', {
    name: '立即重置'
  }).click()

  const resetResponse = await resetResponsePromise
  const resetPayload = await resetResponse.json()
  expect(resetPayload.error).toBe(0)
  await page.waitForURL('**/user/login')
  await expect(page.getByText('欢迎登录')).toBeVisible()

  await page.getByPlaceholder('请填写邮箱').fill('user@example.com')
  await page.getByPlaceholder('请填写密码').fill('Password5678')
  await page.getByText('记住我').click()
  await page.getByRole('button', {
    name: '登录'
  }).click()

  await page.waitForURL('**/project**')
  await expect(page.getByText('项目管理')).toBeVisible()

  const accessToken = await page.evaluate(() => localStorage.getItem('access_token'))
  const sessionToken = await page.evaluate(() => sessionStorage.getItem('access_token'))
  expect(accessToken).toBeTruthy()
  expect(sessionToken).toBeFalsy()

  await page.locator('.navigation-avatar img').click()
  await page.getByText('账号设置').click()
  await page.waitForURL('**/user/setting')
  await expect(page.getByText('账户信息')).toBeVisible()

  await page.getByPlaceholder('请输入用户名').fill('Tester Updated')
  await page.getByPlaceholder('请输入邮箱').fill('updated@example.com')
  await page.getByPlaceholder('请输入头像链接').fill('https://example.com/avatar.png')
  await page.getByRole('button', {
    name: '保存信息'
  }).click()
  await expect(page.getByPlaceholder('请输入用户名')).toHaveValue('Tester Updated')
  await expect(page.getByPlaceholder('请输入邮箱')).toHaveValue('updated@example.com')

  await page.getByPlaceholder('请输入旧密码').fill('Password5678')
  await page.getByPlaceholder('请输入新密码').fill('Password9012')
  await page.getByPlaceholder('再次输入新密码').fill('Password9012')
  await page.getByRole('button', {
    name: '更新密码'
  }).click()

  await page.getByRole('button', {
    name: '注销账户'
  }).click()
  await page.getByRole('dialog').getByRole('button', {
    name: '注销账户'
  }).click()
})
