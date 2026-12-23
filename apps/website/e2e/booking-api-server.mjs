// The booking stand-in over HTTP, on another origin like the real one, for the
// browser tests: `node e2e/booking-api-server.mjs <port>`.
import { createServer } from "node:http";

import { createBookingApi } from "../src/features/booking/testing/booking-api.mjs";

const answer = createBookingApi();

createServer(async (request, response) => {
  response.setHeader("Access-Control-Allow-Origin", request.headers.origin ?? "*");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  response.setHeader("Access-Control-Allow-Methods", "GET, POST");
  if (request.method === "OPTIONS") return response.writeHead(204).end();

  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const body = chunks.length > 0 ? JSON.parse(Buffer.concat(chunks).toString()) : undefined;
  const { status, json, text } = answer(
    request.method,
    request.url,
    body,
    request.headers.authorization,
  );
  response.writeHead(status, { "Content-Type": text ? "text/calendar" : "application/json" });
  return response.end(text ?? JSON.stringify(json));
}).listen(Number(process.argv[2]), "127.0.0.1");
