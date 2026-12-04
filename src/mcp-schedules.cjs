const {createHash, randomUUID} = require('node:crypto');
const {functionName, toolAccess} = require('./mcp.cjs');

const metricsTool = 'atualizar_metricas_instagram';
const localDate = new Intl.DateTimeFormat('en-CA', {year:'numeric', month:'2-digit', day:'2-digit'});

function scheduleTool(profile) {
 if (!profile.mcpConnected || !profile.mcpAllowed?.includes(metricsTool)) return;
 const tool = profile.mcpTools?.find(item => item.name === metricsTool && toolAccess(item) === 'write');
 if (!tool) return;
 const schema = tool.inputSchema;
 if (Array.isArray(schema?.required) && schema.required.some(name => name !== 'canal')) return;
 return tool;
}

function authorization(profile, tool) {
 return createHash('sha256').update(JSON.stringify([
  profile.mcpUrl, profile.mcpTransport, profile.mcpClientId, profile.mcpAuthorizationEpoch,
  tool.inputSchema
 ])).digest('hex');
}

function scheduleDraft(profile, input) {
 const tool = scheduleTool(profile);
 if (!tool) throw new Error('Permita atualizar_metricas_instagram nas ferramentas do projeto em Integrações.');
 if (typeof input.time !== 'string' || !/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(input.time)) throw new Error('Escolha um horário válido.');
 if (typeof input.channel !== 'string' || input.channel.length > 160) throw new Error('Informe um canal de até 160 caracteres.');
 const canal = input.channel.trim();
 if (!canal && tool.inputSchema?.required?.includes('canal')) throw new Error('Informe o canal do Instagram.');
 if (canal && !Object.hasOwn(tool.inputSchema?.properties || {}, 'canal') && tool.inputSchema?.additionalProperties === false) {
  throw new Error('Este servidor não aceita o campo Canal. Deixe-o vazio.');
 }
 return {
  id: randomUUID(), profileId:profile.id, time:input.time, args:canal ? {canal} : {},
  authorization:authorization(profile, tool)
 };
}

function scheduleDue(row, now) {
 const [hour, minute] = row.time.split(':').map(Number);
 const delay = now.getHours() * 60 + now.getMinutes() - (hour * 60 + minute);
 const day = localDate.format(now);
 return delay >= 0 && delay < 5 && row.lastDay !== day ? day : null;
}

async function runSchedule(mcp, row) {
 const profile = mcp.config(row.profileId);
 const tool = scheduleTool(profile);
 if (!tool || authorization(profile, tool) !== row.authorization) return 'blocked';
 const project = await mcp.connection(profile.id).prepared({
  confirmWrite: current => {
   const fresh = mcp.config(profile.id);
   const allowed = scheduleTool(fresh);
   return current.name === metricsTool && allowed && authorization(fresh, allowed) === row.authorization &&
    authorization(fresh, current) === row.authorization;
  }
 });
 const result = await project.execute(functionName(metricsTool), row.args);
 return result.isError ? 'error' : 'done';
}

module.exports = {metricsTool, scheduleTool, scheduleDraft, scheduleDue, runSchedule};
