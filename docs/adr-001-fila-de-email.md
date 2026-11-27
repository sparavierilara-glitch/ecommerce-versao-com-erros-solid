# ADR 001 — Fila de e-mail com Redis

## Contexto

Atualmente, o envio de e-mail acontece diretamente durante o processamento do pedido. Isso faz com que a API precise esperar o envio do e-mail para finalizar a requisição.

Essa situação pode aumentar o tempo de resposta e deixar o processamento do pedido dependente do serviço de e-mail.

## Decisão

Foi decidido utilizar o Redis como fila de processamento de e-mails.

A API salva o pedido no banco de dados e publica os dados necessários na fila Redis utilizando a operação `LPUSH`.

Um processo separado, chamado worker, consome os pedidos da fila utilizando `BRPOP` e realiza o envio do e-mail através do `NotificationService`.

O worker pode ser executado separadamente da API e também pode ser iniciado novamente caso seja interrompido.

## Consequências

- A API não precisa esperar o envio do e-mail para responder.
- Os pedidos aguardam na fila enquanto não há um worker disponível.
- O processamento dos e-mails fica separado do processamento das requisições.
- É possível executar mais de um worker para processar os pedidos.
- O Redis passa a ser uma dependência da aplicação para o processamento assíncrono.
- A fila Redis utilizada é uma lista, com inserção por `LPUSH` e consumo por `BRPOP`.