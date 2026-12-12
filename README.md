# FINANCI — Controle financeiro pessoal

Aplicativo web responsivo com páginas independentes, Firebase Authentication, Cloud Firestore e instalação PWA.

## O que está implementado

- Cadastro, login, logout e recuperação de senha por e-mail.
- Dados separados por UID em `users/{uid}`.
- Dashboard mensal com entradas, saídas, saldo, contas pendentes, parcelas pagas, vencimentos e movimentações recentes.
- Cadastro, edição e exclusão de contas.
- Parcelamentos com valor da parcela informado manualmente, avanço mensal do vencimento, registro transacional de pagamento e opção de desfazer o pagamento mais recente.
- Histórico individual das parcelas em `accounts/{accountId}/payments`.
- Cadastro, edição e exclusão de entradas e saídas.
- Relatório mensal com filtro de mês, totais e histórico.
- Layout adaptado a celular e navegação inferior.
- Manifest e Service Worker para instalação PWA.

## 1. Configurar o Firebase

1. Crie ou escolha um projeto Firebase exclusivo para o FINANCI. Não use as credenciais do FoodHub ou do Dom Alfa.
2. No Firebase Console, adicione um aplicativo Web.
3. Abra o arquivo `firebase-config.js` que já acompanha o ZIP (ele contém apenas campos de exemplo). Se ele não estiver presente, copie `firebase-config.example.js` e renomeie a cópia para `firebase-config.js`.
4. Substitua os valores de exemplo pela configuração Web do seu projeto Firebase.
5. Em Authentication > Sign-in method, habilite **E-mail/senha**.
6. Em Firestore Database, crie o banco de dados.
7. Abra a aba Regras e publique o conteúdo de `firestore.rules`.

A configuração Web do Firebase é enviada ao navegador e não substitui autenticação nem regras de segurança. Não coloque chaves privadas de servidor no frontend; as regras do Firestore são essenciais para proteger os dados.

## 2. Executar localmente

Não abra os arquivos com `file://`. Use um servidor local, por exemplo:

- VS Code: extensão **Live Server**, clique com o botão direito em `login.html` e escolha Open with Live Server.
- Ou, se tiver Python instalado, dentro da pasta do projeto execute `python -m http.server 5500` e abra `http://localhost:5500/login.html`.

Antes, confirme que `firebase-config.js` existe e está preenchido.

## 3. Publicar

### Firebase Hosting

1. Instale o Firebase CLI: `npm install -g firebase-tools`.
2. Execute `firebase login`.
3. Na pasta do projeto, execute `firebase init hosting`.
4. Selecione o projeto FINANCI e defina a pasta atual (`.`) como public directory.
5. Configure como aplicação de página única? **Não** (as páginas HTML são independentes).
6. Publique com `firebase deploy --only hosting`.

Se o assistente criar `firebase.json`, mantenha a pasta pública como `.` e não configure rewrite para uma única página.

### GitHub Pages

1. Copie o conteúdo da pasta `financi` para a raiz de um repositório GitHub.
2. Adicione `firebase-config.js` com a configuração Web do FINANCI no conteúdo publicado (GitHub Pages é público; não coloque segredos de servidor nesse arquivo).
3. Em Settings > Pages, selecione a branch e a pasta raiz.
4. Salve e aguarde a publicação.

Para um app financeiro que será usado por outras pessoas, Firebase Hosting costuma ser mais simples para controlar a implantação. O Firestore continua protegido pelas regras, independentemente do host.

## 4. Instalar no celular

1. Publique o site em HTTPS (ou teste em `localhost`).
2. Abra o endereço no Chrome/ navegador compatível do celular.
3. Android/Chrome: menu ⋮ > **Instalar aplicativo** ou **Adicionar à tela inicial**.
4. iPhone/Safari: Compartilhar > **Adicionar à Tela de Início**.

## Estrutura de dados

```text
users/{uid}
  name, email, createdAt
  accounts/{accountId}
    name, totalAmount, installmentsTotal, installmentsPaid,
    installmentAmount, dueDate, nextDueDate, category, status
    payments/{parcela-0001}
      number, amount, paidAt, paidDate, previousDueDate
  movements/{movementId}
    description, amount, date, type, category
```

Cada leitura e gravação usa o UID autenticado. As regras negam acesso aos caminhos fora da estrutura permitida e só autorizam o próprio usuário.

## Observações importantes

- O valor informado por parcela é respeitado. O total da conta é calculado pela multiplicação do valor da parcela pela quantidade; para preservar o total, o FINANCI só ajusta eventual diferença de centavos na última parcela quando necessário.
- O pagamento de parcela usa transação do Firestore e ID determinístico por número de parcela para evitar duplicidade em cliques repetidos ou concorrentes.
- Ao desfazer, o sistema remove apenas a última parcela paga e restaura o vencimento anterior.
- Para preservar o histórico, depois do primeiro pagamento não é permitido alterar valor total ou quantidade de parcelas da conta. Edite esses dados antes do primeiro pagamento ou cadastre uma nova conta corrigida.
- O relatório mensal considera movimentações pela data registrada e parcelas pela data efetiva do pagamento. Uma conta pendente aparece no mês em que seu próximo vencimento está previsto.
- O cache PWA mantém a estrutura do aplicativo disponível, mas operações financeiras exigem conexão com o Firestore. Este projeto não promete gravação offline/sincronização automática.
- A configuração Firebase ainda precisa ser inserida e testada no projeto Firebase do proprietário. Nenhuma credencial foi inventada ou incluída.

## Testes recomendados antes de uso diário

1. Criar duas contas de usuário diferentes e confirmar que uma não acessa os dados da outra.
2. Criar conta parcelada de R$ 2.400 em 12 vezes e pagar quatro parcelas: devem restar oito e o vencimento deve avançar mês a mês.
3. Clicar duas vezes rapidamente em “Marcar paga” e confirmar que somente uma parcela é registrada.
4. Desfazer o último pagamento e confirmar que a quantidade e o vencimento voltam corretamente.
5. Registrar entrada e saída em meses diferentes e conferir os filtros mensais.
6. Testar login, logout, recuperação de senha, atualização da página e instalação PWA em HTTPS.

O ZIP foi validado quanto à estrutura e sintaxe dos módulos JavaScript. O funcionamento real do Authentication/Firestore depende da configuração do projeto Firebase e de testes com suas credenciais.

## Acesso sem tela de login (modo pessoal)
O FINANCI inicia uma sessão anônima do Firebase automaticamente. Não é necessário e-mail ou senha. No Firebase Console do projeto `fina-72f2d`, abra **Authentication → Sign-in method** e habilite **Anonymous (Anônimo)**. Mantenha as regras de Firestore do projeto: elas exigem usuário autenticado e limitam cada pessoa ao próprio UID; não abra o banco publicamente.

A sessão anônima fica salva neste navegador. Se os dados do site/navegador forem apagados, ou se você trocar de navegador/dispositivo, poderá perder o acesso aos dados vinculados àquela sessão. O modo sem login não oferece recuperação de conta. Para uso em mais de um dispositivo ou recuperação garantida, será necessário vincular a sessão a uma conta posteriormente.


## Melhorias desta versão
- Confirmações de pagamento, exclusão e desfazer usam caixas personalizadas do FINANCI.
- Cadastro de contas permite informar o valor original, a quantidade de parcelas e o valor exato de cada parcela. O FINANCI calcula o total efetivo e mostra a diferença como taxa/juros ou desconto. Exemplo: R$ 1.500,00 em 3 parcelas de R$ 512,00 resulta em total de R$ 1.536,00 e R$ 36,00 de taxa/juros.
- O botão "Ativar notificações" pede permissão e verifica contas que vencem hoje ou em 3 dias quando o app é aberto.

### Limite das notificações
Esta versão verifica vencimentos ao abrir/usar o aplicativo. Para enviar notificações push com o FINANCI totalmente fechado, ainda é necessário configurar Firebase Cloud Messaging (chaves VAPID) e um serviço de envio no servidor (por exemplo, Cloud Functions). A permissão do navegador, sozinha, não agenda notificações confiáveis em segundo plano.
