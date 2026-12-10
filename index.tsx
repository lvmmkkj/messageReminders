/*
 * MessageReminders, a Vencord plugin
 * Copyright (c) 2026 lucas.vmm
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./styles.css";

import { ApplicationCommandInputType, ApplicationCommandOptionType, findOption, sendBotMessage } from "@api/Commands";
import { NavContextMenuPatchCallback } from "@api/ContextMenu";
import * as DataStore from "@api/DataStore";
import { showNotification } from "@api/Notifications";
import { classNameFactory } from "@utils/css";
import definePlugin from "@utils/types";
import { Message, RenderModalProps } from "@vencord/discord-types";
import {
    ChannelStore,
    Menu,
    Modal,
    NavigationRouter,
    openModal,
    showToast,
    useEffect,
    useState
} from "@webpack/common";

export const AUTHOR = { name: "lucas.vmm", id: 418195992605884427n };

const cl = classNameFactory("vc-mr-");
const KEY = "MessageReminders_v1";
const TICK_MS = 15_000;

interface Reminder {
    id: string;
    at: number;
    channelId: string;
    guildId?: string;
    messageId?: string;
    author: string;
    avatar?: string;
    text: string;
    note?: string;
}

let reminders: Reminder[] = [];
let timer: ReturnType<typeof setInterval> | undefined;

const save = () => DataStore.set(KEY, reminders);

function jump(r: Reminder) {
    NavigationRouter.transitionTo(`/channels/${r.guildId ?? "@me"}/${r.channelId}${r.messageId ? "/" + r.messageId : ""}`);
}

function when(at: number) {
    const d = new Date(at);
    const sameDay = d.toDateString() === new Date().toDateString();
    const time = d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
    return sameDay ? `today ${time}` : `${d.toLocaleDateString()} ${time}`;
}

function add(r: Omit<Reminder, "id">) {
    reminders.push({ ...r, id: Math.random().toString(36).slice(2, 10) });
    reminders.sort((a, b) => a.at - b.at);
    void save();
    showToast({ text: `Reminder set for ${when(r.at)}`, variant: "success" });
}

function check() {
    const now = Date.now();
    const due = reminders.filter(r => r.at <= now);
    if (!due.length) return;
    reminders = reminders.filter(r => r.at > now);
    void save();
    for (const r of due) {
        void showNotification({
            title: r.note ? `⏰ ${r.note}` : `⏰ Reminder: ${r.author}`,
            body: r.text || "(no text)",
            icon: r.avatar,
            permanent: true,
            onClick: () => jump(r)
        });
    }
}

const tomorrowAt9 = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    return d.getTime();
};

const PRESETS: [string, () => number][] = [
    ["In 20 minutes", () => Date.now() + 20 * 60_000],
    ["In 1 hour", () => Date.now() + 60 * 60_000],
    ["In 3 hours", () => Date.now() + 3 * 60 * 60_000],
    ["Tonight (20:00)", () => {
        const d = new Date();
        d.setHours(20, 0, 0, 0);
        return d.getTime() > Date.now() ? d.getTime() : tomorrowAt9();
    }],
    ["Tomorrow (9:00)", tomorrowAt9],
    ["In a week", () => Date.now() + 7 * 24 * 60 * 60_000]
];

function fromMessage(message: Message, at: number) {
    const channel = ChannelStore.getChannel(message.channel_id);
    add({
        at,
        channelId: message.channel_id,
        guildId: channel?.guild_id || undefined,
        messageId: message.id,
        author: (message.author as any).globalName ?? message.author.username,
        avatar: (message.author as any).getAvatarURL?.(undefined, 64),
        text: (message.content || (message.attachments?.length ? "[attachment]" : "")).slice(0, 200)
    });
}

const messageMenu: NavContextMenuPatchCallback = (children, { message }: { message: Message; }) => {
    if (!message) return;
    children.push(
        <Menu.MenuItem id="vc-mr-remind" label="Remind me">
            {PRESETS.map(([label, at]) => (
                <Menu.MenuItem key={label} id={`vc-mr-${label}`} label={label} action={() => fromMessage(message, at())} />
            ))}
        </Menu.MenuItem>
    );
};

function RemindersModal({ modalProps }: { modalProps: RenderModalProps; }) {
    const [list, setList] = useState([...reminders]);
    useEffect(() => {
        const t = setInterval(() => setList([...reminders]), 5000);
        return () => clearInterval(t);
    }, []);
    const remove = (id: string) => {
        reminders = reminders.filter(r => r.id !== id);
        void save();
        setList([...reminders]);
    };

    return (
        <Modal {...modalProps} size="md" title="Reminders" subtitle={`${list.length} pending. Right-click a message → Remind me to add one.`}>
            <div className={cl("list")}>
                {!list.length && <p className={cl("empty")}>No reminders yet.</p>}
                {list.map(r => (
                    <div key={r.id} className={cl("item")}>
                        {r.avatar && <img className={cl("avatar")} src={r.avatar} alt="" />}
                        <div className={cl("body")}>
                            <div className={cl("top")}><b>{r.note ?? r.author}</b><span>{when(r.at)}</span></div>
                            <div className={cl("text")}>{r.text || "(no text)"}</div>
                        </div>
                        <button className={cl("btn")} onClick={() => { modalProps.onClose(); jump(r); }}>Open</button>
                        <button className={cl("btn") + " " + cl("danger")} onClick={() => remove(r.id)}>✕</button>
                    </div>
                ))}
            </div>
        </Modal>
    );
}

export const openReminders = () => openModal(props => <RemindersModal modalProps={props} />);

function parseDelay(input: string) {
    const m = /^(\d+(?:\.\d+)?)\s*(m|min|h|d)?$/i.exec(input.trim());
    if (!m) return 0;
    const n = parseFloat(m[1]);
    const unit = (m[2] ?? "m").toLowerCase();
    return n * (unit === "h" ? 3_600_000 : unit === "d" ? 86_400_000 : 60_000);
}

export default definePlugin({
    name: "MessageReminders",
    description: "Right-click any message → Remind me. Get a notification later that takes you back to it. Also /remind and /reminders.",
    tags: ["Notifications", "Utility"],
    authors: [AUTHOR],
    searchTerms: ["remind", "reminder", "later", "snooze", "bookmark"],

    contextMenus: { "message": messageMenu },
    toolboxActions: { "Reminders": openReminders },

    commands: [
        {
            name: "remind",
            description: "Set a reminder (example: 30m, 2h, 1d)",
            inputType: ApplicationCommandInputType.BUILT_IN,
            options: [
                { name: "in", description: "When: 30m, 2h, 1d", type: ApplicationCommandOptionType.STRING, required: true },
                { name: "text", description: "What to remind you about", type: ApplicationCommandOptionType.STRING, required: true }
            ],
            execute(args, ctx) {
                const delay = parseDelay(findOption(args, "in", ""));
                if (!delay) return sendBotMessage(ctx.channel.id, { content: "Use a time like `30m`, `2h` or `1d`." });
                const text = findOption(args, "text", "");
                add({ at: Date.now() + delay, channelId: ctx.channel.id, guildId: ctx.guild?.id, author: "You", text, note: text.slice(0, 60) });
            }
        },
        {
            name: "reminders",
            description: "See and manage your pending reminders",
            inputType: ApplicationCommandInputType.BUILT_IN,
            execute: () => { openReminders(); }
        }
    ],

    async start() {
        reminders = (await DataStore.get<Reminder[]>(KEY)) ?? [];
        check();
        timer = setInterval(check, TICK_MS);
    },

    stop() {
        clearInterval(timer);
    }
});
