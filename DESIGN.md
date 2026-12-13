---
version: alpha
name: Cream & Claret
description: Игривый, но серьёзный стиль трекера откликов. Светлый приглушённый кремовый фон, заметный голубой, бордовые кнопки и заголовки, один гротеск (Montserrat), скруглённые формы и дозированные мягкие градиенты.
colors:
  primary: "#4D0E12"
  on-primary: "#F9F6EC"
  secondary: "#A5BCD6"
  on-secondary: "#231815"
  tertiary: "#4A2E27"
  on-tertiary: "#F9F6EC"
  surface: "#F9F6EC"
  on-surface: "#231815"
  on-surface-muted: "#4A2E27"
  outline: "#4A2E27"
  outline-strong: "#231815"
  secondary-soft: "#D8E0E9"
  cream: "#F5EFC6"
  neutral-light: "#FAF8F5"
typography:
  display:
    fontFamily: Montserrat
    fontSize: 2.25rem
    fontWeight: 700
    lineHeight: 1.15
  headline-md:
    fontFamily: Montserrat
    fontSize: 1.5rem
    fontWeight: 700
    lineHeight: 1.25
  headline-sm:
    fontFamily: Montserrat
    fontSize: 1.25rem
    fontWeight: 600
    lineHeight: 1.3
  body-md:
    fontFamily: Montserrat
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: Montserrat
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.45
  label-md:
    fontFamily: Montserrat
    fontSize: 0.875rem
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.02em
  script-accent:
    fontFamily: Caveat
    fontSize: 1.5rem
    fontWeight: 500
    lineHeight: 1.2
rounded:
  md: 12px
  lg: 20px
  xl: 24px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 10px
  button-primary-hover:
    backgroundColor: "{colors.on-surface}"
    textColor: "{colors.on-primary}"
  button-quiet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 10px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 10px
  filter-pill:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.on-secondary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 8px
  application-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 16px
  panel:
    backgroundColor: "{colors.secondary-soft}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 16px
  status-block:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.xl}"
    padding: 24px
  empty-state:
    backgroundColor: "{colors.secondary-soft}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.xl}"
    padding: 32px
  dialog:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.xl}"
    padding: 24px
  badge-wishlist:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 4px
  badge-sent:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.on-secondary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 4px
  badge-interview:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.on-tertiary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 4px
  badge-result:
    backgroundColor: "{colors.secondary-soft}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 4px
  badge-offer:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 4px
  badge-rejected:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 4px
---

## Overview
Спокойный светлый интерфейс с характером: приглушённый кремовый фон, заметный холодный голубой (шапка, подложки панелей, фильтры, пустые состояния), бордовый для действий и заголовков, Java и Soil для текста. Вайб «игривый, но серьёзный»: один гротеск, везде скруглённые формы, пунктирные разделители, редкие мягкие градиенты и формы (круг, «цветок», повёрнутый квадрат). Данные (карточки откликов, формы, текст, вопросы, контакты) всегда на плоском фоне без градиентов.

Баланс цветов: фон страницы кремовый, голубого явно больше, чем раньше (шапка, панели, фильтр, бейдж «Отправлено», пустые состояния), бордо несёт действия и заголовки.

Берём из образцов:
- **Alimento:** компоновка (один столбец, шапка, пунктирные разделители) и сочетание кремового с бордовым.
- **Цветные карточки:** идею разных форм.
- **Veri:** только мягкое размытие градиентов, в нашей палитре, без тёмной темы и неона.

Не переносим из образцов: нижнюю панель-таблетку, поиск, уведомления, аватары, графики и кольца прогресса, фото и загрузку изображений, переключатели, тёмную тему, засечные и курсивные шрифты Alimento (решение пользователя: только Montserrat). Этих функций нет в PRD.

## Colors
Источник цветов — 5 цветов палитры и их смеси. Единственное допустимое «внешнее» добавление — очень светлый тёплый нейтральный `#FAF8F5` как компонент смеси для фона. Чистый белый `#FFFFFF` и чёрный `#000000` запрещены.

| Токен | HEX | Как получен / роль |
|---|---|---|
| surface | #F9F6EC | фон страницы и карточек: 20% Transparent Yellow #F5EFC6 + 80% нейтрального #FAF8F5 (светлый, приглушённый, менее жёлтый и менее насыщенный) |
| primary | #4D0E12 (Sceptre Red) | заливка основных кнопок, заголовки, ссылки, блок статуса, статус «Оффер» |
| secondary | #A5BCD6 (Cerulean Blue) | шапка, фон фильтра, бейдж «Отправлено», размытые акценты |
| secondary-soft | #D8E0E9 | 40% голубого + 60% нейтрального: подложки панелей, пустых состояний, бейдж «Итог» |
| tertiary / outline / on-surface-muted | #4A2E27 (Potting Soil) | рамки, вторичный текст, статус «Собеседование» |
| on-surface / outline-strong | #231815 (Java Brown) | основной текст, кольцо фокуса, ховер основных кнопок |
| cream | #F5EFC6 (Transparent Yellow) | исходный цвет палитры, используется только как основа смеси для surface |

Контраст (WCAG 2.x), текст / фон:
- Java на surface 16,0; бордо на surface 14,0; Soil на surface 11,3.
- Java на secondary-soft 13,0; бордо на secondary-soft 11,4; Soil на secondary-soft 9,2.
- Java на голубом 8,9; бордо на голубом 7,8; Soil на голубом 6,3.
- Surface на бордо 14,0 (текст кнопок, блока статуса); surface на Soil 11,3; surface на Java 16,0.
- Блок статуса: surface на смеси бордо + 30% голубого 7,9, на смеси 40% 6,2, на смеси 50% 4,9. Текст не заходит в зону голубого размытия.
- Все используемые пары выше 4,5:1 (AA), основная масса выше 7:1 (AAA).
- **Запрещённые пары:** голубой с surface (1,8, фон без текста допустим), бордо с Soil (1,2), Java с бордо (1,1), Java с Soil (1,4). Они подходят только как декор без текста.
- Вторичный текст — Soil целиком, без прозрачности. Кольцо фокуса — Java, не голубое.
- Рамки полей и кнопок: Soil или бордо (≥ 3:1 к фону).

## Typography
- **Единственный шрифт интерфейса:** Montserrat (кириллица есть). Playfair Display и любые засечные и курсивные начертания не используются.
- **Заголовки:** 700 (экран 2,25rem, блок/панель 1,5rem), подзаголовки 600; цвет бордо.
- **Текст:** 400. **Подписи, кнопки, бейджи:** 600.
- **Рукописный акцент:** Caveat только в пустых состояниях, 24px и больше. Не для данных, подписей и статусов.
- Шрифты подключаются через `@fontsource` (latin и cyrillic, Montserrat 400/600/700, Caveat 500), без внешних запросов. Запасной: system-ui.
- Не больше двух гарнитур в проекте (Montserrat + Caveat), три начертания Montserrat на экране.

## Layout
- Один столбец по центру, максимальная ширина 760px, боковые поля 16px, mobile-first.
- Шкала отступов 4 / 8 / 16 / 24 / 32 / 48px. Расстояние между карточками 8px, между секциями 16–24px.
- Шапка на голубом градиенте, снизу пунктирная линия (1px, Soil).
- Разделы внутри страниц отделяются пунктирной линией.
- Нижней навигации нет: экранов два, хватает ссылки «К списку» и кнопки «Добавить отклик».
- Целевая зона касания не менее 44px по высоте.

## Elevation & Depth
Теней нет. Глубина достигается контуром 1,5px, заливками (surface, secondary-soft, secondary) и градиентами в трёх разрешённых местах. Размытие (blur) допустимо только внутри градиентных заливок. Ховер основной кнопки: заливка Java. Фокус: контур Java 2px со смещением 2px.

## Shapes
- **Скругления везде:** кнопки и поля 12px, фильтры и бейджи — таблетки, карточки и панели 20px, блок статуса, диалоги и пустые состояния 24px. Острых и «почти квадратных» углов нет.
- **Декоративные формы:** круг, «цветок» (зубчатый круг из 8 лепестков), повёрнутый скруглённый квадрат (поворот до 12°). Заливки только палитрой, в шапке, блоке статуса и пустых состояниях. Не больше трёх на экран. Текст на формах не поворачивается.
- **Иконки статусов** используют те же формы (см. ниже).

### Градиенты (дозированно, только три места)
1. **Шапка:** `linear-gradient(180deg, #A5BCD6 30%, #F9F6EC)`. Поверх логотип бордо; голубого здесь заметно больше, чем кремового.
2. **Блок статуса** на странице отклика: основа сплошное бордо (явно видно, не уходит в коричневый) + два размытых голубых пятна (blur 40–60px) в правом верхнем и нижнем углах. Текст surface остаётся слева, вне пятен (контраст см. раздел Colors).
3. **Пустые состояния:** размытый `radial-gradient(circle at 50% 40%, #A5BCD6, #F9F6EC 70%)` на подложке secondary-soft, поверх контурная SVG-иллюстрация бордо и рукописная подпись.

Карточки откликов, формы, панели, текст, списки вопросов и контактов остаются на плоском фоне.

**Обрезка размытия.** Размытые слои (blur) не должны выходить за скруглённые углы контейнера. Контейнер получает `isolate`, `overflow: hidden` и `clip-path: inset(0 round <радиус>)`; размытые слои лежат во внутренней обёртке `overflow: hidden` с тем же радиусом (`rounded-[inherit]`). Одного `overflow: hidden` недостаточно (Safari). Шапка без скруглений и размытия, обрезка ей не нужна. Проверено: блок статуса и пустые состояния (подтверждено пользователем).

### Картинки
Только контурные SVG одной линией (1,5–2px), цвета бордо или Java: шапка и пустые состояния. Загрузки фото и логотипов нет (в PRD не входит).

## Components
- **Кнопка основная:** заливка бордо, текст surface Montserrat 600, радиус 12px, на ховере заливка Java. На экране не больше одной основной (список: «Добавить отклик»; форма: «Сохранить»).
- **Кнопка тихая:** фон surface, контур Soil 1,5px, текст Java, радиус 12px, на ховере подложка secondary-soft и рамка Java. «Удалить» — тихая кнопка с подтверждением, без красной окраски.
- **Поля, выпадающие списки:** рамка Soil 1,5px, фон surface, радиус 12px, подпись над полем. Фильтр статуса — таблетка с заливкой голубого.
- **Карточка отклика:** surface, рамка Soil 1,5px, радиус 20px, на ховере рамка бордо. Компания Montserrat 700 бордо, должность и даты Soil, справа бейдж статуса.
- **Панель** (дата и ссылка, заметки, вопросы, контакты): подложка secondary-soft, рамка Soil 1,5px, радиус 20px, пунктирные разделители между пунктами. Поля внутри панели на фоне surface.
- **Блок статуса** (акцентная карточка, градиент): крупный статус Montserrat 700 surface, значок-форма статуса, список смены статуса в поле surface.
- **Диалог подтверждения:** surface, рамка Java 1,5px, радиус 24px, затемнение Java с прозрачностью 60%.
- **Пустое состояние:** подложка secondary-soft, градиент + SVG-линия + рукописная подпись Caveat. Отдельной кнопки нет (основная уже есть на экране).

### Статусы
Четыре статуса различаются тремя признаками вместе: цвет + форма-иконка + слово. Цвет никогда не единственный признак.

| Статус | Заливка | Рамка | Текст / контраст | Иконка (форма) |
|---|---|---|---|---|
| Хочу откликнуться | surface | пунктирная 1,5px Soil | Soil на surface, 11,3 | пунктирный круг |
| Отправлено | голубой #A5BCD6 | сплошная 1,5px Soil | Java на голубом, 8,9 | повёрнутый квадрат (ромб) |
| Собеседование | Soil #4A2E27 | сплошная 1,5px Java | surface на Soil, 11,3 | «цветок» |
| Итог (не выбран) | secondary-soft | сплошная 1,5px Java | Java на secondary-soft, 13,0 | полукруг |

### Оффер и отказ (внутри статуса «Итог»)
Различаются без опоры на цвет: значок + слово + тип заливки.
- **Оффер:** сплошная заливка бордо, текст surface (14,0), значок ✓ в круге, слово «Итог: Оффер».
- **Отказ:** без заливки (surface), толстая рамка 2px Java, текст Java (16,0), значок ✕ в круге, слово «Итог: Отказ».

Тот же значок и слово дублируются в списке и на странице отклика, чтобы смысл читался в оттенках серого.

## Do's and Don'ts
- Do держать данные (карточки, формы, текст) на плоском фоне без градиентов.
- Do использовать градиент только в шапке, блоке статуса и пустых состояниях.
- Do показывать статус цветом, формой и словом одновременно.
- Do соблюдать контраст из раздела Colors (минимум 4,5:1 для текста).
- Do использовать Montserrat везде; заголовки 700 или 600 в бордо.
- Do скруглять все плашки, кнопки, поля, карточки, панели, бейджи и диалоги.
- Do обрезать размытые слои по скруглению контейнера (см. «Обрезка размытия»).
- Do держать голубого заметно больше, чем в первой версии: шапка, панели, фильтр, бейдж, пустые состояния.
- Don't использовать цвета вне 5 цветов палитры и их смесей; допустим только нейтральный #FAF8F5 как компонент смеси фона. Чистые белый и чёрный запрещены.
- Don't использовать засечные и курсивные шрифты (Playfair Display убран) и острые или «почти квадратные» углы.
- Don't делать неоновые, насыщенные градиенты и тёмную тему.
- Don't ставить текст на пары из списка запрещённых (голубой/surface, бордо/Soil и т.п.) и на голубые пятна блока статуса.
- Don't поворачивать текст и ставить больше трёх декоративных форм на экран.
- Don't использовать Caveat вне пустых состояний, для данных, подписей полей и статусов.
- Don't добавлять тени, нижнюю панель, фото, графики, аватары и другие функции из образцов.
- Don't полагаться на цвет как единственный признак (статус, оффер/отказ).
