import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  ComplaintDraftError,
  generateComplaintDraft,
  validateComplaintDraftInput,
} from './complaintDraft.js'

test('validates and whitelists product name and issue type', () => {
  assert.deepEqual(
    validateComplaintDraftInput({
      productName: '  Mixer Grinder  ',
      issueType: 'Product not working',
      description: 'Private complaint text',
      photos: ['private image'],
    }),
    {
      productName: 'Mixer Grinder',
      issueType: 'Product not working',
    },
  )
  assert.equal(
    validateComplaintDraftInput({
      productName: 'Mixer Grinder',
      issueType: 'Unknown issue',
    }),
    null,
  )
  assert.equal(
    validateComplaintDraftInput({
      productName: 'x'.repeat(121),
      issueType: 'Other',
    }),
    null,
  )
})

test('sends only the selected product and issue type to Groq', async () => {
  let requestUrl
  let requestOptions
  const draft = 'My Mixer Grinder is not working as expected. Please advise.'

  const result = await generateComplaintDraft(
    {
      productName: 'Mixer Grinder',
      issueType: 'Product not working',
    },
    {
      apiKey: 'test-api-key',
      fetchImpl: async (url, options) => {
        requestUrl = url
        requestOptions = options
        return {
          ok: true,
          json: async () => ({
            choices: [{ message: { content: draft } }],
          }),
        }
      },
    },
  )

  assert.equal(result, draft)
  assert.equal(
    requestUrl,
    'https://api.groq.com/openai/v1/chat/completions',
  )
  assert.equal(requestOptions.headers.Authorization, 'Bearer test-api-key')
  const requestBody = JSON.parse(requestOptions.body)
  assert.deepEqual(JSON.parse(requestBody.messages[1].content), {
    productName: 'Mixer Grinder',
    issueType: 'Product not working',
  })
  assert.equal(requestBody.model, 'openai/gpt-oss-20b')
  assert.match(
    requestBody.messages[0].content,
    /first-person complaint from the customer to the seller/i,
  )
  assert.match(
    requestBody.messages[0].content,
    /request troubleshooting or repair/i,
  )
  assert.match(requestBody.messages[0].content, /do not include placeholders/i)
  assert.match(requestBody.messages[0].content, /do not invent purchase dates/i)
})

test('tailors customer drafts to each selected issue type', async () => {
  const issueGuidance = [
    ['Product not working', 'request troubleshooting or repair'],
    ['Damaged product', 'appears damaged'],
    ['Missing parts', 'some parts are missing'],
    ['Warranty service delay', 'request a status update'],
    ['Other', 'needs help with an issue regarding the product'],
  ]

  for (const [issueType, expectedGuidance] of issueGuidance) {
    let systemPrompt
    await generateComplaintDraft(
      { productName: 'Mixer Grinder', issueType },
      {
        apiKey: 'test-api-key',
        fetchImpl: async (_url, options) => {
          systemPrompt = JSON.parse(options.body).messages[0].content
          return {
            ok: true,
            json: async () => ({
              choices: [{ message: { content: 'Please help me.' } }],
            }),
          }
        },
      },
    )

    assert.ok(
      systemPrompt.includes(expectedGuidance),
      `Expected ${issueType} guidance to be included in the prompt`,
    )
    assert.match(systemPrompt, /do not include placeholders/i)
  }
})

test('reports missing configuration instead of returning a fake draft', async () => {
  await assert.rejects(
    generateComplaintDraft(
      { productName: 'Mixer Grinder', issueType: 'Product not working' },
      { apiKey: '', fetchImpl: async () => assert.fail('must not call Groq') },
    ),
    (error) =>
      error instanceof ComplaintDraftError &&
      error.statusCode === 503 &&
      /write your complaint manually/i.test(error.message),
  )
})

test('reports provider errors instead of returning a fake draft', async () => {
  await assert.rejects(
    generateComplaintDraft(
      { productName: 'Mixer Grinder', issueType: 'Product not working' },
      {
        apiKey: 'test-api-key',
        fetchImpl: async () => ({ ok: false, status: 401 }),
      },
    ),
    (error) =>
      error instanceof ComplaintDraftError &&
      error.statusCode === 502 &&
      /could not be generated/i.test(error.message),
  )
})
