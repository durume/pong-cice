import express from "express";
import { createServer } from "http";
import * as Colyseus from "colyseus";
import { PongRoom } from "./rooms/PongRoom.js";

const app = express();
app.get("/healthz", (_, res) => res.status(200).send("ok"));

const httpServer = createServer(app);
const game = new Colyseus.Server({ server: httpServer });
game.define("pong", PongRoom);

const PORT = Number(process.env.PORT) || 2567;
httpServer.listen(PORT, () => {
  console.log(`Colyseus on :${PORT}`);
});
