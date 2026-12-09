const { test } = require('node:test');
const assert = require('node:assert/strict');
const { modelSettings, modelPatch, availableModels, generateModelReply } = require('../src/model-providers.cjs');

test('public installs can use a local model without a key and preserve a legacy Gemini key', () => {
  const legacy = { key: 'gemini-key', model: 'gemini-3.5-flash-lite' };
  assert.equal(modelSettings({}).provider, 'compatible');
  assert.equal(modelSettings(legacy).provider, 'gemini');
  const patch = modelPatch(legacy, { provider: 'compatible', model: 'llama3.2:latest' });
  const saved = { ...legacy, ...patch };
  assert.equal(modelSettings(saved).ready, true);
  assert.equal(modelSettings(saved).key, null);
  assert.equal(modelSettings({ ...saved, provider: 'gemini' }).key, 'gemini-key');
});

test('changing API base URL does not send an existing key to the new server', () => {
  const data = { provider: 'compatible', compatibleModel: { baseUrl: 'https://one.example/v1', key: 'secret', model: 'chat' } };
  assert.equal(modelPatch(data, { modelBaseUrl: 'https://one.example/v1/' }).compatibleModel.key, 'secret');
  assert.equal(modelPatch(data, { modelBaseUrl: 'https://two.example/v1' }).compatibleModel.key, null);
  assert.throws(() => modelPatch(data, { modelBaseUrl: 'http://two.example/v1' }), /HTTPS/);
  assert.throws(() => modelPatch(data, { modelBaseUrl: 'https://key@two.example/v1' }), /HTTPS/);
});

test('compatible models are listed and can answer over an anonymous local API', async () => {
  const config = modelSettings({ compatibleModel: { baseUrl: 'http://127.0.0.1:11434/v1', model: 'llama3.2:latest' } });
  const list = await availableModels(config, async (url, request) => {
    assert.equal(url, 'http://127.0.0.1:11434/v1/models');
    assert.equal(request.headers.Authorization, undefined);
    return Response.json({ data: [{ id: 'llama3.2:latest' }] });
  });
  assert.deepEqual(list, [{ name: 'llama3.2:latest', title: 'llama3.2:latest' }]);
  const reply = await generateModelReply(config, { messages: [{ role: 'user', text: 'Olá' }], detailed: true }, async (url, request) => {
    const payload = JSON.parse(request.body);
    assert.equal(url, 'http://127.0.0.1:11434/v1/chat/completions');
    assert.equal(request.redirect, 'error');
    assert.equal(payload.model, 'llama3.2:latest');
    assert.deepEqual(payload.messages.at(-1), { role: 'user', content: 'Olá' });
    return Response.json({ choices: [{ message: { content: 'Olá!' } }] });
  });
  assert.equal(reply.text, 'Olá!');
  assert.equal(reply.searched, false);
});

test('compatible tool calls use the authorized MCP executor and preserve the tool response', async () => {
  const config = modelSettings({ compatibleModel: { baseUrl: 'https://api.example/v1', model: 'chat', key: 'key' } });
  const schema = { type: 'object', properties: { query: { type: 'string' } } };
  const options = {
    messages: [{ role: 'user', text: 'Liste minhas tarefas' }], detailed: true,
    mcp: {
      declarations: [{ name: 'tasks', description: 'Minhas tarefas', parametersJsonSchema: schema }],
      execute: async (name, args) => {
        assert.equal(name, 'tasks');
        assert.deepEqual(args, { query: 'hoje' });
        return { tool: 'tasks', items: ['Reunião'] };
      }
    }
  };
  let round = 0;
  const answer = await generateModelReply(config, options, async (_url, request) => {
    const payload = JSON.parse(request.body);
    assert.equal(request.headers.Authorization, 'Bearer key');
    assert.deepEqual(payload.tools[0].function.parameters, schema);
    if (++round === 1) return Response.json({ choices: [{ message: { tool_calls: [{
      id: 'call_1', type: 'function', function: { name: 'tasks', arguments: '{"query":"hoje"}' }
    }] } }] });
    assert.deepEqual(payload.messages.at(-1), { role: 'tool', tool_call_id: 'call_1', content: '{"tool":"tasks","items":["Reunião"]}' });
    return Response.json({ choices: [{ message: { content: 'Você tem uma reunião.' } }] });
  });
  assert.equal(answer.text, 'Você tem uma reunião.');
  assert.deepEqual(answer.mcpTools, ['tasks']);
  await assert.rejects(generateModelReply(config, options, async () => Response.json({
    choices: [{ message: { tool_calls: [{ id: 'call_2', type: 'function', function: { name: 'other', arguments: '{}' } }] } }]
  })), /não autorizada/);
});
