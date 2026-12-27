import { registerFile } from "@/lib/server/media";

export function POST(request: Request) {
  return registerFile(request, false);
}
