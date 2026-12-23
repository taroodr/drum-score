import EditorPage from "@/components/EditorPage";
import { editorMetadata } from "@/lib/editorSeo";

export const metadata = editorMetadata("en");

export default function Page() {
  return <EditorPage lang="en" />;
}
