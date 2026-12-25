# MessageReminders

A [Vencord](https://vencord.dev) plugin. Right-click any message → **Remind me**, and get a notification later that takes you straight back to it.

🇧🇷 [Leia em português](#português)

## Features

- Quick options: 20 minutes, 1 hour, 3 hours, tonight, tomorrow morning, in a week
- `/remind in:2h text:...` for free-form reminders
- `/reminders` lists everything pending, with Open and Delete
- Reminders are saved locally and survive restarts; missed ones fire when Discord opens

## Installation

Third-party plugins need Vencord built from source ([official guide](https://docs.vencord.dev/installing/custom-plugins/)).

1. Clone Vencord and run `pnpm install`.
2. Put this repository's files in `Vencord/src/userplugins/messageReminders/`.
3. Run `pnpm build`, then `pnpm inject`.
4. Restart Discord and turn the plugin on under Settings → Vencord → Plugins.

---

## Português

Plugin para o [Vencord](https://vencord.dev). Clique com o botão direito numa mensagem → **Remind me** e receba uma notificação depois que leva direto para ela. Também tem `/remind` (ex.: `30m`, `2h`, `1d`) e `/reminders` para ver e apagar os pendentes. Tudo fica salvo só no seu PC.

### Instalação

Plugins de terceiros exigem o Vencord compilado do código-fonte ([guia oficial](https://docs.vencord.dev/installing/custom-plugins/)). Coloque os arquivos deste repositório em `Vencord/src/userplugins/messageReminders/`, rode `pnpm build` e `pnpm inject`, reinicie o Discord e ative o plugin em Configurações → Vencord → Plugins.

---

Made by **lucas.vmm** with help from Claude Code. More plugins: [github.com/lvmmkkj](https://github.com/lvmmkkj). Licensed under [GPL-3.0](LICENSE).

---

<!-- assinatura -->
Feito por **Lucas Vinicius de Moura Medeiros** ([lvmmkkj](https://github.com/lvmmkkj) · yngs_ · yngskkj · yangss666 · lucas.vmm) · [yngs.dev](https://yngs.dev)
