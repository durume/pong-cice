import * as Colyseus from "colyseus";
import { Schema, defineTypes, MapSchema } from "@colyseus/schema";
// --- Schema classes (no decorators) ---
class SeatInfo extends Schema {
    constructor() {
        super(...arguments);
        this.sessionId = "";
        this.ready = false;
    }
}
defineTypes(SeatInfo, {
    sessionId: "string",
    ready: "boolean",
});
class Paddle extends Schema {
    constructor() {
        super(...arguments);
        this.x = 0;
        this.y = 0;
    }
}
defineTypes(Paddle, {
    x: "number",
    y: "number",
});
class Ball extends Schema {
    constructor() {
        super(...arguments);
        this.x = 0;
        this.y = 0;
        this.vx = 0.7;
        this.vy = 0.3;
    }
}
defineTypes(Ball, {
    x: "number",
    y: "number",
    vx: "number",
    vy: "number",
});
class Scores extends Schema {
    constructor() {
        super(...arguments);
        this.A = 0;
        this.B = 0;
    }
}
defineTypes(Scores, {
    A: "number",
    B: "number",
});
class State extends Schema {
    constructor() {
        super(...arguments);
        this.A = new SeatInfo();
        this.B = new SeatInfo();
        this.phase = "lobby";
        this.t = 0;
        this.ball = new Ball();
        this.paddles = new MapSchema();
        this.scores = new Scores();
    }
}
defineTypes(State, {
    A: SeatInfo,
    B: SeatInfo,
    phase: "string",
    t: "number",
    ball: Ball,
    paddles: { map: Paddle }, // MapSchema
    scores: Scores,
});
// --- Room ---
export class PongRoom extends Colyseus.Room {
    constructor() {
        super(...arguments);
        this.maxClients = 8;
        this.fixedDt = 1 / 30;
    }
    onCreate() {
        this.setState(new State());
        // ensure paddle entries exist
        if (!this.state.paddles.has("A"))
            this.state.paddles.set("A", new Paddle());
        if (!this.state.paddles.has("B"))
            this.state.paddles.set("B", new Paddle());
        this.onMessage("claim", (client, msg) => {
            const seat = this.state[msg.seat];
            if (!seat.sessionId) {
                seat.sessionId = client.sessionId;
                seat.ready = false;
                this.toLobby();
            }
        });
        this.onMessage("ready", (client, msg) => {
            const seat = this.seatOf(client.sessionId);
            if (seat) {
                seat.ready = msg.ready;
                if (this.bothReady())
                    this.countdown();
            }
        });
        this.onMessage("input", (client, msg) => {
            const seat = this.seatOf(client.sessionId);
            if (!seat)
                return;
            const id = seat === this.state.A ? "A" : "B";
            const p = this.ensurePaddle(id);
            p.x = Math.max(-1, Math.min(1, msg.x));
            p.y = Math.max(-1, Math.min(1, msg.y));
        });
        this.clock.setInterval(() => this.step(this.fixedDt), this.fixedDt * 1000);
    }
    onJoin(client) {
        if (!this.state.A.sessionId)
            this.state.A.sessionId = client.sessionId;
        else if (!this.state.B.sessionId)
            this.state.B.sessionId = client.sessionId;
        this.ensurePaddle("A");
        this.ensurePaddle("B");
    }
    async onLeave(client) {
        const seat = this.seatOf(client.sessionId);
        if (!seat)
            return;
        try {
            await this.allowReconnection(client, 30000);
        }
        catch {
            seat.sessionId = "";
            seat.ready = false;
            this.state.phase = "pause";
        }
    }
    // --- helpers ---
    ensurePaddle(id) {
        if (!this.state.paddles.has(id))
            this.state.paddles.set(id, new Paddle());
        return this.state.paddles.get(id);
    }
    seatOf(sessionId) {
        if (this.state.A.sessionId === sessionId)
            return this.state.A;
        if (this.state.B.sessionId === sessionId)
            return this.state.B;
        return undefined;
    }
    bothReady() {
        return !!this.state.A.sessionId && !!this.state.B.sessionId && this.state.A.ready && this.state.B.ready;
    }
    toLobby() {
        this.state.phase = "lobby";
        this.state.A.ready = false;
        this.state.B.ready = false;
    }
    countdown() {
        this.state.phase = "countdown";
        this.clock.setTimeout(() => {
            this.resetBall();
            this.state.phase = "playing";
        }, 3000);
    }
    resetBall() {
        const b = this.state.ball;
        b.x = 0;
        b.y = 0;
        const dir = Math.random() < 0.5 ? -1 : 1;
        b.vx = 0.7 * dir;
        b.vy = 0.3 * (Math.random() * 2 - 1);
    }
    step(dt) {
        if (this.state.phase !== "playing")
            return;
        const ball = this.state.ball;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        // walls
        if (Math.abs(ball.y) > 0.95) {
            ball.vy *= -1;
            ball.y = Math.sign(ball.y) * 0.95;
        }
        // paddles
        const pA = this.ensurePaddle("A");
        const pB = this.ensurePaddle("B");
        const collide = (isLeft, py) => {
            const nearX = isLeft ? -0.9 : 0.9;
            if (Math.abs(ball.x - nearX) < 0.03 && Math.abs(ball.y - py) < 0.15) {
                ball.vx *= -1;
                ball.vy += (ball.y - py) * 0.5;
            }
        };
        collide(true, pA.y);
        collide(false, pB.y);
        // scoring
        if (ball.x < -1) {
            this.state.scores.B += 1;
            this.pointOver();
        }
        if (ball.x > 1) {
            this.state.scores.A += 1;
            this.pointOver();
        }
        this.state.t = Date.now();
    }
    pointOver() {
        this.state.phase = "pause";
        this.clock.setTimeout(() => { this.resetBall(); this.state.phase = "playing"; }, 800);
    }
}
