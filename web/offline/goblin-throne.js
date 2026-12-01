// Combat patterns from the public Goblin Throne client (main-BhDiOjbR).
// Bind its warning geometry, collision, sound and sprite operations to the bundled engine.
export function createThroneEncounter({ Aa: Sprite, Be: settings, Fe: impact, H: audio, J: sin, J0: finalTimeLimit, NT: seededRandom, Na: leapAttack, Ne: atan2, Oo: slashArc, Ra: lightning, Tf: speak, Ze: face, at: lowPower, be: Container, cs: ActorSprite, de: hitPlayer, ee: cos, je: addEffect, ke: warn, kt: strEffect, nr: direction, oa: visualRandom, re: assets, sd: contains, si: impactRing, xt: playerRadius, ye: length, ze: spriteEffect, U: skill, gameRandom, hordeSpeed, dashTrail }) {
    // Upstream wall volleys, warning shapes and nine attacks.
    function distanceToSegmentSquared(x, y, startX, startY, endX, endY) {
        const i = endX - startX, r = endY - startY, l = i * i + r * r || 1, c = Math.max(0, Math.min(1, ((x - startX) * i + (y - startY) * r) / l)), u = startX + i * c - x, h = startY + r * c - y;
        return u * u + h * h;
    }
    const arena = { x: 2560, y: 2560, r: 768 };
    const thronePosition = { x: 2560, y: 1728 };
    const volleyInterval = 7;
    const volleyWindupMs = 1700;
    const outsideWallBuffer = 192;
    const northWallOcclusion = 80;
    const wallAtAngle = (angle, margin = 40) => {
        const t = cos(angle), s = sin(angle), n = (arena.r + margin) / Math.max(Math.abs(t), Math.abs(s));
        return { x: arena.x + t * n, y: arena.y + s * n };
    };
    const reduceParticles = () => settings.fxQuality === "low" || lowPower;
    function plantArrows(game, positions, lifetimeMs = 900) {
        for (const s of positions) {
            if (!game.fxRoom(true))
                return;
            const n = new ActorSprite(assets.sheet("fx_arrow"), "a2");
            n.scale.set(.9);
            n.rotation = Math.PI * 1.5 + (visualRandom() - .5) * .7;
            const o = new Container;
            o.addChild(n);
            let i = 0;
            const r = { view: o, upright: !0, lift: 160, anchor: { x: s.x, y: s.y }, update(l) {
                    i += l;
                    r.lift = i < 150 ? 160 - i / 150 * 150 : 10;
                    i > lifetimeMs - 300 && (o.alpha = Math.max(0, (lifetimeMs - i) / 300));
                    return i >= lifetimeMs;
                } };
            game.addFx(r);
        }
    }
    function fireAcrossArena(game, startX, startY, angle, distance, kind, delayMs = 0, tint) {
        if (!game.fxRoom(true))
            return;
        const l = kind === "arrow", c = new ActorSprite(assets.sheet(l ? "fx_arrow" : "goblin"), l ? "a2" : "walk");
        tint !== void 0 && (c.tint = tint);
        c.scale.set(l ? 1.1 : 1);
        const u = cos(angle), h = sin(angle);
        if (l) {
            const b = game.world3d.project(startX, startY), v = game.world3d.project(startX + u * 40, startY + h * 40);
            c.rotation = atan2(v.y - b.y, v.x - b.x) + Math.PI;
        }
        else
            c.dir = direction(u, h);
        const m = new Container;
        m.addChild(c);
        const f = l ? 2600 : 1e3, g = { x: startX, y: startY };
        let y = 0, p = delayMs;
        c.visible = !1;
        game.addFx({ view: m, upright: !0, lift: l ? 40 : 0, anchor: g, update(b) {
                return p > 0 ? (p -= b, c.visible = !1, !1) : (y += f * b / 1e3, g.x = startX + u * y, g.y = startY + h * y, c.visible = Math.abs(g.x - arena.x) <= arena.r && g.y >= arena.y - arena.r && g.y <= arena.y + arena.r - northWallOcclusion, l || c.update(b), y >= distance);
            } });
    }
    function warnClippedLane(game, king, startX, startY, angle, reach, width, windup, damage, actor) {
        const u = cos(angle), h = sin(angle);
        if (Math.abs(-h * (arena.x - startX) + u * (arena.y - startY)) > (arena.r + width / 2) * 1.42)
            return;
        const m = arena.r + outsideWallBuffer;
        let f = 0, g = reach;
        for (const [v, x] of [[-u, startX - (arena.x - m)], [u, arena.x + m - startX], [-h, startY - (arena.y - m)], [h, arena.y + m - startY]]) {
            if (Math.abs(v) < 1e-9) {
                if (x < 0)
                    return;
                continue;
            }
            const k = x / v;
            v < 0 ? f = Math.max(f, k) : g = Math.min(g, k);
        }
        if (g - f < width)
            return;
        const y = startX + u * f, p = startY + h * f, b = g - f;
        warn(game, king, { kind: "line", x: y, y: p, ang: angle, len: b, w: width, floor: game.world3d.heightAt(arena.x, arena.y) }, windup, () => hitPlayer(game, king, damage), () => {
            const v = reduceParticles(), x = -h, k = u;
            for (let E = 0, $ = v ? 2 : 4; E < $; E++) {
                const C = (visualRandom() - .5) * width * .7;
                fireAcrossArena(game, y + x * C, p + k * C, angle, b, "arrow", E * 70);
            }
            const M = [];
            for (let E = v ? 2 : 5; E > 0; E--) {
                const $ = outsideWallBuffer + visualRandom() * Math.max(1, b - 2 * outsideWallBuffer), C = (visualRandom() - .5) * width * .8;
                M.push({ x: y + u * $ + x * C, y: p + h * $ + k * C });
            }
            game.schedule(.12, () => plantArrows(game, M));
        });
    }
    function parallelLanes(game, king, angle, spacing, offset, width, windup, damage, l) {
        const c = arena.r * 1.42 + 80, u = c * 2, h = -sin(angle), m = cos(angle), f = arena.r * (Math.abs(h) + Math.abs(m)) + width / 2;
        for (let g = -c + offset; g <= c; g += spacing) {
            if (Math.abs(g) > f)
                continue;
            const y = arena.x - cos(angle) * c + h * g, p = arena.y - sin(angle) * c + m * g;
            warnClippedLane(game, king, y, p, angle, u, width, windup, damage);
        }
    }
    function aimedArrowRain(game, king, count, radius, windup, spacing, scatter, damage, rng) {
        for (let c = 0; c < count; c++)
            game.schedule(c * spacing, () => {
                if (king.dead)
                    return;
                const u = rng() * Math.PI * 2, h = c ? 60 + rng() * scatter : 0, m = Math.max(arena.x - arena.r + radius, Math.min(arena.x + arena.r - radius, game.player.x + cos(u) * h)), f = Math.max(arena.y - arena.r + radius, Math.min(arena.y + arena.r - radius, game.player.y + sin(u) * h));
                warn(game, king, { kind: "circle", x: m, y: f, r: radius }, windup, () => hitPlayer(game, king, damage), () => {
                    const g = [];
                    for (let y = reduceParticles() ? 3 : 7; y > 0; y--) {
                        const p = visualRandom() * Math.PI * 2, b = Math.sqrt(visualRandom()) * radius * .85;
                        g.push({ x: m + cos(p) * b, y: f + sin(p) * b });
                    }
                    plantArrows(game, g);
                });
            });
    }
    function fireWallVolley(game, king, pattern, rng) {
        const n = game.player, o = rng() * Math.PI * 2, i = arena.r * 3 + 400;
        switch (pattern % 4) {
            case 0: {
                parallelLanes(game, king, o, 300, 0, 130, volleyWindupMs, 1.4);
                game.schedule(1.6, () => !king.dead && parallelLanes(game, king, o, 300, 150, 130, volleyWindupMs, 1.4));
                break;
            }
            case 1: {
                for (const [r, l] of [[0, o], [1, o + Math.PI / 2]])
                    game.schedule(r * 1.3, () => {
                        if (!king.dead)
                            for (const c of [-260, 0, 260]) {
                                const u = n.x - cos(l) * (arena.r + 200) - sin(l) * c, h = n.y - sin(l) * (arena.r + 200) + cos(l) * c;
                                warnClippedLane(game, king, u, h, l, i + 400, 120, volleyWindupMs, 1.4);
                            }
                    });
                break;
            }
            case 2: {
                for (const [r, l] of [[0, o], [1, o + Math.PI]])
                    game.schedule(r * 1.6, () => {
                        if (king.dead)
                            return;
                        const c = wallAtAngle(l), u = atan2(arena.y - c.y, arena.x - c.x);
                        for (let h = -2; h <= 2; h++)
                            warnClippedLane(game, king, c.x, c.y, u + h * .22, i, 110, volleyWindupMs, 1.4);
                    });
                break;
            }
            default: aimedArrowRain(game, king, 6, 85, 1500, .6, 220, 1.4, rng);
        }
    }
    function angleDifference(angle, reference) {
        let t = (angle - reference) % (Math.PI * 2);
        t > Math.PI && (t -= Math.PI * 2);
        t < -Math.PI && (t += Math.PI * 2);
        return t;
    }
    function clampToArena(x, y, margin = 50) {
        const s = arena.r - margin;
        return { x: Math.max(arena.x - s, Math.min(arena.x + s, x)), y: Math.max(arena.y - s, Math.min(arena.y + s, y)) };
    }
    function royalLeap(game, king, cast, destination, radius, windup, damage) {
        const r = leapAttack(radius, windup, damage, "slash")(game, king, { aim: () => destination, rnd: cast.rnd });
        game.schedule(windup / 1e3, () => {
            king.dead || (addEffect(game, impactRing(game, destination.x, destination.y, radius)), addEffect(game, spriteEffect("fx_smoke", destination.x, destination.y, { add: !1, scale: 1 })), game.shake(.22, 5), audio.play("hammerfall", .4, 3));
        });
        return r;
    }
    function chargeGlow(game, king, duration) {
        const s = assets.fxTextures.get("tex_lens1"), n = s ? new Sprite(s) : new Sprite;
        n.anchor.set(.5);
        n.blendMode = "add";
        n.tint = 10473727;
        n.alpha = 0;
        const o = new Container;
        o.addChild(n);
        let i = 0;
        game.addFx({ view: o, upright: !0, anchor: king, lift: 72, update(r) {
                if (i += r, i >= duration || king.dead || king.removed)
                    return true;
                const l = .5 + .5 * sin(i * .012);
                n.alpha = Math.min(1, i / 250, (duration - i) / 300) * (.5 + .35 * l);
                n.scale.set(.55 + .2 * l);
                return false;
            } });
    }
    function tridentSweep(radius, halfAngle, windup, damage) {
        return (game, king, cast) => {
            const r = king.x, l = king.y, c = cast.aim(), u = atan2(c.y - l, c.x - r);
            face(king, c.x, c.y);
            warn(game, king, { kind: "cone", x: r, y: l, ang: u, r: radius, half: halfAngle }, windup, () => {
                hitPlayer(game, king, damage);
                impact(game, "thunder", game.player.x, game.player.y, 30, !0);
            }, () => {
                if (!king.dead) {
                    king.setState("attack");
                    game.addFx(slashArc(r, l, u, radius, halfAngle, 16770768, 320));
                    for (let h = -1; h <= 1; h++) {
                        const m = u + h * halfAngle * .7;
                        addEffect(game, lightning(game, { x: r + cos(m) * radius * .45, y: l + sin(m) * radius * .45 }, { x: r + cos(m) * radius * .95, y: l + sin(m) * radius * .95 }, .6));
                    }
                    audio.play("ef_thunderstorm", .2, 3);
                }
            });
            return windup / 1e3 + .35;
        };
    }
    function royalThrusts(count, reach, width, windup, interval, damage) {
        const l = windup / 1e3 + .22 + interval;
        return (game, king, cast) => {
            const m = () => {
                if (king.dead)
                    return;
                const f = cast.aim(), g = atan2(f.y - king.y, f.x - king.x), y = king.x, p = king.y, b = clampToArena(y + cos(g) * reach, p + sin(g) * reach), v = Math.max(60, length(b.x - y, b.y - p));
                face(king, f.x, f.y);
                king.setState("attack");
                warn(game, king, { kind: "line", x: y, y: p, ang: g, len: v, w: width }, windup, () => {
                    hitPlayer(game, king, damage);
                    impact(game, "thunder", game.player.x, game.player.y, 34, !0);
                    addEffect(game, strEffect("str_dkhit", game.player.x, game.player.y, .9));
                }, () => {
                    if (king.dead)
                        return;
                    king.setState("attack");
                    const x = y + cos(g) * v, k = p + sin(g) * v;
                    dashTrail(game, { x: y, y: p }, { x, y: k }, 220);
                    addEffect(game, lightning(game, { x: y, y: p }, { x, y: k }, 1.1));
                    audio.play("ef_thunderstorm", .3, 3);
                    const M = game.zoneDecal("rect");
                    M.setTint(.62, .86, 1);
                    M.progress = 1;
                    M.h = width * .45;
                    M.rotation = g;
                    M.alpha = 0;
                    let E = 0, $ = 0;
                    game.addFx({ view: new Container, update(C) {
                            E += C;
                            const A = Math.min(1, E / 220);
                            if (E - C < 220 && !king.dead) {
                                const T = y + cos(g) * v * A, I = p + sin(g) * v * A;
                                [king.x, king.y] = game.walk ? game.walk.resolve(king.x, king.y, T, I) : [T, I];
                                A >= 1 && addEffect(game, spriteEffect("fx_smoke", king.x, king.y, { add: !1, scale: .6 }));
                            }
                            if (M.w = v * A, M.x = y + cos(g) * v * A * .5, M.y = p + sin(g) * v * A * .5, M.alpha = E < 220 ? .85 : Math.max(0, .85 * (1 - (E - 220) / 650)), E >= 220 && $ < 2 && E >= 220 + $ * 220) {
                                const T = .3 + .4 * $, I = y + cos(g) * v * T, R = p + sin(g) * v * T;
                                addEffect(game, lightning(game, { x: I, y: R }, { x: I - sin(g) * 30, y: R + cos(g) * 30 }, .5));
                                $++;
                            }
                            return E < 870 ? !1 : (M.dispose(), !0);
                        } });
                });
            };
            for (let f = 0; f < count; f++)
                game.schedule(f * l, m);
            return count * l + .1;
        };
    }
    function electrifiedPit(count, windup, interval, damage) {
        return (game, king, cast) => {
            const l = arena.x, c = arena.y, u = arena.r;
            royalLeap(game, king, cast, { x: l, y: c }, 140, 1e3, damage);
            const h = 1e3 / 1e3 + .25, m = h + (count - 1) * interval + windup / 1e3;
            game.schedule(1e3 / 1e3, () => !king.dead && chargeGlow(game, king, (m - 1e3 / 1e3) * 1e3 + 300));
            for (let f = 0; f < count; f++)
                game.schedule(h + f * interval, () => {
                    if (king.dead)
                        return;
                    king.setState("attack");
                    (f % 2 ? [[1, -1], [-1, 1]] : [[-1, -1], [1, 1]]).forEach(([y, p], b) => {
                        const v = l + y * u / 2, x = c + p * u / 2;
                        addEffect(game, lightning(game, { x: l, y: c }, { x: v, y: x }, 1));
                        warn(game, king, { kind: "line", x: y > 0 ? l : l - u, y: x, ang: 0, len: u, w: u }, windup, () => {
                            hitPlayer(game, king, damage);
                            addEffect(game, strEffect("str_dkhit", game.player.x, game.player.y, .9));
                        }, () => {
                            for (let k = 0; k < 3; k++) {
                                const M = v + (cast.rnd() - .5) * u * .7, E = x + (cast.rnd() - .5) * u * .7;
                                impact(game, "thunder", M, E, u * .3, b > 0 || k > 0);
                            }
                            addEffect(game, lightning(game, { x: v - u * .35, y: x - u * .2 }, { x: v + u * .35, y: x + u * .2 }, 1));
                            b === 0 && game.shake(.15, 3);
                        });
                    });
                });
            game.schedule(m + .15, () => {
                king.dead || (king.setState("attack"), impact(game, "thunder", l, c, 70), addEffect(game, impactRing(game, l, c, 170)), addEffect(game, spriteEffect("fx_smoke", l, c, { add: !1, scale: .9 })));
            });
            king.castLockUntil = game.time + m + .5;
            return h + windup / 1e3;
        };
    }
    function royalStorm(count, interval, radius, windup, damage) {
        return (game, king, cast) => {
            const l = cast.aim();
            face(king, l.x, l.y);
            king.setState("attack");
            audio.play("ef_thunderstorm", .3, 3);
            const c = 300 + (count - 1) * interval * 1e3 + windup;
            chargeGlow(game, king, c + 250);
            for (let u = 0; u < count; u++)
                game.schedule(.3 + u * interval, () => {
                    if (king.dead)
                        return;
                    const h = cast.aim(), m = h.x + (cast.rnd() - .5) * 30, f = h.y + (cast.rnd() - .5) * 30;
                    warn(game, king, { kind: "circle", x: m, y: f, r: radius }, windup, () => {
                        hitPlayer(game, king, damage);
                        addEffect(game, strEffect("str_dkhit", game.player.x, game.player.y, .8));
                    }, () => {
                        king.dead || (king.setState("attack"), impact(game, "thunder", m, f, radius, u > 0), addEffect(game, spriteEffect("fx_smoke", m, f, { add: !1, scale: .5 })), u % 2 === 0 && addEffect(game, lightning(game, { x: king.x, y: king.y }, { x: m, y: f }, .7)));
                    });
                });
            return c / 1e3 + .3;
        };
    }
    const ringSegments = () => settings.fxQuality === "low" || lowPower ? 16 : 24;
    function closingRing(game, king, centerX, centerY, opening, gap, width, speed, radius, damage) {
        const u = ringSegments(), h = [];
        for (let b = 0; b < u; b++) {
            const v = (b + .5) / u * Math.PI * 2;
            if (Math.abs(angleDifference(v, opening)) < gap / 2)
                continue;
            const x = game.zoneDecal("rect");
            x.progress = 1;
            x.h = width;
            x.alpha = 0;
            h.push({ d: x, a: v });
        }
        const m = 60, f = arena.r + 10;
        let g = 0, y = !1, p = 0;
        game.addFx({ view: new Container, update(b) {
                g += b;
                const v = radius - speed * g / 1e3;
                if (v < m || king.removed) {
                    for (const E of h)
                        E.d.dispose();
                    return true;
                }
                const x = 2 * v * sin(Math.PI / u) + 2, k = Math.min(1, g / 200, (v - m) / 80);
                for (const E of h) {
                    const $ = centerX + cos(E.a) * v, C = centerY + sin(E.a) * v;
                    E.d.x = $;
                    E.d.y = C;
                    E.d.w = x;
                    E.d.rotation = E.a + Math.PI / 2;
                    E.d.alpha = Math.abs($ - arena.x) < f && Math.abs(C - arena.y) < f ? k : 0;
                }
                if (g >= p * 180) {
                    const E = opening + Math.PI + p * 2.1 % 3.6 - 1.8;
                    p++;
                    const $ = centerX + cos(E) * v, C = centerY + sin(E) * v;
                    Math.abs($ - arena.x) < f && Math.abs(C - arena.y) < f && addEffect(game, lightning(game, { x: $, y: C }, { x: centerX + cos(E + .3) * v, y: centerY + sin(E + .3) * v }, .6));
                }
                const M = game.player;
                !y && !M.dead && Math.abs(length(M.x - centerX, M.y - centerY) - v) < width / 2 + playerRadius && Math.abs(angleDifference(atan2(M.y - centerY, M.x - centerX), opening)) > gap / 2 && (y = !0, hitPlayer(game, king, damage), impact(game, "thunder", M.x, M.y, 34, !0), addEffect(game, strEffect("str_dkhit", M.x, M.y, .9)), game.shake(.15, 3));
                return false;
            } });
    }
    function royalFury(count, interval, speed, width, gap, damage) {
        const l = arena.r * 1.45;
        return (game, king, cast) => {
            const m = arena.x, f = arena.y;
            royalLeap(game, king, cast, { x: m, y: f }, 140, 1e3, damage);
            const g = 1700 / 1e3, y = cast.rnd() * Math.PI * 2, p = cast.rnd() < .5 ? -1 : 1;
            game.schedule(1e3 / 1e3, () => !king.dead && chargeGlow(game, king, 700 + (count - 1) * interval * 1e3 + 400));
            for (let b = 0; b < count; b++)
                game.schedule(g + b * interval, () => {
                    king.dead || (king.setState("attack"), impact(game, "thunder", m, f, 50, b > 0), addEffect(game, impactRing(game, m, f, 90)), b === 0 && game.shake(.2, 4), closingRing(game, king, m, f, y + p * b * .75, gap, width, speed, l, damage));
                });
            king.castLockUntil = game.time + g + (count - 1) * interval + (l - 60) / speed + .3;
            return g + .4;
        };
    }
    const tridentPivot = 18 / 34;
    const guardSheet = "goblin";
    function lightningTrident(reach, width, windup, chains, step, radius, chainWindup, interval, strikeDamage, chainDamage) {
        return (game, king, cast) => {
            const f = cast.aim(), g = atan2(f.y - king.y, f.x - king.x), y = king.x, p = king.y;
            face(king, f.x, f.y);
            const b = y + cos(g) * reach, v = p + sin(g) * reach;
            warn(game, king, { kind: "line", x: y, y: p, ang: g, len: reach, w: width }, windup, () => {
                hitPlayer(game, king, strikeDamage);
                addEffect(game, strEffect("str_dkhit", game.player.x, game.player.y, .9));
            }, () => {
                king.setState("attack");
                impact(game, "thunder", b, v, 40, !0);
                addEffect(game, lightning(game, { x: y, y: p }, { x: b, y: v }, 1.2));
                audio.play("ef_thunderstorm", .35, 3);
                let x = b, k = v;
                for (let M = 0; M < chains; M++)
                    game.schedule(M * interval, () => {
                        if (king.dead)
                            return;
                        const E = cast.aim(), $ = E.x - x, C = E.y - k, A = length($, C) || 1, T = Math.min(A, step), [I, R] = [x, k];
                        x += $ / A * T;
                        k += C / A * T;
                        const [N, j] = [x, k];
                        warn(game, king, { kind: "circle", x: N, y: j, r: radius }, chainWindup, () => hitPlayer(game, king, chainDamage), () => {
                            impact(game, "thunder", N, j, radius, M > 0);
                            addEffect(game, lightning(game, { x: I, y: R }, { x: N, y: j }, 1));
                            addEffect(game, spriteEffect("fx_smoke", N, j, { add: !1, scale: .6 }));
                        });
                    });
            });
            king.castLockUntil = game.time + (windup + (chains - 1) * interval * 1e3 + chainWindup) / 1e3 + .3;
            return windup / 1e3 + .3;
        };
    }
    function spinningTrident(spokes, reach, width, windup, seconds, angularSpeed, interval, damage) {
        return (game, king, cast) => {
            const g = cast.aim(), y = atan2(g.y - king.y, g.x - king.x), p = g.x - cos(y) * 60, b = g.y - sin(y) * 60, v = king.x, x = king.y;
            face(king, p, b);
            king.setState("attack");
            audio.play("hammerfall", .3, 3);
            const k = cast.rnd() < .5 ? -1 : 1;
            let M = cast.rnd() * Math.PI * 2;
            const E = Array.from({ length: spokes }, () => {
                const z = game.zoneDecal("rect");
                z.h = width;
                z.w = reach;
                z.alpha = 0;
                return z;
            }), $ = game.zoneDecal("circle", 0);
            $.setTint(.1, .1, .14);
            $.progress = 1;
            $.alpha = 0;
            const C = assets.fxTextures.get("tex_goblin_trident"), A = C ? new Sprite(C) : new Sprite;
            A.anchor.set(tridentPivot, 1);
            A.scale.set(1.8);
            const T = assets.fxTextures.get("tex_lens1"), I = T ? new Sprite(T) : new Sprite;
            I.anchor.set(.5);
            I.blendMode = "add";
            I.tint = 10473727;
            I.alpha = 0;
            I.y = -A.height * .86;
            const R = new Container;
            R.addChild(A, I);
            const N = { x: v, y: x };
            let j = 0, q = 0, K = 0, F = !1, D = !1;
            const W = 520, O = 520 + windup, G = O + seconds * 1e3, L = G + 480, B = { view: R, upright: !0, anchor: N, lift: 70, update(z) {
                    if (king.dead || king.removed || j >= L) {
                        for (const Me of E)
                            Me.dispose();
                        $.dispose();
                        return true;
                    }
                    if (j += z, j < W) {
                        const Me = j / 520;
                        N.x = v + (p - v) * Me;
                        N.y = x + (b - x) * Me;
                        B.lift = 70 * (1 - Me) + sin(Me * Math.PI) * 90;
                        A.rotation = k * (1 - Me) * 4.2;
                        $.x = N.x;
                        $.y = N.y;
                        $.w = $.h = 24 + 26 * Me;
                        $.alpha = .2 + .3 * Me;
                        return false;
                    }
                    if (!F) {
                        F = !0;
                        N.x = p;
                        N.y = b;
                        B.lift = 0;
                        A.rotation = 0;
                        $.dispose();
                        impact(game, "thunder", p, b, 50);
                        addEffect(game, impactRing(game, p, b, 80));
                        addEffect(game, spriteEffect("fx_smoke", p, b, { add: !1, scale: .9 }));
                        game.shake(.2, 5);
                        audio.play("ef_thunderstorm", .35, 3);
                        for (let Me = 0; Me < 3; Me++) {
                            const me = cast.rnd() * Math.PI * 2;
                            addEffect(game, lightning(game, { x: p, y: b }, { x: p + cos(me) * (40 + cast.rnd() * 40), y: b + sin(me) * (40 + cast.rnd() * 40) }, .6));
                        }
                    }
                    const V = j - W, Q = j >= O && j < G;
                    Q && (M += k * angularSpeed * (z / 1e3));
                    const ne = .5 + .5 * sin(j * .012), oe = j >= G ? Math.max(0, 1 - (j - G) / 480) : 1;
                    I.alpha = Math.min(1, V / 200) * (.45 + .35 * ne) * oe;
                    I.scale.set(.45 + .15 * ne + (j >= G ? .4 * (1 - oe) : 0));
                    A.x = Q ? sin(j * .09) * 1.4 : 0;
                    j >= G && (D || (D = !0, impact(game, "thunder", p, b, 40, !0), addEffect(game, spriteEffect("fx_smoke", p, b, { add: !1, scale: .7 }))), B.lift = (1 - oe) * 45, A.alpha = oe);
                    const qe = game.player;
                    let rt = !1;
                    const ht = j >= G ? oe : 1;
                    for (let Me = 0; Me < spokes; Me++) {
                        const me = M + Me * Math.PI * 2 / spokes, De = E[Me];
                        De.x = p + cos(me) * reach * .5;
                        De.y = b + sin(me) * reach * .5;
                        De.rotation = me;
                        De.alpha = Math.min(1, V / 140) * ht;
                        De.progress = Math.min(1, V / windup);
                        Q && !qe.dead && contains({ kind: "line", x: p, y: b, ang: me, len: reach, w: width }, qe.x, qe.y) && (rt = !0);
                    }
                    if (Q && j - O >= K * 250) {
                        const Me = M + K % spokes * Math.PI * 2 / spokes;
                        K++;
                        addEffect(game, lightning(game, { x: p, y: b }, { x: p + cos(Me) * reach, y: b + sin(Me) * reach }, .9));
                    }
                    rt && game.time >= q && (q = game.time + interval, hitPlayer(game, king, damage), impact(game, "thunder", qe.x, qe.y, 30, !0), addEffect(game, strEffect("str_dkhit", qe.x, qe.y, .8)));
                    return false;
                } };
            game.addFx(B);
            king.castLockUntil = game.time + (520 + windup) / 1e3 + seconds + .4;
            return 520 / 1e3 + .3;
        };
    }
    function royalTreasure(count, turns, innerRadius, outerRadius, radius, windup, interval, damage) {
        return (game, king, cast) => {
            const h = cast.aim(), m = cast.rnd() * Math.PI * 2, f = cast.rnd() < .5 ? -1 : 1;
            king.setState("attack");
            audio.play("ef_coin", .4, 3);
            for (let g = 0; g < count; g++) {
                const y = g / (count - 1), p = m + f * y * turns * Math.PI * 2, b = innerRadius + (outerRadius - innerRadius) * y, v = h.x + cos(p) * b, x = h.y + sin(p) * b;
                warn(game, king, { kind: "circle", x: v, y: x, r: radius }, windup + g * interval * 1e3, () => hitPlayer(game, king, damage), () => impact(game, "gold", v, x, radius, g % 3 !== 0));
            }
            return windup / 1e3 + .4;
        };
    }
    function royalEnclosure(width, thickness, gap, windup, duration, damage) {
        return (game, king, cast) => {
            const m = cast.aim(), f = m.x, g = m.y, y = Math.floor(cast.rnd() * 4), p = (cast.rnd() - .5) * .8;
            king.setState("attack");
            face(king, f, g);
            audio.play("mc_loud", .35, 2);
            const b = Array.from({ length: 5 }, () => {
                const T = game.zoneDecal("rect");
                T.h = thickness;
                T.alpha = 0;
                return T;
            }), v = settings.fxQuality === "low" || lowPower ? 3 : 5, x = [];
            for (let T = 0; T < 4; T++)
                for (let I = 0; I < v; I++) {
                    const R = new ActorSprite(assets.sheet(guardSheet), "idle"), N = new Container;
                    N.addChild(R);
                    N.visible = !1;
                    N.alpha = 0;
                    x.push({ view: N, s: R, at: { x: f, y: g }, side: T, frac: (I + .5) / v, on: !1 });
                }
            for (const T of x)
                game.addFx({ view: T.view, upright: !0, anchor: T.at, update(I) {
                        T.s.update(I);
                        return k >= windup + duration + 420 || king.dead || king.removed;
                    } });
            let k = 0, M = !1, E = 0, $ = !1, C = !1, A = !1;
            game.addFx({ view: new Container, update(T) {
                    const I = () => {
                        for (const B of b)
                            B.dispose();
                        return true;
                    };
                    if (king.dead || king.removed)
                        return I();
                    k += T;
                    const R = k < windup ? 0 : Math.min(1, (k - windup) / duration), N = width + (50 - width) * R, j = [[f - N, g - N], [f + N, g - N], [f + N, g + N], [f - N, g + N]], q = 2 * N, K = .5 + p, F = Math.max(0, K - gap / 2 / q), D = Math.min(1, K + gap / 2 / q), W = [];
                    for (let B = 0; B < 4; B++) {
                        const [z, V] = j[B], [Q, ne] = j[(B + 1) % 4];
                        B !== y ? W.push([z, V, Q, ne]) : (F > .001 && W.push([z, V, z + (Q - z) * F, V + (ne - V) * F]), D < .999 && W.push([z + (Q - z) * D, V + (ne - V) * D, Q, ne]));
                    }
                    const O = k >= windup && R < 1, G = k >= windup + duration ? Math.max(0, 1 - (k - windup - duration) / 420) : 1;
                    b.forEach((B, z) => {
                        const V = W[z];
                        if (!V) {
                            B.alpha = 0;
                            return;
                        }
                        B.x = (V[0] + V[2]) / 2;
                        B.y = (V[1] + V[3]) / 2;
                        B.w = length(V[2] - V[0], V[3] - V[1]);
                        B.rotation = atan2(V[3] - V[1], V[2] - V[0]);
                        B.alpha = Math.min(1, k / 140) * G;
                        B.progress = Math.min(1, k / windup);
                    });
                    const L = Math.max(N, 105);
                    for (const B of x) {
                        const z = f + (B.side === 1 || B.side === 2 ? L : -L), V = g + (B.side >= 2 ? L : -L), Q = (B.side + 1) % 4, ne = f + (Q === 1 || Q === 2 ? L : -L), oe = g + (Q >= 2 ? L : -L);
                        B.at.x = z + (ne - z) * B.frac;
                        B.at.y = V + (oe - V) * B.frac;
                        const qe = B.side === y && B.frac > F - .06 && B.frac < D + .06;
                        C || !qe && k >= (B.frac * .6 + B.side * .05) * windup && !B.on && (B.on = !0, B.view.visible = !0, B.s.dir = direction(f - B.at.x || .01, g - B.at.y), addEffect(game, spriteEffect("fx_smoke", B.at.x, B.at.y, { add: !1, scale: .5 })));
                        B.on && (B.view.alpha = Math.min(1, B.view.alpha + T / 200) * (qe ? 0 : 1) * G, B.view.visible = !qe && G > 0);
                    }
                    if (k >= windup && !C) {
                        C = !0;
                        for (const B of x)
                            B.s.play("walk");
                    }
                    if (C && !A && N <= 105) {
                        A = !0;
                        for (const B of x)
                            B.s.play("idle");
                    }
                    if (O && k - windup >= E * 300) {
                        for (let B = 0; B < 4; B++) {
                            const z = x[B * v + E % v];
                            z != null && z.view.visible && addEffect(game, spriteEffect("fx_smoke", z.at.x, z.at.y, { add: !1, scale: .35 }));
                        }
                        E++;
                    }
                    if (!$ && R >= 1) {
                        $ = !0;
                        for (const B of x)
                            B.view.visible && B.s.play("attack", !1, !0);
                        addEffect(game, impactRing(game, f, g, 150));
                        addEffect(game, spriteEffect("fx_smoke", f, g, { add: !1, scale: 1 }));
                        game.shake(.2, 4);
                        audio.play("hammerfall", .4, 3);
                        game.schedule(420 / 1e3 * .6, () => {
                            for (const B of x)
                                B.view.visible && addEffect(game, spriteEffect("fx_smoke", B.at.x, B.at.y, { add: !1, scale: .55 }));
                        });
                    }
                    if (k >= windup) {
                        const B = game.player;
                        !M && !B.dead && R < 1 && W.some(z => distanceToSegmentSquared(B.x, B.y, z[0], z[1], z[2], z[3]) < (thickness / 2 + playerRadius) * (thickness / 2 + playerRadius)) && (M = !0, hitPlayer(game, king, damage), addEffect(game, strEffect("str_dkhit", B.x, B.y, .9)), game.shake(.15, 3));
                    }
                    return k < windup + duration + 420 ? !1 : I();
                } });
            king.castLockUntil = game.time + (windup + duration) / 1e3 + .3;
            return .8;
        };
    }
    const skills = [skill("三叉戟橫掃", 3.5, 270, tridentSweep(250, .6, 750, 1.5)), skill("雷電三叉戟", 8, 560, lightningTrident(500, 54, 850, 3, 150, 80, 600, .45, 2.2, 1.8)), skill("迴旋三叉戟", 13, 650, spinningTrident(3, 330, 48, 1e3, 3.2, 1.15, .5, 1.6)), skill("國王的寶藏", 12, 700, royalTreasure(16, 1.75, 30, 260, 62, 1e3, .13, 2.2)), skill("皇家包圍網", 14, 700, royalEnclosure(260, 44, 130, 900, 2500, 2.4)), skill("國王連續突刺", 9, 520, royalThrusts(3, 340, 70, 650, .15, 2.3)), skill("雷電壕溝", 16, 2e3, electrifiedPit(4, 1100, 1.4, 2.4)), skill("皇家雷暴", 15, 2e3, royalStorm(7, .55, 75, 900, 2)), skill("國王之怒", 18, 2e3, royalFury(5, 2.8, 196, 56, .9, 2.6))];
    // Adapt wall spawns and suspended encounter state to the offline engine.
    function horde(game, pool, health, count) {
        const wall = game.script.hordeWall;
        const half = wall.half - 40;
        let spawned = 0;
        for (let i = 0; i < count; i++) {
            const distance = (i + gameRandom() * .5) / count * 8 * half;
            const side = Math.min(3, Math.floor(distance / (2 * half)));
            const offset = distance - side * 2 * half - half;
            let x = wall.x + [offset, half, -offset, -half][side];
            let y = wall.y + [-half, offset, half, -offset][side];
            const walkable = () => !game.walk || (game.walk.walkable(x, y) && game.walk.reachable(x, y));
            for (let retry = 0; retry < 4 && !walkable(); retry++) {
                x += (wall.x - x) * .08;
                y += (wall.y - y) * .08;
            }
            if (!walkable())
                continue;
            const mob = game.spawnEnemy(pool[Math.floor(gameRandom() * pool.length)], health, false, { x, y });
            if (!mob)
                continue;
            mob.speedMult = hordeSpeed();
            spawned++;
            if (i % 3 === 0 && game.onScreen(x, y) && game.fxRoom(true))
                game.addFx(spriteEffect("fx_smoke", x, y, { add: false, scale: .6 }));
        }
        return spawned;
    }
    function decorate(game, king) {
        if (king.def.id !== "goblin_king_t")
            return;
        const phases = game.script.thronePhases;
        const rng = seededRandom(7331);
        const state = king.throneState ??= { phase: 0, mode: "up", nextVolley: game.time + 6, volley: 0, downUntil: 0 };
        const guards = [];
        const spacing = (reduceParticles() ? 5 : 2.5) * 64;
        for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
            for (let offset = -arena.r + spacing / 2; offset <= arena.r - spacing / 4; offset += spacing) {
                if (dy === -1 && Math.abs(offset) < 224)
                    continue;
                const x = arena.x + dx * (arena.r + 64) + (dy ? offset : 0), y = arena.y + dy * (arena.r + 64) + (dx ? offset : 0);
                const sprite = new ActorSprite(assets.sheet("goblin_archer"), "idle");
                const view = new Container();
                sprite.dir = direction(-dx, -dy);
                view.addChild(sprite);
                view.position.set(x, y);
                view.zIndex = y;
                game.entityLayer.addChild(view);
                guards.push({ view, sprite, back: 0 });
            }
        }
        function onThrone() {
            king.x = thronePosition.x;
            king.y = thronePosition.y;
            king.skillCap = 0;
            king.throneFloor = king.hp;
            king.hiddenUntil = game.time + .5;
            king.busyUntil = game.time + .5;
            game.spawnHold = false;
        }
        function fight() {
            const phase = phases[state.phase - 1];
            king.skillCap = phase.skills;
            king.throneFloor = Math.ceil(king.maxHp * phase.hp);
            game.spawnHold = true;
        }
        // Snapshots keep absolute expedition times. A suspended leap resumes at its destination.
        if (state.mode === "returning")
            state.mode = "up";
        if (state.mode === "descending") {
            state.mode = "down";
            king.x = state.targetX;
            king.y = state.targetY;
        }
        if (state.mode === "up")
            onThrone();
        else
            fight();
        game.addFx({ view: new Container(), update(delta) {
                if (king.dead || king.removed) {
                    game.spawnHold = false;
                    for (const guard of guards)
                        guard.view.destroy({ children: true });
                    return true;
                }
                for (const guard of guards) {
                    guard.sprite.update(delta);
                    if (guard.back > 0 && (guard.back -= delta) <= 0)
                        guard.sprite.play("idle");
                }
                if (state.mode === "returning" || state.mode === "descending") {
                    if (game.time < state.jumpUntil)
                        return false;
                    if (state.mode === "returning") {
                        state.mode = "up";
                        state.nextVolley = game.time + 3;
                        onThrone();
                    }
                    else {
                        state.mode = "down";
                        fight();
                    }
                }
                if (state.mode === "up") {
                    onThrone();
                    const next = phases[state.phase];
                    if (next && game.time >= next.at - (state.phase === phases.length-1 ? .25 : 0)) {
                        state.phase++;
                        const final = state.phase === phases.length;
                        if (final && game.mvpUntil < 0)
                            game.mvpUntil = game.time + finalTimeLimit();
                        speak(game, king, final ? "遊戲結束了！" : "現在輪到我了！");
                        const dx = game.player.x - arena.x, dy = game.player.y - arena.y;
                        const ratio = Math.min(1, (arena.r - 160) / Math.max(1, length(dx, dy)));
                        const pos = { x: arena.x + dx * ratio, y: arena.y + dy * ratio };
                        state.targetX = pos.x;
                        state.targetY = pos.y;
                        state.mode = "descending";
                        state.jumpUntil = game.time + royalLeap(game, king, { rnd: rng }, pos, 140, 1300, 2.4);
                        state.downUntil = next.at + next.secs + (state.jumpUntil - game.time);
                        king.busyUntil = king.hiddenUntil = state.jumpUntil;
                        fight();
                    }
                    else if (game.time >= state.nextVolley) {
                        state.nextVolley = game.time + volleyInterval;
                        for (const guard of guards) {
                            guard.sprite.play("attack", false, true);
                            guard.back = 700;
                        }
                        fireWallVolley(game, king, state.volley++, rng);
                    }
                    return false;
                }
                const phase = phases[state.phase - 1];
                if (phase.secs && king.busyUntil <= game.time && (king.hp <= king.throneFloor || game.time >= state.downUntil)) {
                    state.mode = "returning";
                    king.skillCap = 0;
                    king.throneFloor = king.hp;
                    speak(game, king, "弓箭手，放箭！");
                    state.jumpUntil = game.time + royalLeap(game, king, { rnd: rng }, thronePosition, 140, 1300, 0);
                    king.busyUntil = king.hiddenUntil = state.jumpUntil;
                }
                return false;
            } });
    }
    function protect(king) {
        let hp = king.hp;
        king.throneFloor = hp;
        Object.defineProperty(king, "hp", {
            enumerable: true,
            configurable: true,
            get() {
                return hp;
            },
            set(value) {
                hp = Math.max(king.throneFloor, value);
            }
        });
    }
    return { skills, decorate, horde, protect };
}
