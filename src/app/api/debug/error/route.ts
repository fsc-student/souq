import { connection } from "next/server";

// A deliberate test error, to check that error tracking works after a deploy.
// It only works when ERROR_TEST_TOKEN is set and the same token is sent in the x-test-token header.
export async function GET(request: Request) {
  await connection();
  const token = process.env.ERROR_TEST_TOKEN;
  if (!token || request.headers.get("x-test-token") !== token) {
    return Response.json({ error: "not found" }, { status: 404 });
  }
  throw new Error("Souq test error: error tracking works");
}
