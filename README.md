# Personal Blog (Quartz v5)

> “[One] who works with the door open gets all kinds of interruptions, but [they] also occasionally gets clues as to what the world is and what might be important.” — Richard Hamming

## EN

This repository is my personal blog / [digital garden](https://jzhao.xyz/posts/networked-thought) built with **Quartz v5**.

I use it to:

* write notes in Markdown
* connect ideas through links
* publish everything as a static website

🔗 Documentation of original project: https://quartz.jzhao.xyz/

---

## RU

Этот репозиторий — мой личный блог / [digital garden](https://jzhao.xyz/posts/networked-thought) на базе **Quartz v5**.

Я использую его чтобы:

* писать заметки в Markdown
* связывать идеи ссылками
* публиковать всё как статический сайт

🔗 Документация оригинального проекта: https://quartz.jzhao.xyz/

### Локальный просмотр

Для первой установки из корня репозитория используй Node.js 24 и Quartz той же версии, что в GitHub Actions.

```sh
git clone --depth 1 --branch v5.5.0 https://github.com/jackyzha0/quartz.git .quartz-engine
cd .quartz-engine
npm ci
npm install --no-save --ignore-scripts --no-audit --no-fund @quartz-community/graph@1.1.2
ln -s ../quartz.config.yaml quartz.config.yaml
npm run quartz -- plugin install --from-config
```

Для запуска из `.quartz-engine/` скопируй стили и открой [локальный блог](http://localhost:8080/personal_blog/). Префикс пути совпадает с GitHub Pages.

```sh
cp ../quartz/styles/custom.scss quartz/styles/custom.scss
npm run quartz -- build --serve --directory ../content --baseDir /personal_blog
```
