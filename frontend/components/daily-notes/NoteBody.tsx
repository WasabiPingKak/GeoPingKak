import streetViewLinks from "@/data/streetViewLinks.json";
import { toNoteBlocks } from "./noteBlocks";
import { parseStreetViewUrl, toStreetViewEmbedUrl } from "./streetView";

const RESOLVED: Record<string, string> = streetViewLinks;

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

function NoteTable({ rows }: { rows: string[][] }) {
  return (
    <div className="my-2 overflow-x-auto">
      <table>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} className="pr-6 text-left align-top">
                  <Linkified text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function NoteBody({ body }: { body: string }) {
  return (
    <div className="text-zinc-200 leading-relaxed">
      {toNoteBlocks(body).map((block, i) => {
        if (block.kind === "map") return <StreetViewEmbed key={i} url={block.url} />;
        if (block.kind === "table") return <NoteTable key={i} rows={block.rows} />;
        return (
          <p key={i} className="whitespace-pre-line">
            <Linkified text={block.text.trim()} />
          </p>
        );
      })}
    </div>
  );
}
