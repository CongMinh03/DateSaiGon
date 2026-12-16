import { guard, handle, ApiError } from '@/server/http';
import { reviewPlace, reviewSnapshot } from '@/server/reviews';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
/** SSE pushes snapshots; shared MySQL revisions detect writes across server instances. */
export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  return handle(async () => {
    await guard(req);
    const { id } = await ctx.params;
    await reviewPlace(id);
    const encoder = new TextEncoder();
    let stop = () => {};
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        let stopped = false;
        let last = -1;
        let timer: ReturnType<typeof setTimeout> | undefined;
        const send = (text: string) => {
          if (!stopped) controller.enqueue(encoder.encode(text));
        };
        stop = () => {
          if (stopped) return;
          stopped = true;
          clearTimeout(timer);
          clearTimeout(timeout);
          req.signal.removeEventListener('abort', stop);
          try {
            controller.close();
          } catch {}
        };
        const timeout = setTimeout(stop, 45000);
        req.signal.addEventListener('abort', stop, { once: true });
        if (req.signal.aborted) {
          stop();
          return;
        }
        send('retry: 2000\n\n');
        const tick = async () => {
          try {
            const place = await reviewPlace(id);
            if (stopped) return;
            if (place.reviewVersion !== last) {
              const snapshot = await reviewSnapshot(id);
              if (stopped) return;
              last = snapshot.revision;
              send(
                `event: reviews\nid: ${last}\ndata: ${JSON.stringify(snapshot)}\n\n`,
              );
            } else send(': heartbeat\n\n');
          } catch (error) {
            if (!stopped) {
              send(
                `event: unavailable\ndata: ${JSON.stringify({ removed: error instanceof ApiError && error.status === 404 })}\n\n`,
              );
              stop();
            }
            return;
          }
          // Ten seconds keeps reviews responsive without querying the database
          // every two seconds for every connected browser.
          if (!stopped) timer = setTimeout(tick, 10000);
        };
        void tick();
      },
      cancel() {
        stop();
      },
    });
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-store, no-transform',
        'X-Accel-Buffering': 'no',
        Connection: 'keep-alive',
      },
    });
  });
}
