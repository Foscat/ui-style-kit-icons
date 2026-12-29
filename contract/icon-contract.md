# UI Style Kit Icons contract

- Contract version: `1`
- Package version: `2.1.0`
- Collection: `01`
- Families: **20**
- Required icons per family: **174**
- Artwork variants: **themed** and **monochrome**
- Artwork weights: **regular** (default) and **bold**

Every registered family must provide one SVG for every canonical icon in both
source patterns. Family order and icon order come from `manifest.json`.
The build derives bold artwork for both variants under the package's `bold/` directory.

## Categories

| Category | Icons |
| --- | ---: |
| navigation | 12 |
| actions | 25 |
| interface | 44 |
| feedback | 19 |
| forms | 7 |
| files | 8 |
| media | 13 |
| commerce | 12 |
| inventory | 16 |
| location | 8 |
| reports | 2 |
| business | 8 |

## Canonical icons

| ID | Label | Category | Search keywords |
| --- | --- | --- | --- |
| `home` | Home | navigation | - |
| `search` | Search | actions | find, query, magnifier |
| `user` | User | interface | person, account |
| `folder` | Folder | interface | - |
| `settings` | Settings | interface | gear, preferences |
| `bell` | Bell | interface | - |
| `mail` | Mail | interface | - |
| `calendar` | Calendar | interface | - |
| `download` | Download | actions | - |
| `trash` | Trash | actions | delete, remove, bin |
| `warning` | Warning | interface | caution, alert |
| `link` | Link | interface | - |
| `menu` | Menu | navigation | - |
| `more-horizontal` | More horizontal | navigation | ellipsis, overflow, actions |
| `plus` | Plus | actions | add, increase |
| `minus` | Minus | actions | subtract, decrease |
| `check` | Check | actions | confirm, done, complete |
| `close` | Close | actions | dismiss, cancel, x |
| `arrow-left` | Arrow left | navigation | - |
| `arrow-right` | Arrow right | navigation | - |
| `arrow-up` | Arrow up | navigation | - |
| `arrow-down` | Arrow down | navigation | - |
| `chevron-left` | Chevron left | navigation | - |
| `chevron-right` | Chevron right | navigation | - |
| `chevron-up` | Chevron up | navigation | - |
| `chevron-down` | Chevron down | navigation | - |
| `edit` | Edit | actions | pencil, modify |
| `upload` | Upload | actions | - |
| `filter` | Filter | actions | - |
| `grid` | Grid | interface | layout, tiles |
| `eye` | Eye | interface | show, view, visibility |
| `lock` | Lock | interface | security, protected |
| `info` | Info | feedback | information, notice |
| `success` | Success | feedback | complete, valid, done |
| `error` | Error | feedback | failure, invalid, alert |
| `help` | Help | feedback | question, support |
| `checkbox` | Checkbox | forms | unchecked, form, selection |
| `checkbox-checked` | Checkbox checked | forms | checked, form, selection |
| `checkbox-indeterminate` | Checkbox indeterminate | forms | mixed, partial, form |
| `radio` | Radio | forms | unselected, option, form |
| `radio-selected` | Radio selected | forms | selected, option, form |
| `eye-off` | Eye off | feedback | hide, hidden, conceal, password |
| `refresh` | Refresh | feedback | reload, retry, sync |
| `external-link` | External link | feedback | outbound, new tab |
| `undo` | Undo | feedback | revert, back |
| `redo` | Redo | feedback | restore, forward |
| `toggle-off` | Toggle off | forms | switch, disabled, off |
| `toggle-on` | Toggle on | forms | switch, enabled, on |
| `file` | File | files | document, page |
| `copy` | Copy | files | duplicate, clipboard |
| `save` | Save | files | disk, commit |
| `image` | Image | media | photo, picture, landscape |
| `camera` | Camera | media | photograph, capture |
| `play` | Play | media | start, resume, playback |
| `pause` | Pause | media | hold, playback |
| `stop` | Stop | media | end, recording, playback |
| `skip-back` | Skip back | media | previous, track, playback |
| `skip-forward` | Skip forward | media | next, track, playback |
| `volume` | Volume | media | sound, speaker, audio |
| `volume-off` | Volume off | media | mute, muted, speaker, audio |
| `microphone` | Microphone | media | voice, record, audio |
| `attachment` | Attachment | files | attach, paperclip, upload |
| `print` | Print | files | printer, paper |
| `share` | Share | files | send, destinations |
| `cart` | Cart | commerce | shopping, purchase, checkout, basket |
| `credit-card` | Credit card | commerce | payment, billing, card, pos |
| `receipt` | Receipt | commerce | bill, invoice, order, payment |
| `tag` | Tag | commerce | price, label, item |
| `package` | Package | inventory | box, stock, inventory, parcel |
| `warehouse` | Warehouse | inventory | storage, yard, stock, inventory |
| `truck` | Truck | inventory | delivery, shipping, fulfillment, dispatch |
| `map-pin` | Map pin | location | location, address, position, yard |
| `car` | Car | inventory | vehicle, automotive, intake |
| `wrench` | Wrench | inventory | repair, service, tool, maintenance |
| `barcode` | Barcode | inventory | scan, scanner, inventory, sku |
| `clipboard` | Clipboard | inventory | work, list, picking, queue, intake |
| `chart-bar` | Chart bar | reports | reports, analytics, statistics |
| `users` | Users | business | team, staff, accounts, people |
| `briefcase` | Briefcase | business | business, work, project |
| `building` | Building | business | company, organization, office |
| `dashboard` | Dashboard | navigation | overview, admin, layout |
| `list` | List | interface | rows, display, catalog |
| `table` | Table | interface | spreadsheet, rows, columns, data |
| `sort` | Sort | actions | ascending, descending, order |
| `clock` | Clock | feedback | time, pending, timer |
| `history` | History | feedback | activity, previous, recent, audit |
| `spinner` | Spinner | feedback | progress, loading, busy |
| `log-in` | Log in | actions | login, sign, in, session, login |
| `log-out` | Log out | actions | logout, sign, out, exit, session, logout |
| `shield-check` | Shield check | feedback | verified, safe, permission |
| `key` | Key | interface | credential, password, token, access |
| `phone` | Phone | interface | contact, call, telephone, handset |
| `map` | Map | location | yard, navigation, route, folded |
| `layers` | Layers | location | map, overlay, depth, levels |
| `locate` | Locate | location | target, location, recenter, position |
| `shelf` | Shelf | inventory | storage, rack, warehouse, shelving |
| `bin-location` | Bin location | inventory | storage, slot, placement, pin |
| `vin-scan` | VIN scan | inventory | vehicle, identification, scanner, intake |
| `shift` | Shift | business | schedule, calendar, clock, workforce |
| `timesheet` | Timesheet | business | hours, time, approval, attendance |
| `payroll` | Payroll | business | payslip, compensation, pay, run |
| `calendar-range` | Calendar range | business | schedule, dates, period |
| `invoice` | Invoice | commerce | billing, statement, amount, due |
| `refund` | Refund | commerce | return, payment, reversal |
| `payout` | Payout | commerce | transfer, withdrawal, disbursement |
| `wallet` | Wallet | commerce | balance, payment, cash |
| `browser` | Browser | interface | web, window, site, app |
| `message` | Message | interface | chat, conversation, reply, comment, chat |
| `video` | Video | media | record, movie, camera, media-video |
| `database` | Database | interface | data, storage, records, cylinder |
| `server` | Server | interface | host, infrastructure, rack |
| `api` | API | interface | integration, endpoint, connected, ports |
| `shield` | Shield | interface | security, protection |
| `activity` | Activity | feedback | pulse, heartbeat, realtime, monitoring, bolt, lightning |
| `tax` | Tax | commerce | percent, rate, withholding |
| `code` | Code | interface | source, developer, brackets |
| `terminal` | Terminal | interface | console, prompt, cli |
| `rocket` | Rocket | interface | launch, deploy, start |
| `bug` | Bug | interface | debug, issue, error, developer |
| `cloud` | Cloud | interface | sync, remote, hosting |
| `globe` | Globe | location | world, language, international |
| `scan` | Scan | actions | scanner, frame, scan, line |
| `network` | Network | interface | connections, nodes, link, services |
| `cpu` | CPU | interface | chip, processor, computer, hardware |
| `module` | Module | interface | layout, template, split, panel |
| `stack` | Stack | interface | stacked, services, panels |
| `tile` | Tile | interface | cell, block, panel, square |
| `palette` | Palette | interface | paint, color, theme, swatches, brush |
| `heart` | Heart | feedback | favorite, like, wishlist |
| `star` | Star | feedback | favorite, rating, sticker |
| `target` | Target | interface | goal, bullseye, focus, stamp, flag |
| `megaphone` | Megaphone | interface | announcement, broadcast, marketing |
| `cursor` | Cursor | interface | pointer, select, selection, mouse |
| `expand` | Expand | actions | fullscreen, maximize, resize |
| `archive` | Archive | files | storage, store, historical |
| `keyboard` | Keyboard | interface | shortcut, input, keys |
| `move` | Move | actions | drag, pan, reposition, four, way |
| `send` | Send | actions | paper, plane, message |
| `hand` | Hand | actions | pan, grab, drag, move, hand |
| `zoom-in` | Zoom in | actions | magnify, enlarge, yard, map |
| `zoom-out` | Zoom out | actions | magnify, reduce, yard, map |
| `wifi-off` | Wi-Fi off | feedback | offline, network, disconnected |
| `unlock` | Unlock | interface | unlocked, open, access |
| `paint-brush` | Paint brush | actions | brush, paint, draw, editor |
| `door-open` | Door open | location | gate, entry, exit, access |
| `paint-bucket` | Paint bucket | actions | fill, color, editor |
| `pen-tool` | Pen tool | actions | bezier, vector, pen, editor |
| `rectangle` | Rectangle | actions | draw, shape, horizontal, editor |
| `clipboard-check` | Clipboard check | inventory | verified, intake, review, approved, checklist |
| `package-check` | Package check | inventory | picked, ready, fulfilled, accepted |
| `package-x` | Package X | inventory | remove, package, unavailable, canceled |
| `boxes` | Boxes | inventory | inventory, parts, stacked, packages |
| `gauge` | Gauge | reports | speedometer, performance, metrics |
| `images` | Images | media | gallery, photos, stacked, images |
| `recycle` | Recycle | inventory | salvage, circular, reuse |
| `contrast` | Contrast | interface | accessibility, theme, high, contrast |
| `moon` | Moon | interface | dark, theme, night |
| `sun` | Sun | interface | light, theme, daylight |
| `replace` | Replace | actions | swap, exchange, substitute |
| `shopping-bag` | Shopping bag | commerce | purchase, store, basket, order |
| `image-off` | Image off | media | missing, photo, media, unavailable |
| `sparkles` | Sparkles | interface | suggested, assistant, new, feature |
| `file-text` | File text | files | document, notes, policy, text |
| `ban` | Ban | feedback | blocked, prohibited, unavailable |
| `banknote` | Banknote | commerce | cash, money, currency |
| `parking` | Parking | location | yard, vehicle, parking, area |
| `scale` | Scale | inventory | weigh, balance, measure, weight |
| `shield-alert` | Shield alert | feedback | security, warning, risk |
| `signpost` | Signpost | location | yard, directions, signs, row |
| `monitor` | Monitor | interface | desktop, display, screen |
| `smartphone` | Smartphone | interface | mobile, device, phone, screen |
| `tablet` | Tablet | interface | touch, device, screen |
| `ste-workforce` | STE Workforce | business | module, brand, team, payroll |
| `ste-payments` | STE Payments | commerce | module, brand, payment, card, confirmation |
