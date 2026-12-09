# Aluguito

Assistente portátil para Windows com a Capivara da Comunidade, chat com modelos locais ou na nuvem, histórico local, memória em Markdown e Pomodoro. O aplicativo também pode consultar Gmail, Google Agenda e servidores MCP após autorização.

A Capivara da Comunidade é o mascote incluído. Ela pisca e reage enquanto conversa. Em **••• → Movimentos**, você pode fazê-la andar, pular, pairar, dançar ou tomar café.

## Escolha seu modelo

Em **Ajustes → Modelos**, selecione **API compatível com OpenAI** para usar Ollama, LM Studio, OpenAI, OpenRouter ou um servidor compatível. Escolha uma configuração rápida ou informe a URL base do seu servidor. Em seguida, digite o nome do modelo ou clique em **Carregar modelos do servidor**, preencha a chave se o serviço exigir e clique em **Testar conexão**. Com Ollama ou LM Studio, inicie o servidor e carregue um modelo antes de testar. O Gemini também está disponível nessa aba.

O chat usa o endpoint `/chat/completions`. O carregamento da lista usa `/models` e é opcional. Para usar integrações MCP, escolha um modelo compatível com chamadas de ferramentas. A busca integrada com Google Search fica disponível com Gemini.

## Crie e importe seu mascote

1. Desenhe ou gere um personagem seu, de corpo inteiro, com espaço em volta e fundo transparente. Exporte como **PNG** ou **WebP**. Uma imagem quadrada de 512 × 512 funciona bem. O aplicativo aceita de 32 a 4096 pixels por lado e arquivos de até 20 MB.
2. No Aluguito, abra **Ajustes → Aparência → Importar outra skin**. Digite um nome e clique em **Importar PNG ou WebP**.
3. Selecione o arquivo. O personagem aparece imediatamente no desktop. Você pode trocar de mascote em **Ajustes → Aparência** ou pelo menu **••• → Aparência**.

Uma imagem única recebe os movimentos básicos do aplicativo. Se quiser desenhar quadros próprios, use um atlas de **1536 × 1024 px**, dividido em **6 colunas e 4 linhas**, com quadros de 256 × 256 px. Da primeira à última linha, desenhe repouso, caminhada, pulo e voo. Alinhe o personagem no mesmo ponto de cada quadro e mantenha o fundo transparente. Importe a folha pelo mesmo menu.

## Crie sua versão

O código está sob a [licença MIT](LICENSE). Consulte as [condições de uso da marca e dos recursos visuais](MARCA.md) antes de distribuir uma versão modificada.

Cada instalação usa suas próprias autorizações. Configure seu modelo, sua credencial Google OAuth de desktop e os servidores MCP em Ajustes. Guarde credenciais e arquivos de assinatura fora do repositório. Para distribuir um instalador modificado, use um identificador de aplicativo e um canal de atualização seus.

## Desenvolvimento no Windows

Com Node.js e npm instalados, execute na raiz do projeto:

```powershell
npm ci
npm test
npm start
```

Use `npm run smoke` para conferir a interface com um perfil temporário. `npm run dist` gera o ZIP portátil em `dist/`.

O [guia de uso](LEIA-ME.md) explica como configurar o modelo, a conta Google e os servidores MCP no aplicativo.

## Instalador para Windows

O instalador é por usuário e conserva o mesmo diretório de dados do portátil. Feche a versão portátil antes de instalar. Ao concluir uma instalação normal, você encontra o Aluguito na Área de Trabalho e no menu Iniciar, e o mascote abre automaticamente. O executável fica em `%LOCALAPPDATA%\Programs\Aluguito\Aluguito.exe`.

| Comando | Pacote |
| --- | --- |
| `npm run dist` | ZIP portátil |
| `npm run dist:installer` | Instalador local para teste |
| `npm run dist:github` | Instalador com canal GitHub Releases |

### Canal no GitHub Releases

O canal de distribuição é `alugoideias/aluguito-community`. A autenticação do GitHub fica na máquina que publica. As instalações do time consultam releases públicas sem credencial do GitHub.

#### Assinatura das atualizações

- **Piloto com chave própria**. Rode `npm run signing:init` na conta Windows que publica. A chave privada é protegida pelo Windows em `%LOCALAPPDATA%\\Aluguito Release Signing`. O instalador contém a chave pública e o app verifica a assinatura Ed25519 do instalador baixado antes de liberar e antes de executar a atualização. O Windows pode sinalizar ou bloquear o instalador inicial, porque essa assinatura é verificada pelo Aluguito.
- **Certificado de assinatura de código**. Defina `ALUGUITO_UPDATE_PUBLISHER` com o nome que consta no certificado. Se usar o repositório de certificados do Windows, `ALUGUITO_SIGNING_THUMBPRINT` seleciona o certificado. Continue publicando o arquivo de assinatura do piloto durante a migração para que as instalações antigas aceitem a nova versão.

Guarde a chave privada e credenciais fora do código. A conta Windows que criou a chave é usada para assinar versões futuras. Se a chave for perdida, será preciso instalar manualmente uma nova versão com uma nova identidade de atualização.

#### Publicação

1. Atualize a versão em `package.json` e `package-lock.json`. Sincronize a edição pública e crie nela a tag da versão, por exemplo `v0.2.13`.
2. Rode `npm run dist:github`. Confira o conteúdo em `dist/github/<versão>/`. Publique numa mesma Release o instalador, `latest.yml`, o arquivo `.blockmap` e, para instalações do piloto, o arquivo `.exe.sig`.
3. Com o GitHub CLI autenticado, `npm run release:github` gera e publica o conjunto na tag já existente. Mantenha os arquivos das Releases anteriores disponíveis para atualizações diferenciais.

O instalador com atualizações verifica o canal ao abrir o Aluguito, inclusive ao iniciar com o Windows. **Meu dia** mostra o status e oferece **Reiniciar e instalar** quando a atualização estiver pronta. Você também pode buscar manualmente em **Ajustes → Sobre**.

Para usar outro repositório em um fork, configure `ALUGUITO_UPDATE_GITHUB` como `dono/repositorio` e rode `npm run dist:installer` com a identidade de assinatura do seu projeto. Um canal HTTPS genérico pode usar `ALUGUITO_UPDATE_URL` e um certificado de assinatura de código.
