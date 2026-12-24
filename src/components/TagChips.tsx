import Link from "next/link";
import { localePath } from "@/lib/locales";
import { tagLabel } from "@/lib/tags";

type Props = {
  tags: string[];
  lang: string;
  /** Link each tag to its tag page (default true). */
  linked?: boolean;
  className?: string;
};

/** A score's tags as small chips, linking to each tag's page. */
export default function TagChips({ tags, lang, linked = true, className = "" }: Props) {
  if (!tags.length) return null;
  return (
    <ul className={`tag-chips ${className}`}>
      {tags.map((id) => (
        <li key={id}>
          {linked ? (
            <Link href={localePath(lang, `/community/tags/${id}`)} className="tag-chip-link">
              #{tagLabel(id, lang)}
            </Link>
          ) : (
            <span className="tag-chip-link">#{tagLabel(id, lang)}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
