import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";

const app = new Elysia()
  .use(cors())
  .get("/", () => "Hello Elysia")
  .get("/queue/:queueId", async ({ params }) => {
    const { queueId } = params;
    const response = await fetch(
      `https://jongq-bnn.techionthailand.com/api/v1/queues/${queueId}`
    );
    return response.json();
  })
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
