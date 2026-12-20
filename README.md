# Personal Blog (Quartz 5)

> “[One] who works with the door open gets all kinds of interruptions, but [they] also occasionally get clues as to what the world is and what might be important.” — Richard Hamming

Личный блог и digital garden на базе [Quartz 5](https://quartz.jzhao.xyz/). Заметки хранятся в Markdown, а GitHub Actions публикует статический сайт на GitHub Pages.

## Локальная работа

Рекомендуется Node.js 24 (Quartz требует не ниже 22.22) и npm 10.9.2 или новее.

```sh
npm ci
npm run dev
```

При первом запуске `dev` скачивает зафиксированную версию Quartz в `.quartz-engine/` и устанавливает зависимости. Сайт открывается на http://localhost:8080. Изменения в `content/` автоматически пересобираются.

Для разовой сборки в `public/` выполни `npm run build`. После изменений конфигурации, SCSS или исходников плагинов перезапусти `npm run dev`, чтобы применить их к предпросмотру.

## Структура

- `content/` — заметки Obsidian.
- `quartz.config.yaml` — конфигурация сайта и расположение компонентов.
- `quartz/styles/custom.scss` и `quartz/static/` — собственные стили и статические ресурсы.
- `plugins/` — собственные TypeScript-плагины, каждый со своим `package.json` и `package-lock.json`.
- `.quartz-engine/` и `.quartz-runtime/` — автоматически созданные локальные файлы, исключённые из Git.

## Собственные плагины

Папка `plugins/example-card/` содержит минимальный пример компонента. Чтобы показать его на сайте, поставь `enabled: true` у `./plugins/example-card` в `quartz.config.yaml` и запусти `npm run dev`.

```yaml
plugins:
  - source: ./plugins/example-card
    enabled: true
    layout:
      position: left
      priority: 40
```

Новый плагин можно создать по образцу или на основе [шаблона Quartz](https://github.com/quartz-community/plugin-template). Плагину нужен `npm run build`: перед сборкой сайта скрипт установит его зависимости по lockfile и скомпилирует исходники. При создании пакета сначала сформируй его `package-lock.json` командой `npm install` в папке плагина. При необходимости пример проверяется командой `npm --prefix plugins/example-card run check` после установки его зависимостей.

Пути к собственным плагинам в конфиге указываются относительно корня блога. `npm run quartz:prepare` формирует конфигурацию с абсолютными путями для конкретного окружения. GitHub Action использует её при сборке, поэтому плагины загружаются из текущего checkout блога, включая локально изменённые исходники при предпросмотре.

## Обновление движка и публикация

Версия Quartz задаётся в `package.json` (`config.quartzVersion`). После её изменения локальная сборка загрузит эту же версию, которую использует GitHub Action. По умолчанию стандартные плагины поставляются с зафиксированной версией движка. Для внешних плагинов можно дополнительно хранить `quartz.lock.json` с их версиями; локальные пути генерируются заново при каждой сборке.

Workflow `.github/workflows/deploy.yml` собирает сайт на GitHub Actions, а публикация на Pages выполняется при пуше в основную ветку. В настройках GitHub Pages источником должен быть выбран GitHub Actions.
