# Login aceito sem carregar perfil

Diagnóstico e correção validados em 08/12/2026. Publicação exclusiva do frontend autorizada pelo usuário após a validação. Branch isolada: `fix/login-profile-after-session-expiry`, baseada em `origin/master` (`ec10673`), sem estoque, notificações, pagamentos ou termos ainda em desenvolvimento.

## Evidência

O site e a consulta pública de planos responderam. Os registros HTTP recentes do BFF mostraram múltiplos `POST /users/login` com 201, sem a consulta de perfil em seguida em um dos clientes; outro cliente conseguiu carregar perfil, condomínio e reservas depois de novas tentativas. Isso não comprova falha de senha, cadastro ou banco. Os erros de perfil sem token antes do login não representam indisponibilidade geral.

O bundle publicado `/assets/index-CwpgTWSs.js` contém a mesma implementação de `useUserProfile` do código base. A reprodução em navegador executou esse bundle com respostas da API totalmente interceptadas: sessão previamente encerrada, login respondendo 201 e zero requisições para `/users/profile`. A interface mostrou o alerta genérico de credenciais. Nenhuma senha real, conta de cliente, cobrança ou escrita na API de produção foi usada na reprodução.

## Causa

Depois do logout por inatividade/expiração, `AuthContext` desabilita o hook de perfil com `token=null`. O login aceito tenta obter o perfil chamando o `mutate` ligado a esse hook. O SWR com chave nula não executa a função passada para esse `mutate` e devolve `undefined`. Assim, a requisição sequer acontece, e o erro local é apresentado como falha de credenciais. O fluxo só reativa a chave depois de confirmar o perfil, formando a dependência circular. Dependendo da sessão previamente disponível e do recarregamento da aba, o problema não aparece, explicando a intermitência observada.

## Correção

`fetchProfile` usa o `mutate` de `useSWRConfig` com a chave explícita do endpoint. A consulta do perfil da sessão recém-criada ocorre mesmo com o hook anterior desabilitado, mantém autenticação/fallback existentes e atualiza o cache da aplicação. A sessão só é confirmada depois de receber o perfil real.

Falha após o login aceito tem código `SESSION_CONFIRMATION_FAILED` e mensagem de perfil indisponível, separada de credenciais inválidas. Uma resposta 401 real do login continua sem conceder acesso. Não há mudança de prazo da sessão, JWT, permissões, banco, assinatura ou regras do cliente legado.

## Validação

- Reprodução antes da correção no bundle de produção: login 201, nenhuma consulta de perfil e alerta genérico.
- Os quatro testes de regressão novos falharam antes da correção e passaram depois. Testes anteriores de normalização de erros foram preservados.
- 161 testes do frontend base aprovados, TypeScript sem erros e build concluído.
- Navegador com serviços interceptados: inatividade, expiração, sessão anônima, indisponibilidade de perfil seguida de recuperação, fallback bearer, perfil lento e senha realmente incorreta. Nos seis fluxos válidos, o perfil foi consultado e o dashboard carregou; senha incorreta permaneceu bloqueada. O SWR pode executar sua revalidação normal após reativar a chave.
- Nenhuma alteração na API, no BFF, no Railway ou no banco de produção. A publicação autorizada se limita à correção de login do frontend; a validação de navegador usa respostas interceptadas, sem credenciais reais.

Contorno temporário: depois de um login aceito, recarregar a página ou abrir o site em outra aba pode permitir o bootstrap da sessão já criada. Isso não substitui a correção do fluxo.
