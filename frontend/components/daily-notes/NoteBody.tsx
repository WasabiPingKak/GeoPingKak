import streetViewLinks from "@/data/streetViewLinks.json";
import { isMapsUrlLine, parseStreetViewUrl, toStreetViewEmbedUrl } from "./streetView";

const RESOLVED: Record<string, string> = streetViewLinks;

type Block = { kind: "text"; text: string } | { kind: "map"; url: string };

// 連續的文字行合成一段，自成一行的地圖網址拆成獨立區塊
function toBlocks(body: string): Block[] {
  const blocks: Block[] = [];
  for (const line of body.split("\n")) {
    if (isMapsUrlLine(line)) {
      blocks.push({ kind: "map", url: line.trim() });
      continue;
    }
    const last = blocks[blocks.length - 1];
    if (last?.kind === "text") last.text += `\n${line}`;
    else blocks.push({ kind: "text", text: line });
  }
  return blocks;
}

const URL_RE = /(https?:\/\/[^\s]+)/;

// 文字裡的一般網址（維基百科、官網等）變成可以點的連結
function Linkified({ text }: { text: string }) {
  return (
    <>
      {text.split(URL_RE).map((part, i) =>
        i % 2 === 1 ? (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 underline break-all"
          >
            {safeDecode(part)}
          </a>
        ) : (
          part
        )
      )}
    </>
  );
}

// 維基百科的中文網址是編碼過的，顯示時轉回看得懂的文字
function safeDecode(url: string): string {
  try {
    return decodeURI(url);
  } catch {
    return url;
  }
}

function StreetViewEmbed({ url }: { url: string }) {
  const pose = parseStreetViewUrl(RESOLVED[url] ?? url);
  if (!pose) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block my-2 text-blue-400 underline break-all"
      >
        在 Google 地圖開啟街景
      </a>
    );
  }
  return (
    <div className="my-3">
      <iframe
        src={toStreetViewEmbedUrl(pose)}
        title="Google 街景"
        className="block w-full sm:w-2/3 aspect-video rounded-lg border border-zinc-700"
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
      />
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-zinc-400 hover:text-blue-400 underline"
      >
        在 Google 地圖開啟
      </a>
    </div>
  );
}

export default function NoteBody({ body }: { body: string }) {
  return (
    <div className="text-zinc-200 leading-relaxed">
      {toBlocks(body).map((block, i) =>
        block.kind === "map" ? (
          <StreetViewEmbed key={i} url={block.url} />
        ) : (
          <p key={i} className="whitespace-pre-line">
            <Linkified text={block.text.trim()} />
          </p>
        )
      )}
    </div>
  );
}
