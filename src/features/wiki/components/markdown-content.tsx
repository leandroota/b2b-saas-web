import { Fragment, type ReactNode } from "react";
import { CheckSquare, Square } from "lucide-react";

/** Renderizador mínimo de Markdown (títulos, listas, tarefas, negrito e código). Sem HTML bruto: seguro por construção. */
function inline(text: string): ReactNode[] {
    const out: ReactNode[] = [];
    const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    let i = 0;
    while ((m = re.exec(text))) {
        if (m.index > last) out.push(text.slice(last, m.index));
        const tok = m[0];
        out.push(
            tok.startsWith("**")
                ? <strong key={i++} className="font-semibold text-foreground">{tok.slice(2, -2)}</strong>
                : <code key={i++} className="rounded-md bg-muted px-1.5 py-0.5 text-[0.9em] font-mono text-foreground">{tok.slice(1, -1)}</code>,
        );
        last = m.index + tok.length;
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
}

type Block =
    | { kind: "h"; level: 1 | 2 | 3; text: string }
    | { kind: "p"; text: string }
    | { kind: "ul"; items: string[] }
    | { kind: "ol"; items: string[] }
    | { kind: "tasks"; items: { done: boolean; text: string }[] };

function parse(source: string): Block[] {
    const blocks: Block[] = [];
    for (const raw of source.split("\n")) {
        const line = raw.trimEnd();
        if (!line.trim()) continue;
        const h = /^(#{1,3})\s+(.*)$/.exec(line);
        const task = /^[-*]\s+\[( |x|X)\]\s+(.*)$/.exec(line);
        const ul = /^[-*]\s+(.*)$/.exec(line);
        const ol = /^\d+\.\s+(.*)$/.exec(line);
        const prev = blocks[blocks.length - 1];
        if (h) blocks.push({ kind: "h", level: h[1].length as 1 | 2 | 3, text: h[2] });
        else if (task) {
            const item = { done: task[1].toLowerCase() === "x", text: task[2] };
            if (prev?.kind === "tasks") prev.items.push(item); else blocks.push({ kind: "tasks", items: [item] });
        } else if (ul) {
            if (prev?.kind === "ul") prev.items.push(ul[1]); else blocks.push({ kind: "ul", items: [ul[1]] });
        } else if (ol) {
            if (prev?.kind === "ol") prev.items.push(ol[1]); else blocks.push({ kind: "ol", items: [ol[1]] });
        } else if (prev?.kind === "p") prev.text += " " + line.trim();
        else blocks.push({ kind: "p", text: line.trim() });
    }
    return blocks;
}

export function MarkdownContent({ source, skipFirstH1 = false }: { source: string; skipFirstH1?: boolean }) {
    let blocks = parse(source);
    if (skipFirstH1 && blocks[0]?.kind === "h" && blocks[0].level === 1) blocks = blocks.slice(1);
    return (
        <div className="space-y-4 text-[16px] leading-relaxed text-foreground/90">
            {blocks.map((b, i) => {
                switch (b.kind) {
                    case "h":
                        return b.level === 1
                            ? <h2 key={i} className="pt-2 text-[22px] font-semibold tracking-tight text-foreground">{inline(b.text)}</h2>
                            : <h3 key={i} className="pt-2 text-[17px] font-semibold tracking-tight text-foreground">{inline(b.text)}</h3>;
                    case "ul":
                        return <ul key={i} className="list-disc space-y-1.5 pl-6 marker:text-muted-foreground">{b.items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ul>;
                    case "ol":
                        return <ol key={i} className="list-decimal space-y-1.5 pl-6 marker:text-muted-foreground">{b.items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ol>;
                    case "tasks":
                        return (
                            <ul key={i} className="space-y-1.5">
                                {b.items.map((t, j) => (
                                    <li key={j} className="flex items-start gap-2.5">
                                        {t.done
                                            ? <CheckSquare className="mt-1 size-4 shrink-0 text-emerald-800 dark:text-emerald-400" aria-label="Concluído" />
                                            : <Square className="mt-1 size-4 shrink-0 text-muted-foreground" aria-label="Pendente" />}
                                        <span className={t.done ? "text-muted-foreground line-through" : undefined}>{inline(t.text)}</span>
                                    </li>
                                ))}
                            </ul>
                        );
                    default:
                        return <p key={i}><Fragment>{inline(b.text)}</Fragment></p>;
                }
            })}
        </div>
    );
}
