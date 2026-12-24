import Link from "next/link";
import { localePath } from "@/lib/locales";
import { TAGS, TAG_GROUPS, tagLabel, type TagGroup } from "@/lib/tags";

const groupLabel: Record<TagGroup, { en: string; ja: string }> = {
  genre: { en: "Genre", ja: "ジャンル" },
  rhythm: { en: "Rhythm & technique", ja: "リズム・テクニック" },
  level: { en: "Level", ja: "難易度" },
};

/** Every tag, grouped, linking to its tag page (shown above the community feed). */
export default function TagNav({ lang }: { lang: string }) {
  const textLang = lang === "ja" ? "ja" : "en";
  return (
    <nav className="tag-nav" aria-label={textLang === "ja" ? "タグから探す" : "Browse by tag"}>
      <h2>{textLang === "ja" ? "タグから探す" : "Browse by tag"}</h2>
      {TAG_GROUPS.map((group) => (
        <div key={group} className="tag-nav-group">
          <span className="tag-nav-label">{groupLabel[group][textLang]}</span>
          <ul className="tag-chips">
            {TAGS.filter((tag) => tag.group === group).map((tag) => (
              <li key={tag.id}>
                <Link href={localePath(lang, `/community/tags/${tag.id}`)} className="tag-chip-link">
                  #{tagLabel(tag.id, textLang)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
