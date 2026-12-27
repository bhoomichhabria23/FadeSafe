import assert from 'node:assert/strict'
import { test } from 'node:test'
import { activatePendingSeller } from './sellerAccounts.js'

test('auto-activates pending sellers when enabled for development', async () => {
  let saveCount = 0
  const seller = {
    role: 'seller',
    status: 'pending',
    async save() {
      saveCount += 1
    },
  }

  await activatePendingSeller(seller, true)

  assert.equal(seller.status, 'active')
  assert.equal(saveCount, 1)
})

test('does not auto-activate pending sellers when disabled', async () => {
  let saveCount = 0
  const seller = {
    role: 'seller',
    status: 'pending',
    async save() {
      saveCount += 1
    },
  }

  await activatePendingSeller(seller, false)

  assert.equal(seller.status, 'pending')
  assert.equal(saveCount, 0)
})
