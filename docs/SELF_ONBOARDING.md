# Cadastro de condomínio e widget de trial

O signup usa o catálogo servido pelo BFF em /onboarding/plans e envia os campos completos para /onboarding/organizations, com chave de idempotência mantida nas tentativas da mesma operação. A API determina preço, papel administrativo e datas do trial. O catálogo local serve apenas de apresentação enquanto a requisição carrega; a submissão exige catálogo atual e onboarding habilitado na API.

Após salvar, a tela pede confirmação de e-mail e limpa as senhas do formulário. O link recebido abre /signup/verify com token no fragmento da URL. O visitante confirma explicitamente; a sessão é estabelecida pelo BFF, e o frontend entra em /dashboard. Essa rota é pública, e o sanitizador genérico de tokens não remove o fragmento antes de a página de confirmação carregá-lo. No sucesso o token é removido da URL.

O TrialNotice aparece no topo de todas as telas administrativas. Usa trialEndsAt e serverTime retornados pela API, atualiza o relógio a cada minuto, destaca os últimos três dias e mantém o botão de planos após o vencimento. Organizações legadas sem assinatura não recebem um trial artificial nem veem o widget ou seu botão de contratação. Respostas antigas sem status explícito de assinatura também não exibem o widget, mesmo que contenham datas de trial. A restrição de acesso é aplicada pelo backend, não pelo widget.

/admin/plans mostra os planos por faixa, mensal/anual e valores atuais. Quando a cobrança está habilitada na API, abre Stripe Checkout somente com cartão; quando desabilitada, preserva o registro de intenção de contratar. Inclui histórico, situação do pagamento, WhatsApp e portal de gerenciamento. /admin/plans/return consulta a confirmação no backend; o retorno do navegador não ativa acesso. Trial com cartão cadastrado continua até o término original; assinatura paga ativa remove o convite de trial. Organizações legadas não entram em contratação. Ver [guia da integração Stripe](../../grillrentapi/docs/STRIPE_BILLING.md).

Publicar depois da migration/API/BFF descritas em grillrentapi/docs/SELF_ONBOARDING.md. O cadastro só será aceito quando a API estiver com SELF_ONBOARDING_ENABLED=true e o serviço de e-mail configurado.

Validação local: build Vite, testes do relógio do trial e fluxo completo em navegador com API/BFF/PostgreSQL isolados e envio de e-mail simulado. A checagem completa de TypeScript ainda possui os erros preexistentes em NoticeForm, AuthContext, AdminResidents e Notices; os arquivos novos não adicionaram erros na checagem realizada.

Endereço no cadastro: CEP com máscara e consulta automática pelo BFF 400 ms após o visitante parar de digitar os oito dígitos, sem botão ou necessidade de sair do campo. Logradouro, bairro, cidade e UF são preenchidos e ficam somente para leitura. Apenas CEP e número podem ser editados. Número separado, preservado durante a busca; respostas atrasadas de outro CEP são descartadas. A revisão e a submissão incluem os campos separados. Antes de usar essa versão com a base existente, aplicar a migration/SQL de endereço e correção de unicidade em grillrentapi/docs/ORGANIZATION_ADDRESS.sql.

Reenvio de confirmação: o botão exibe contagem regressiva e fica desabilitado por 60 segundos após cadastro/tentativa de envio. A API informa o prazo restante quando ainda há bloqueio (`status: cooldown`, `retryAfterSeconds`); falhas no provedor retornam HTTP 503 com `VERIFICATION_EMAIL_FAILED`, exibido na tela sem confirmar sucesso. A resposta para dados sem cadastro pendente permanece genérica. Um novo envio invalida o link anterior.

## Próxima entrega: pagamentos de assinaturas

O [plano central de pagamentos](../../grillrentapi/docs/PAYMENTS_PLAN.md) registra a decisão de concluir primeiro as assinaturas do Seu.Zé e adiar pagamentos de reservas. Provedor definido: Stripe com assinatura por cartão, sem Pix nesta entrega. Inclui regras comerciais, migrations, checkout, webhooks, renovação, cancelamento, conciliação e critérios de lançamento. A implementação local está descrita no [guia Stripe](../../grillrentapi/docs/STRIPE_BILLING.md); sandbox da conta e ativação comercial ainda estão pendentes.

Configurações inclui o card permanente **Meu plano** para organizações do self-onboarding. Mostra plano, valor/ciclo, situação e próxima cobrança (ou fim do período pago em caso de cancelamento). O link abre /admin/plans, que apresenta plano atual, periodicidade, valor, histórico de faturas e portal de cartão/cancelamento. Organizações legadas e respostas antigas sem estado explícito de assinatura não exibem esse card.
