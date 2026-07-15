export const dynamic = "force-dynamic";

function unavailable() {
  return Response.json(
    {
      error: {
        code: "PUBLIC_API_DEFERRED",
        message: "AUORA v0.1 exposes the local Design CI workflow, not a public HTTP API.",
        docs: "/docs/quickstart",
      },
    },
    {
      status: 404,
      headers: { "cache-control": "no-store" },
    },
  );
}

export async function GET() { return unavailable(); }
export async function POST() { return unavailable(); }
export async function PUT() { return unavailable(); }
export async function PATCH() { return unavailable(); }
export async function DELETE() { return unavailable(); }
