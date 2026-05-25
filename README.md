# TO Aqui - Locadora de Veículos

Sistema simples de locação de carros desenvolvido para o projeto do Senai.

## Funcionalidades

- Cadastro e gerenciamento de carros, marcas e modelos
- Cadastro e edição de pessoas com validação de CPF, idade mínima e consulta por CEP via API ViaCEP
- Registro de locações apenas para pessoas ativas e carros disponíveis
- Cálculo de diárias considerando dia de início e dia de entrega como diárias
- Pesquisa de locações abertas por CPF
- Finalização de locações ainda não finalizadas
- Relatório de locações por intervalo de datas
- Persistência de dados via `localStorage`

## Como usar

1. Abra `index.html` em um navegador compatível.
2. Navegue entre as abas: `Locação`, `Carros`, `Pessoas` e `Relatório`.
3. Use os formulários para cadastrar, editar e gerenciar dados.

## Observações

- Os dados são salvos no `localStorage` do navegador, então o histórico do sistema permanece disponível enquanto o armazenamento não for limpo.
- A consulta de CEP utiliza a API pública do `viacep.com.br`.

## Estrutura de arquivos

- `index.html` - página principal com navegação por abas
- `pages/` - páginas de conteúdo carregadas dinamicamente
- `js/` - lógica de aplicação e persistência
- `estilo.css` - estilos personalizados

## Requisitos

- Navegador web moderno com suporte a JavaScript
- Conexão com a internet para consultas de CEP
