import assert from 'node:assert/strict'
import { test } from 'node:test'

import { featuredChinaModels, summarizeChinaModels } from '../src/content/chinaModels.ts'

const models = [
  { id: 'glm-5', name: 'GLM-5', provider: 'zhipu' },
  { id: 'deepseek-r1', name: 'DeepSeek R1', provider: 'deepseek' },
  { id: 'qwen3', name: 'Qwen3', provider: 'alibaba' },
  { id: 'kimi-k2', name: 'Kimi K2', provider: 'moonshot' },
  { id: 'hunyuan', name: 'Hunyuan 3', provider: 'tencent' },
  { id: 'doubao', name: 'Doubao', provider: 'bytedance' },
  { id: 'minimax-m2', name: 'MiniMax-M2', provider: 'minimax' }
]

test('China overview counts distinct domestic IDs, including owners outside the featured row', () => {
  const catalog = summarizeChinaModels({
    models: [
      ...models,
      ...models,
      { id: 'ernie', name: 'ERNIE', provider: 'baidu' },
      { id: 'gpt', name: 'GPT', provider: 'openai' },
      { id: 'unknown', name: 'DeepSeek', provider: 'unknown' },
      { id: '', name: 'GLM', provider: 'zhipu' },
      null
    ]
  })
  assert.equal(catalog.count, 8)
  assert.deepEqual(
    catalog.families.map(({ name }) => name),
    ['DeepSeek', 'Qwen', 'MiniMax', 'Kimi', 'Doubao', 'GLM', 'Hunyuan']
  )
})

test('Featured names require the correct owner and series and never render arbitrary API text', () => {
  const catalog = summarizeChinaModels({
    models: [
      models[1],
      { id: 'other', name: 'Wan', provider: 'alibaba' },
      { id: 'wrong-owner', name: 'Kimi', provider: 'google' },
      { id: 'glm', name: 'GLM-5 (untrusted text)', provider: 'zhipu' }
    ]
  })
  assert.deepEqual(
    catalog.families.map(({ label }) => label),
    ['DeepSeek', 'GLM']
  )
  assert.equal(featuredChinaModels(catalog, ['Qwen', 'Gemini']), catalog.families)
})

test('Optional Ops order can select available families only and ignores duplicates', () => {
  const catalog = summarizeChinaModels({ models })
  const selected = featuredChinaModels(catalog, ['kimi', null, 'OpenAI', 'Kimi', ' qwen ', 'Ollama'])
  assert.deepEqual(
    selected.map(({ label }) => label),
    ['Kimi', '通义千问']
  )
  for (const invalid of [undefined, {}, 'GLM', [], ['Groq']]) {
    assert.equal(featuredChinaModels(catalog, invalid), catalog.families)
  }
})

test('Broken or unusable catalogs do not replace the local Chinese snapshot', () => {
  for (const data of [
    null,
    {},
    { models: [] },
    { models: [false, {}] },
    { models: [{ id: 'gpt', name: 'GPT', provider: 'openai' }] }
  ]) {
    assert.equal(summarizeChinaModels(data), null)
  }
})
