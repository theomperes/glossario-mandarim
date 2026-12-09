# Glossário de Mandarim — publicação automática (GitHub Pages)

Esta pasta já é um repositório pronto. Cada `git push` na branch `main` dispara o
GitHub Actions, que (1) valida os dados e (2) publica a pasta `site/` em
`https://theomperes.github.io/glossario-mandarim/`.

```
glossario-site/
├── .github/workflows/deploy.yml   ← automação (validar → publicar)
├── scripts/validar.mjs            ← checa ids, categorias, registro e chaves expostas
└── site/                          ← o que vai para a internet
    ├── index.html                 ← página (antes glossario.html)
    ├── dados/glossario-dados.js   ← termos (o único arquivo a editar no dia a dia)
    ├── manifest.webmanifest       ← nome, ícone e cores do aplicativo
    ├── sw.js                      ← service worker: funciona sem internet
    └── icones/                    ← ícones 192, 512 e "maskable" (Android)
```

## Configuração (uma vez só, ~5 minutos)

1. Crie um repositório **público** chamado `glossario-mandarim` em https://github.com/new
   (sem README, sem .gitignore). Pages em repositório privado exige plano pago,
   e o site fica público de qualquer forma.
2. No Terminal do Mac, dentro desta pasta:
   ```bash
   git init -b main
   git add .
   git commit -m "Glossário: primeira versão publicada"
   git remote add origin https://github.com/theomperes/glossario-mandarim.git
   git push -u origin main
   ```
3. No repositório: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Aba **Actions**: rode de novo o workflow "Publicar glossário" (botão *Run workflow*)
   se o primeiro push foi feito antes do passo 3. Em ~1 minuto o link aparece no resumo do job.
5. Abra o site, clique em **🔑 Chave TTS** e cole sua chave VoiceRSS. Ela fica salva só
   naquele navegador (repita uma vez em cada aparelho).

## Uso no dia a dia

1. Edite `site/dados/glossario-dados.js` (copie um termo, troque os campos).
2. Opcional: `node scripts/validar.mjs` para conferir antes de enviar.
3. `git add . && git commit -m "Novos termos" && git push`
4. Se a validação falhar, o site antigo continua no ar e a aba Actions mostra o erro
   (ex.: id repetido, categoria inexistente, chave de API no código).

Para testar localmente, `site/index.html` continua abrindo com duplo clique (file://).

## Sobre a chave VoiceRSS

A chave saiu do código: um site público expõe tudo o que está no HTML, e qualquer
visitante poderia gastar as 350 requisições diárias. Como a chave antiga
(`dd74…`) já esteve em arquivos locais, regenere-a em https://www.voicerss.org/ antes
de publicar. O validador bloqueia o deploy se encontrar uma chave fixa no código.

## Instalar como aplicativo no Samsung Galaxy S24

O site é um PWA (aplicativo web): depois de publicado, pode ser instalado e abre em
tela cheia, com ícone próprio, e funciona sem internet (exceto o áudio).

**Chrome (recomendado)**
1. Abra `https://theomperes.github.io/glossario-mandarim/` no Chrome do celular.
2. Toque em **⋮ → Adicionar à tela inicial → Instalar** (ou no aviso "Instalar app"
   que o Chrome pode mostrar sozinho).
3. O ícone vermelho 汉 (hàn — chinês) aparece na gaveta de apps e na tela inicial.

**Samsung Internet**
1. Abra o mesmo endereço.
2. Toque no ícone de download/instalar na barra de endereço ou em **≡ → Adicionar página a → Tela inicial**.

Atualizações: com internet, o app sempre carrega a última versão publicada; sem internet,
usa a última cópia salva. A chave VoiceRSS precisa ser colada uma vez dentro do app (🔑).
