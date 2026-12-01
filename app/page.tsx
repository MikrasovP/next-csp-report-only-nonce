import { connection } from "next/server";

export default async function Home() {
  // Rendered per request, so every response can carry its own nonce.
  await connection();
  return <p>Check the nonce attribute on this page's script tags.</p>;
}
