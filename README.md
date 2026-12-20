# Personal Blog (Quartz 5)

> “[One] who works with the door open gets all kinds of interruptions, but [they] also occasionally gets clues as to what the world is and what might be important.” — Richard Hamming

Личный блог и digital garden на базе [Quartz 5](https://quartz.jzhao.xyz/). Заметки хранятся в Markdown, а GitHub Actions публикует статический сайт на GitHub Pages.

## Локальная работа

### Первоначальная установка

Из корня блога выполни:

```sh
nvm install "$(cat .github/.nvmrc)"
nvm use "$(cat .github/.nvmrc)"
git clone --depth 1 --branch v5.5.0 https://github.com/jackyzha0/quartz.git .quartz-engine
cd .quartz-engine
npm ci
ln -s ../quartz.config.yaml quartz.config.yaml
cp ../quartz/styles/custom.scss quartz/styles/custom.scss
npm run quartz -- plugin install --from-config
```

Quartz находится в локальной папке `.quartz-engine/`, версия Node.js указана в `.github/.nvmrc`. Движок читает конфигурацию блога через символическую ссылку. Собственные стили копируются в движок, чтобы SCSS-импорты разрешались относительно исходников Quartz. Служебный `quartz.lock.json`, содержащий в том числе локальные пути, создаётся внутри `.quartz-engine/`.

### Предпросмотр и сборка

Из корня блога:

```sh
cd .quartz-engine
cp ../quartz/styles/custom.scss quartz/styles/custom.scss
npm run quartz -- build --serve --directory ../content
```

Сайт открывается на http://localhost:8080. Изменения в `content/` автоматически пересобираются.

Для разовой сборки в `.quartz-engine/public/` используй ту же команду без `--serve`. После изменения собственных стилей скопируй SCSS снова перед запуском предпросмотра.

## Структура

- `content/` — заметки Obsidian.
- `quartz.config.yaml` — конфигурация сайта и расположение компонентов.
- `quartz/styles/custom.scss` и `quartz/static/` — собственные стили и статические ресурсы.
- `plugins/` — собственные TypeScript-плагины. Каждый плагин хранит свои `package.json` и `package-lock.json` внутри своей папки.
- `.github/` — конфигурация Node.js и workflow публикации.

`.quartz-engine/` — локальная установка, кеш, lockfile и результаты сборки, исключённые из Git. Если добавишь собственные статические ресурсы в `quartz/static/`, скопируй их в локальный движок (`cp -R ../quartz/static/. quartz/static/` из `.quartz-engine/`). CI делает это автоматически.

## Собственные плагины

Папка `plugins/example-card/` содержит минимальный пример компонента. Чтобы показать его на сайте, поставь `enabled: true` у `../plugins/example-card` в `quartz.config.yaml`.

```yaml
plugins:
  - source: ../plugins/example-card
    enabled: true
    layout:
      position: left
      priority: 40
```

Quartz разрешает путь относительно папки движка. Из `.quartz-engine/` выполни:

```sh
npm run quartz -- plugin install --from-config
```

При первоначальной установке Quartz подключит локальный пакет и соберёт его, если ещё нет `dist/`. Новые плагины можно создавать по образцу или с использованием [официального шаблона](https://github.com/quartz-community/plugin-template). После изменения исходников плагина собери его (`npm ci` при необходимости, затем `npm run build` внутри пакета) и перезапусти предпросмотр.

## Обновление движка и публикация

В CI версия Quartz указана в `.github/workflows/deploy.yml`, сейчас `v5.5.0`. При обновлении версии переключи локальный движок на тот же тег и переустанови его зависимости. Workflow запускает штатный Quartz CLI и публикует сайт на GitHub Pages при пуше в ветку `main`. В настройках GitHub Pages источником должен быть выбран GitHub Actions.
