import { handleApi } from '../src/server/api.ts'

export async function GET(request: Request): Promise<Response> {
  return handleApi(request)
}
