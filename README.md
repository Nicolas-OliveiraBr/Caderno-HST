# Caderno HST · versão 3.6

Aplicação React instalável para estudo de Higiene e Segurança do Trabalho. O servidor Node.js entrega a interface compilada, o catálogo e a integração de IA. O primeiro teste funciona sem conta, Supabase, cartão ou chave.

**Atualização para a v3.6:** pare o servidor com Ctrl+C e extraia o ZIP em uma pasta nova. Copie seu arquivo `.env` anterior para a nova pasta HST, ao lado de `server.js`. Execute `npm start` nessa pasta e abra o mesmo endereço no mesmo navegador para reencontrar o histórico. Se a interface antiga ainda aparecer, feche todas as abas e janelas do Caderno e abra novamente. As respostas salvas e as novas exibem a formatação Markdown. Enter envia a mensagem e Shift+Enter insere uma nova linha.


**Correção da v3.4.** A busca agora reconhece perguntas que escrevem o número da norma por extenso, como “Qual a norma regulamentadora número 6?”, e também variações como “NR-6”, “NR nº 6” e “norma regulamentadora seis”. Antes, a busca podia confundir a palavra “regulamentadora” com uma correspondência da NR-29 e não recuperar as páginas da NR-6. O guia local também apresenta uma explicação mais completa da NR-6. O cache do navegador foi atualizado para que a interface corrigida seja carregada.

**Correção da v3.6.** Perguntas amplas como “Quais são as normas regulamentadoras?” agora são respondidas diretamente pelo catálogo local, sem depender da geração da IA nem da validação de citações. A lista mostra todas as entradas e sinaliza as normas que o próprio arquivo local identifica como revogadas. Quando a pergunta pedir explicitamente apenas as vigentes, essas entradas são filtradas. A resposta inclui o link do catálogo oficial do MTE.

**Correção da v3.5.** O tutor não substitui mais uma resposta gerada por uma mensagem genérica só porque o modelo deixou de incluir a citação numérica ou usou o índice errado. Quando isso acontecer, a resposta é preservada e os trechos PDF recuperados são mostrados como referências relacionadas. Também foi corrigido o controle de marcadores: o tipo `[CONVERSA]` era removido antes da validação e podia fazer respostas sociais serem rejeitadas; agora o tipo é guardado separadamente. Se o modelo esquecer o marcador inicial, o texto não fica preso no estado “Aguardando o tutor”. A busca passou a selecionar páginas por relevância, incluir a página inicial da norma e extrair uma janela de texto ao redor dos termos úteis, em vez de escolher blocos arbitrários. O limite mínimo de saída da Groq agora é 2.048 tokens.


**Novidades da v3.3.** O tutor recebeu instruções para manter o foco em HST e NRs, aceitar cumprimentos, apresentações e perguntas sobre a conversa, e redirecionar pedidos externos. Em perguntas mistas, ele deve abordar a parte relacionada ao estudo. A classificação depende do modelo e pode falhar; teste as frases abaixo na sua conta. O servidor oculta o marcador interno e troca respostas classificadas como fora do escopo por um convite fixo para estudar HST. Essa alteração usa a mesma chamada de IA, sem uma segunda consulta para classificar.

A proposta visual combina azul-petróleo, superfícies claras ou azul-escuras e detalhes em âmbar. O compositor permanece centralizado na conversa vazia e ancorado no rodapé durante o chat. A entrada de mensagens tem uma transição de 500 ms. As respostas transmitidas são apresentadas gradualmente em intervalos de 45 ms, com aceleração para acompanhar textos longos. O pedido à IA começa imediatamente. A preferência do sistema por movimento reduzido desliga essas animações. Enter envia e Shift+Enter cria outra linha.

Para testar o catálogo, envie “Quais são as normas regulamentadoras?” e confira a lista e as observações de revogação. Para testar a busca por número, envie “Qual a norma regulamentadora número 6?” e confira se a resposta aponta para a NR-6 e seu PDF. Para testar o escopo, envie “Me dê uma receita de bolo”, “Oi”, “Explique a NR-6” e “Me dê uma receita e explique a NR-6”. Verifique o redirecionamento, a saudação, as referências e o foco na parte de HST, respectivamente. Para testar memória, diga “Estudo enfermagem” e depois “Que área eu disse que estudo?” na mesma conversa.

Validação desta edição: build do React e fluxo do servidor com provedor simulado, incluindo saudação, memória, referências e marcador de fora do escopo fragmentado. A validação visual no navegador não pôde ser concluída neste ambiente. A classificação com chave real deve ser conferida na conta do usuário.

**Se o Ollama estava lento no seu PC:** extraia esta versão em uma pasta nova. Faça primeiro o teste do guia local e, em seguida, ative o **Tutor Groq** na seção 2. O modelo da Groq roda na nuvem. O primeiro teste e a configuração da Groq dispensam a instalação do Ollama. Se um servidor anterior estiver na porta 3000, encerre-o com Ctrl+C antes de iniciar a nova versão. Use o mesmo endereço e navegador da versão 2 para reencontrar suas conversas.

## 1. Abrir pela primeira vez

1. No computador, instale o **Node.js 24 LTS** em https://nodejs.org/en/download. No Windows, use o instalador para o seu sistema e mantenha a opção de adicionar ao PATH. Feche e abra o terminal depois.
2. Extraia **todo o ZIP**. Abra a pasta **HST**, que contém `package.json`, `server.js` e `corpus.json`. No Windows, clique na barra de endereço dessa pasta no Explorador, digite `cmd` e pressione Enter.
3. Execute os dois comandos abaixo, um por vez. O primeiro deve mostrar v24.x. A interface já vem compilada. Você só precisa instalar pacotes npm se quiser editar a interface.

~~~sh
node -v
npm start
~~~

4. Mantenha o terminal aberto. A mensagem sobre a ausência do .env é esperada no primeiro teste. Acesse http://localhost:3000. Se o PowerShell bloquear npm.ps1, use `npm.cmd start`.
5. Confira **Guia local** no cabeçalho. Clique em **O que é EPI?**. A caixa sai do centro e permanece no rodapé. Abra o link do MTE. Clique em **Nova conversa**, consulte ergonomia e volte à conversa de EPI pelo histórico. Recarregue a página para conferir que a conversa e o tema persistem. Em telas menores, o menu fica no canto superior esquerdo.

## 2. Escolher como responder perguntas abertas

| Modo | O que precisa | Onde a pergunta é processada |
| --- | --- | --- |
| Guia local, padrão sem chave | Somente Node.js | Busca por número ou assunto no navegador |
| **Groq, opção para computadores lentos** | Conta GroqCloud elegível, chave com acesso ao modelo e internet no servidor | Na Groq. O texto aparece conforme chega |
| Ollama, IA local | Instalar o Ollama e baixar o modelo uma vez | No computador que roda o servidor. Sem chave ou cota diária de API |
| Gemini, IA na nuvem | Conta elegível e chave Gemini com cota disponível | No serviço do Google |
| OpenAI, opcional | Projeto de API com chave, saldo e acesso ao modelo | Na API OpenAI |

**Para uso escolar com menores, escolha o guia local ou o Ollama.** Os termos da API Gemini restringem seu uso em aplicativos destinados a menores de 18 anos ou que provavelmente serão acessados por eles. Consulte https://ai.google.dev/gemini-api/terms?hl=pt-br.

### Preparar o arquivo de configuração

Pare o servidor com Ctrl+C. Na pasta HST, faça uma cópia de `.env.example` chamada exatamente `.env`. Para o primeiro uso, execute o comando correspondente:

- Windows (CMD): `copy .env.example .env`
- Windows (PowerShell): `Copy-Item .env.example .env`
- macOS ou Linux: `cp .env.example .env`

Se já tiver criado o arquivo nesta pasta, edite a cópia existente para preservar suas chaves. No Windows, `notepad .env` abre o arquivo certo. Em outros sistemas, use um editor de texto. Guarde as chaves somente neste arquivo no computador servidor. Após cada alteração, salve, execute `npm start` e recarregue o navegador.

### Opção recomendada para evitar a demora da CPU · Groq

1. Acesse https://console.groq.com/ e entre ou crie sua conta. Conclua a verificação que o serviço solicitar. Se for usar em uma turma, confira a elegibilidade e as condições da instituição antes de enviar mensagens ao provedor. Para testar o aplicativo sem transmitir perguntas, use o guia local.
2. Abra **API Keys** em https://console.groq.com/keys. Selecione **Create API Key**, dê um nome como **Caderno HST**, confirme e copie o segredo exibido. Guarde-o somente no computador que roda o servidor. Os alunos que abrirem o chat nesse servidor não precisam de chave individual.
3. No terminal da pasta HST, pressione Ctrl+C se o site estiver rodando. No Windows (CMD), execute `copy .env.example .env` caso o arquivo ainda não exista e depois `notepad .env`. Substitua o valor de exemplo abaixo pela sua chave completa. Mantenha as demais linhas do arquivo.
~~~dotenv
AI_PROVIDER=groq
GROQ_API_KEY=cole_a_chave_aqui
GROQ_MODEL=openai/gpt-oss-20b
GROQ_MAX_TOKENS=2048
AI_TIMEOUT_SECONDS=300
~~~
4. Salve, feche o editor, rode `npm start` e abra http://localhost:3000. Recarregue a página. Confira **Tutor Groq** no cabeçalho. Envie **“Estou estudando enfermagem. Qual NR trata de EPI?”**. O texto chega em partes. Ao concluir, a resposta normativa deve ter links do MTE, ou o tutor informa que as referências foram insuficientes. A seção 3 testa a memória com uma segunda pergunta.
5. O rótulo Tutor Groq confirma a configuração local. Uma resposta concluída confirma que o serviço aceitou a chave e o modelo. Se houver erro, a mesma pergunta oferece **Tentar novamente** e **Usar guia local**. O botão **Parar** cancela a geração em andamento. O histórico guarda a pergunta para uma nova tentativa.
6. Consulte os limites efetivos da sua organização em https://console.groq.com/settings/limits. O modelo tem janela de 131.072 tokens, mas a conta também pode ter limites por minuto e por dia. Uma janela grande não aumenta a cota. Para uma resposta mais longa, tente primeiro “Continue a partir do último ponto”. Se houver cota suficiente, aumente `GROQ_MAX_TOKENS` para `3072` e reinicie. O limite de saída inclui o raciocínio do modelo. Se houver erro 429, aguarde a renovação indicada no painel ou reduza a saída e o tamanho da pergunta. Para ampliar a cota contratada, confira o plano e os preços no painel antes de ativar cobrança. O aplicativo não cria assinaturas.

Documentação do provedor: https://console.groq.com/docs/quickstart · https://console.groq.com/docs/model/openai/gpt-oss-20b · https://console.groq.com/docs/rate-limits.

### Opção A · Ollama, IA sem cota de provedor

1. Instale o Ollama no **mesmo computador em que está a pasta HST**, em https://ollama.com/download. Abra o aplicativo. No Linux, se o serviço estiver parado, execute `ollama serve` e deixe esse terminal aberto. Se a porta 11434 já estiver em uso pelo Ollama, o serviço já está rodando.
2. Em outro terminal, execute `ollama pull qwen3:4b`. Aguarde a conclusão do download, que ocupa alguns gigabytes. Execute `ollama list` e confirme a presença de qwen3:4b. Você pode testar o modelo com `ollama run qwen3:4b`, digitar “Olá” e depois `/bye`.
3. No .env do Caderno, ajuste estas duas linhas:
~~~dotenv
AI_PROVIDER=ollama
OLLAMA_MODEL=qwen3:4b
~~~
4. Execute `npm start` na pasta HST. Abra http://localhost:3000. O cabeçalho deve mostrar **Tutor local · IA**. Faça o teste de memória da seção 3.
5. O celular pode usar essa IA pela rede local. Basta manter o computador e o Ollama ligados. A velocidade e a memória disponível dependem do hardware. O servidor mostra o texto conforme ele chega. Com geração em CPU, a leitura inicial do prompt ainda pode demorar. Para verificar o caminho sem o site, rode `ollama run qwen3:4b "Responda apenas: pronto /no_think"` e compare o tempo até a primeira palavra. Se também demorar, o modo Groq elimina essa etapa de geração no seu computador. Se faltar memória, feche programas pesados ou use o guia local. O modelo e as dependências já baixados podem ser usados sem acesso à internet.

Referências: https://docs.ollama.com/quickstart e https://ollama.com/library/qwen3:4b.

### Opção B · Gemini com cota gratuita para uso elegível

1. Entre com sua conta Google no https://aistudio.google.com/apikey e aceite os termos, se for elegível.
2. Clique em **Criar chave de API**. Selecione o projeto padrão ou crie um projeto, dê um nome a ele e selecione-o. Se um projeto existente não aparecer, abra a área **Projetos** do AI Studio, importe-o e volte à tela de chaves. Em conta institucional, o administrador pode precisar liberar o serviço.
3. Copie a chave criada e coloque-a na linha GEMINI_API_KEY do .env. A configuração deve ficar como no exemplo, substituindo o texto de exemplo pela chave inteira:
~~~dotenv
AI_PROVIDER=gemini
GEMINI_API_KEY=cole_sua_chave_aqui
GEMINI_MODEL=gemini-3.1-flash-lite
~~~
4. Para usar a faixa gratuita, selecione um projeto no nível gratuito. Verifique os limites que aparecem em https://aistudio.google.com/rate-limit. A cota varia por modelo e projeto. Criar outra chave no mesmo projeto compartilha a mesma cota. Confira os valores e o uso de dados da faixa gratuita em https://ai.google.dev/gemini-api/docs/pricing?hl=pt-br. Use exemplos fictícios e evite dados pessoais.
5. Reinicie o servidor e recarregue a página. Confira **Tutor Gemini**. Faça a pergunta de teste abaixo. O nome do modo indica qual integração está configurada; a primeira resposta confirma a comunicação. O aplicativo usa geração de texto e fornece os trechos dos PDFs em cada consulta. A pesquisa Google integrada não é necessária.

### Opção C · Manter a OpenAI de uma instalação anterior

Selecione `AI_PROVIDER=openai`. Copie a configuração de OPENAI_API_KEY e OPENAI_MODEL do seu .env anterior. Se precisar criar a chave, entre em https://platform.openai.com/api-keys, selecione seu projeto, crie uma chave secreta e copie-a uma vez para o .env. Confira o faturamento do projeto no painel da API. Escolha um modelo de texto com acesso à Responses API. A versão 3 fornece as fontes ao modelo e dispensa o filtro de pesquisa da versão anterior. Reinicie o servidor e confirme **Tutor OpenAI** no cabeçalho.

## 3. Testar a memória e as referências

1. Com um tutor de IA ativo, envie: **“Estou estudando enfermagem. Explique o que é EPI usando um exemplo da minha área.”** Confira as referências numeradas e os links.
2. Na mesma conversa, pergunte **“Que área eu disse que estudo?”**. O servidor envia os turnos anteriores da conversa ativa. Feche e abra a página para continuar.
3. Comece outra conversa e pergunte **“Eu já disse aqui qual área estudo?”**. O aplicativo envia somente as mensagens desta nova conversa.
4. Para apagar uma conversa, abra-a e clique em **Apagar**. O histórico fica no armazenamento local do navegador. Outro aparelho, navegador, perfil ou endereço de acesso tem seu próprio histórico. Apagar os dados do site também apaga suas conversas. A janela anônima pode descartá-las ao fechar. Nos modos de nuvem, o provedor recebe as mensagens da conversa ativa e os trechos de referência. O guia local faz busca de catálogo e não gera respostas personalizadas.

**Como as fontes funcionam.** O catálogo contém 38 entradas com links específicos para o MTE. NR-2 e NR-27 são identificadas como revogadas. O pacote contém a extração de texto de 51 PDFs oficiais, abrangendo as outras 36 numerações e anexos selecionados, consultados em 11/11/2026. O servidor seleciona páginas por termos, número da NR e contexto. Ele mostra os links das referências indicadas na resposta. Um link identifica a página consultada. Confira o original, especialmente em tabelas, figuras, exceções e datas de vigência. Novas portarias publicadas após a coleta exigem atualizar a base. Catálogo oficial: https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes.

**Histórico e memória têm limites diferentes.** O histórico continua salvo no navegador até você apagá-lo ou o armazenamento ficar cheio. Para reduzir a espera e o consumo de tokens, o modo Groq envia até 11.000 caracteres das mensagens mais recentes e trechos de até cinco referências. O Ollama usa até 8.500 caracteres recentes, contexto de 8.192 tokens e saída de até 512 tokens. Quando o histórico é encurtado, os dois modos também preservam até 700 caracteres da primeira mensagem. Detalhes antigos podem sair do contexto; você pode repeti-los na conversa. Nenhum desses modos mistura conversas. OpenAI e Gemini preservam mais histórico por requisição e exibem o texto ao concluir.

**Tempo e fontes.** O prazo total padrão é cinco minutos. Um período de 90 segundos sem receber texto também encerra a tentativa; aumentar o prazo total no .env permite respostas mais longas enquanto chegam trechos. O texto em andamento é provisório. Ao final, o servidor confere se os números citados correspondem às fontes selecionadas. Essa checagem não avalia se cada frase interpreta a norma corretamente. Os links abrem páginas oficiais ou o PDF na página consultada.

## 4. Testar no celular ou tablet

1. Conecte o dispositivo e o computador à mesma rede Wi-Fi privada. No .env, ajuste `HOST=0.0.0.0` e mantenha `PORT=3000`. Reinicie o Node. Essa alteração permite que outros aparelhos da rede usem o servidor e a cota configurada.
2. No Windows, execute `ipconfig` e procure o **Endereço IPv4** do adaptador Wi-Fi. No macOS, veja Ajustes do Sistema → Wi-Fi → Detalhes → TCP/IP. No Linux, use `hostname -I`.
3. No navegador do celular, digite, por exemplo, **http://192.168.1.25:3000**, substituindo pelo IP do computador. Se o Windows pedir autorização de rede, permita o acesso do Node somente na rede privada. Redes de visitantes podem bloquear a comunicação entre dispositivos.
4. Teste a orientação retrato e paisagem, abra o menu, escreva uma pergunta e role a conversa. O compositor fica fora da área de rolagem. Em telas baixas, o início compacto acomoda o teclado. No formulário, Enter envia a mensagem e Shift+Enter cria outra linha.
5. Para voltar ao uso apenas no computador, restaure `HOST=127.0.0.1` e reinicie o servidor.

### Instalar como aplicativo no Android ou iPhone com HTTPS privado

Para experimentar no navegador do celular basta o Wi-Fi descrito acima. Para a instalação com suporte offline, siga este caminho com Tailscale Serve. Você precisa de permissão para instalar o cliente nos dois aparelhos.

1. No PC, volte para `HOST=127.0.0.1` no .env e reinicie o Caderno. Confirme que http://localhost:3000 abre. Mantenha o terminal do Node aberto.
2. Instale o Tailscale no computador e no celular a partir de https://tailscale.com/download. Faça login na mesma rede pessoal nos dois dispositivos. Ative a conexão no celular e aceite a configuração de VPN se solicitada.
3. Em **outro terminal no computador**, execute `tailscale serve 3000`. Se o comando exibir um link de configuração, abra-o, habilite o HTTPS para sua rede e execute o comando novamente se solicitado. Copie o endereço completo começando por https:// que aparecer. Deixe esse segundo terminal aberto também. O serviço fica disponível aos aparelhos autorizados na sua rede Tailscale.
4. No celular, abra o endereço HTTPS. Se o chat indicar “Origem inválida”, defina `APP_ORIGIN` no .env com o endereço HTTPS exato mostrado pelo comando, sem barra final. Reinicie o Node e repita a consulta.
5. Android (Chrome): menu ⋮ → **Instalar aplicativo** ou **Adicionar à tela inicial**. iPhone/iPad (Safari): botão de compartilhamento → **Adicionar à Tela de Início** → confirme **Adicionar**. Se houver a opção **Abrir como App da Web**, deixe-a ativada. Abra o ícone e envie uma pergunta.
6. Carregue o site pelo menos uma vez online para guardar a interface e o catálogo. Sem conexão, use o guia local. Para respostas de IA, o PC e o servidor precisam continuar ligados. Para encerrar a publicação privada, pressione Ctrl+C no terminal do Tailscale Serve.

Documentação do HTTPS privado: https://tailscale.com/docs/features/tailscale-serve.

## 5. Se algo falhar

| Sintoma | O que conferir |
| --- | --- |
| npm ou node não reconhecido | Instale o Node 24 e abra uma nova janela de terminal. |
| ENOENT ou package.json ausente | Abra o terminal na pasta HST extraída. |
| Porta em uso | Pare o outro servidor ou mude PORT para 3001 e acesse http://localhost:3001. |
| Cabeçalho continua em Guia local | Confira o nome .env (inclusive a extensão), a pasta, AI_PROVIDER e a chave do serviço escolhido. Reinicie o Node e recarregue a página. |
| A versão antiga está na tela | Feche todas as abas e janelas instaladas do Caderno e abra o endereço novamente para ativar a nova versão do cache. |
| Chave recusada / modelo indisponível | Confira se a chave pertence ao provedor selecionado e se o projeto tem acesso ao modelo. No Ollama, confirme o nome com ollama list. |
| Cota atingida | Consulte o painel do provedor. Para continuar sem cota de nuvem, use o guia ou selecione o Ollama. |
| O celular não conecta | Confira IP, porta, HOST, rede privada e firewall. localhost no celular aponta para o próprio celular. |

## 6. Alterar o código

A interface está em src/App.jsx e public/style.css. A busca local está em src/catalog.js. O servidor e a seleção das fontes estão em server.js e grounding.js. corpus.json guarda título, URL, número da norma e texto por página. Para atualizar uma norma, consulte o link do MTE em public/normas.json, confira a vigência, substitua a entrada correspondente pelas páginas da nova redação e reinicie o servidor.

Para editar o React, instale os pacotes e recompile na pasta HST:

~~~sh
npm ci
npm test
npm run build
npm start
~~~

Na distribuição de uma interface modificada, altere a versão do cache em public/sw.js. As animações respeitam a preferência do sistema por movimento reduzido.


## 7. Publicar no Vercel

Esta edição mantém a interface em React (`src/App.jsx`) e compila o bundle para `public/app.js`. Para o Vercel, as rotas do tutor ficam em funções Node.js independentes: `api/status.js` e `api/chat.js`. A lógica de conversa, recuperação das fontes e integração com os provedores continua compartilhada em `lib/chat-api.js`, `grounding.js` e `scope.js`. A verificação `/api/status` importa somente `lib/provider-config.js`, para não carregar a base documental inteira durante o health check.

1. Envie para o GitHub os arquivos do projeto, incluindo `api/`, `lib/` e `vercel.json`. **Não envie `.env`**.
2. No Vercel, importe o repositório. Use a raiz do projeto como **Root Directory**.
3. Configure `GROQ_API_KEY` em **Settings → Environment Variables**. Cadastre também `AI_PROVIDER=groq`, `GROQ_MODEL=openai/gpt-oss-20b`, `GROQ_MAX_TOKENS=2048` e `AI_TIMEOUT_SECONDS=55` (o projeto está configurado para o limite de 60 segundos do plano Hobby).
4. Marque os ambientes Production, Preview e Development conforme necessário e faça um novo deploy.
5. Teste `/api/status`: deve retornar JSON com `ai: true` e `provider: "groq"`. Depois envie uma pergunta pelo chat.

O Vercel executa as rotas de API no servidor, portanto a chave da IA não é colocada no React nem enviada ao navegador. O provedor `ollama` só funciona quando o servidor local consegue acessar o Ollama; não use `OLLAMA` apontando para `127.0.0.1` no Vercel. A duração máxima da função de chat está configurada para 60 segundos, adequada ao limite do plano Hobby. Planos com limites maiores podem elevar `maxDuration` e `AI_TIMEOUT_SECONDS` em conjunto.

Para testar localmente, mantenha seu `.env` apenas na máquina, instale as dependências (`npm ci`), compile (`npm run build`) e execute (`npm start`).
