import JSZip from "jszip"
import type { ProjectFile } from "@/lib/files"

export function zipProject(root: string, files: ProjectFile[]) {
  const zip = new JSZip()

  for (const file of files) zip.file(`${root}/${file.path}`, file.content)

  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" })
}
