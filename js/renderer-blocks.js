// renderer-blocks.js — depends on: constants.js, state.js, simulation.js, renderer-core.js

// All block/tile drawing methods — mixed into CanvasRenderer after definition.

const _rendererBlocks = {

    drawGround() {
        // Extended property — covers hotel, restaurant patio, parking lot, front plaza, road, and garden
        const C_MIN = -6, C_MAX = GRID_COLS + 6;
        const R_MIN = -3, R_MAX = GRID_ROWS + 5;

        for (let r = R_MIN; r <= R_MAX; r++) {
            for (let c = C_MIN; c <= C_MAX; c++) {
                const screen = isoToScreen(c, r, 0, this.canvas.width, this.canvas.height);
                const tw = TILE_WIDTH * state.zoom;
                const th = TILE_HEIGHT * state.zoom;

                // Terrain zone classification
                const isHotelBase  = c >= 0 && c < GRID_COLS  && r >= 0 && r < GRID_ROWS;
                const isRestPatio  = c >= -5 && c <= -1        && r >= -1 && r <= GRID_ROWS;
                const isParkLot    = c >= GRID_COLS && c <= GRID_COLS + 3 && r >= -1 && r <= GRID_ROWS;
                const isFrontPlaza = r >= GRID_ROWS && r <= GRID_ROWS + 1 && c >= -1 && c <= GRID_COLS;
                const isRoad       = r >= GRID_ROWS + 2 && r <= GRID_ROWS + 3;

                let fillA, fillB, strokeCol;
                if (isHotelBase) {
                    fillA = '#0f172a'; fillB = '#1e293b'; strokeCol = '#334155';
                } else if (isRestPatio) {
                    fillA = '#1c2535'; fillB = '#243248'; strokeCol = '#2d3d58';
                } else if (isParkLot) {
                    fillA = '#1a2433'; fillB = '#21303f'; strokeCol = '#2b3a4e';
                } else if (isFrontPlaza) {
                    fillA = '#3a3330'; fillB = '#47403c'; strokeCol = '#57504a';
                } else if (isRoad) {
                    fillA = '#374151'; fillB = '#4b5563'; strokeCol = '#6b7280';
                } else {
                    // Garden / grass
                    fillA = '#14532d'; fillB = '#166534'; strokeCol = '#15803d';
                }

                this.ctx.beginPath();
                this.ctx.moveTo(screen.x, screen.y);
                this.ctx.lineTo(screen.x + tw, screen.y + th);
                this.ctx.lineTo(screen.x, screen.y + th * 2);
                this.ctx.lineTo(screen.x - tw, screen.y + th);
                this.ctx.closePath();
                this.ctx.fillStyle = (r + c) % 2 === 0 ? fillA : fillB;
                this.ctx.fill();
                this.ctx.strokeStyle = strokeCol;
                this.ctx.lineWidth = 0.5;
                this.ctx.stroke();
            }
        }
    },

    drawIsometricCube(cx, cy, width, height, colors, strokeColor, isHovered) {
        const w = width * state.zoom;
        const h = TILE_HEIGHT * 2 * state.zoom;
        const d = height * state.zoom;

        const leftX = cx - w;
        const rightX = cx + w;
        const topY = cy - d;
        const botY = cy + h;

        // Top
        this.ctx.beginPath();
        this.ctx.moveTo(cx, cy - d);
        this.ctx.lineTo(cx + w, cy - d + h/2);
        this.ctx.lineTo(cx, cy - d + h);
        this.ctx.lineTo(cx - w, cy - d + h/2);
        this.ctx.closePath();
        this.ctx.fillStyle = isHovered ? '#6366f1' : colors.top;
        this.ctx.fill();
        this.ctx.strokeStyle = strokeColor;
        this.ctx.lineWidth = 1;
        this.ctx.stroke();

        // Left
        this.ctx.beginPath();
        this.ctx.moveTo(cx - w, cy - d + h/2);
        this.ctx.lineTo(cx, cy - d + h);
        this.ctx.lineTo(cx, cy + h);
        this.ctx.lineTo(cx - w, cy + h/2);
        this.ctx.closePath();
        this.ctx.fillStyle = isHovered ? '#4f46e5' : colors.left;
        this.ctx.fill();
        this.ctx.stroke();

        // Right
        this.ctx.beginPath();
        this.ctx.moveTo(cx, cy - d + h);
        this.ctx.lineTo(cx + w, cy - d + h/2);
        this.ctx.lineTo(cx + w, cy + h/2);
        this.ctx.lineTo(cx, cy + h);
        this.ctx.closePath();
        this.ctx.fillStyle = isHovered ? '#3730a3' : colors.right;
        this.ctx.fill();
        this.ctx.stroke();
    },

    drawIsoBox(cx, cy, u1, u2, v1, v2, h1, h2, colors) {
        const p000 = getIsoLoc(cx, cy, u1, v1, h1);
        const p100 = getIsoLoc(cx, cy, u2, v1, h1);
        const p010 = getIsoLoc(cx, cy, u1, v2, h1);
        const p110 = getIsoLoc(cx, cy, u2, v2, h1);

        const p001 = getIsoLoc(cx, cy, u1, v1, h2);
        const p101 = getIsoLoc(cx, cy, u2, v1, h2);
        const p011 = getIsoLoc(cx, cy, u1, v2, h2);
        const p111 = getIsoLoc(cx, cy, u2, v2, h2);

        // Left Face
        this.ctx.beginPath();
        this.ctx.moveTo(p010.x, p010.y);
        this.ctx.lineTo(p110.x, p110.y);
        this.ctx.lineTo(p111.x, p111.y);
        this.ctx.lineTo(p011.x, p011.y);
        this.ctx.closePath();
        this.ctx.fillStyle = colors.left;
        this.ctx.fill();
        this.ctx.strokeStyle = colors.stroke || 'rgba(15,23,42,0.15)';
        this.ctx.stroke();

        // Right Face
        this.ctx.beginPath();
        this.ctx.moveTo(p100.x, p100.y);
        this.ctx.lineTo(p110.x, p110.y);
        this.ctx.lineTo(p111.x, p111.y);
        this.ctx.lineTo(p101.x, p101.y);
        this.ctx.closePath();
        this.ctx.fillStyle = colors.right;
        this.ctx.fill();
        this.ctx.stroke();

        // Top Face
        this.ctx.beginPath();
        this.ctx.moveTo(p001.x, p001.y);
        this.ctx.lineTo(p101.x, p101.y);
        this.ctx.lineTo(p111.x, p111.y);
        this.ctx.lineTo(p011.x, p011.y);
        this.ctx.closePath();
        this.ctx.fillStyle = colors.top;
        this.ctx.fill();
        this.ctx.stroke();
    },

    // Transparent lift track lines drawn behind rooms
    drawElevatorShaftBackLine() {
        const base = isoToScreen(ELEVATOR_C, ELEVATOR_R, 0, this.canvas.width, this.canvas.height);
        const ePosBottom = getIsoLoc(base.x, base.y, ELEVATOR_U, ELEVATOR_V, 0);
        const ePosTop = getIsoLoc(base.x, base.y, ELEVATOR_U, ELEVATOR_V, state.hotel.length);

        this.ctx.beginPath();
        this.ctx.moveTo(ePosBottom.x, ePosBottom.y);
        this.ctx.lineTo(ePosTop.x, ePosTop.y);
        this.ctx.strokeStyle = 'rgba(99, 102, 241, 0.25)';
        this.ctx.lineWidth = 14 * state.zoom;
        this.ctx.stroke();

        this.ctx.beginPath();
        this.ctx.moveTo(ePosBottom.x, ePosBottom.y);
        this.ctx.lineTo(ePosTop.x, ePosTop.y);
        this.ctx.strokeStyle = 'rgba(34, 211, 238, 0.4)';
        this.ctx.lineWidth = 2 * state.zoom;
        this.ctx.stroke();
    },

    drawElevatorCabins() {
        const base = isoToScreen(ELEVATOR_C, ELEVATOR_R, 0, this.canvas.width, this.canvas.height);

        // Scan for riders
        state.walkers.forEach(w => {
            if (w.state === 'elevator_up' || w.state === 'elevator_down') {
                // Don't draw cabin when it's visually inside a guest room at the elevator column
                const floorIndex = Math.round(w.f);
                if (floorIndex >= 1 && floorIndex < state.hotel.length) {
                    const cellAtShaft = state.hotel[floorIndex]?.[ELEVATOR_R]?.[ELEVATOR_C];
                    if (cellAtShaft && cellAtShaft.type === 'guest') return;
                }
                const cabPos = getIsoLoc(base.x, base.y, ELEVATOR_U, ELEVATOR_V, w.f);

                // Draw glowing sliding glass bubble cabin
                this.ctx.beginPath();
                this.ctx.arc(cabPos.x, cabPos.y - 12 * state.zoom, 10 * state.zoom, 0, Math.PI * 2);
                this.ctx.fillStyle = 'rgba(6, 182, 212, 0.15)';
                this.ctx.fill();
                this.ctx.strokeStyle = '#22d3ee';
                this.ctx.lineWidth = 2;
                this.ctx.stroke();

                // Small light flare inside cabin
                this.ctx.beginPath();
                this.ctx.arc(cabPos.x - 3 * state.zoom, cabPos.y - 15 * state.zoom, 3 * state.zoom, 0, Math.PI * 2);
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                this.ctx.fill();
            }
        });
    },

    drawLobbyBlock(col, row, floor, isHovered) {
        const screen = isoToScreen(col, row, floor, this.canvas.width, this.canvas.height);

        if (state.viewMode === 'exterior') {
            const colors = { top: '#1e293b', left: '#0f172a', right: '#020617' };
            this.drawIsometricCube(screen.x, screen.y, TILE_WIDTH, FLOOR_HEIGHT, colors, '#334155', isHovered);
            return;
        }

        // Back-Left Wall
        const w1 = getIsoLoc(screen.x, screen.y, 0, 0, 0);
        const w2 = getIsoLoc(screen.x, screen.y, 1, 0, 0);
        const w3 = getIsoLoc(screen.x, screen.y, 1, 0, 1);
        const w4 = getIsoLoc(screen.x, screen.y, 0, 0, 1);
        this.ctx.beginPath();
        this.ctx.moveTo(w1.x, w1.y); this.ctx.lineTo(w2.x, w2.y); this.ctx.lineTo(w3.x, w3.y); this.ctx.lineTo(w4.x, w4.y);
        this.ctx.closePath();
        this.ctx.fillStyle = isHovered ? '#1e1b4b' : '#1e293b';
        this.ctx.fill();
        this.ctx.strokeStyle = '#334155';
        this.ctx.stroke();

        // Back-Right Wall
        const wr1 = getIsoLoc(screen.x, screen.y, 0, 0, 0);
        const wr2 = getIsoLoc(screen.x, screen.y, 0, 1, 0);
        const wr3 = getIsoLoc(screen.x, screen.y, 0, 1, 1);
        const wr4 = getIsoLoc(screen.x, screen.y, 0, 0, 1);
        this.ctx.beginPath();
        this.ctx.moveTo(wr1.x, wr1.y); this.ctx.lineTo(wr2.x, wr2.y); this.ctx.lineTo(wr3.x, wr3.y); this.ctx.lineTo(wr4.x, wr4.y);
        this.ctx.closePath();
        this.ctx.fillStyle = isHovered ? '#0f172a' : '#0f172a';
        this.ctx.fill();
        this.ctx.strokeStyle = '#334155';
        this.ctx.stroke();

        // Checkered Lobby Marble floor
        for (let u = 0; u < 1; u += 0.25) {
            for (let v = 0; v < 1; v += 0.25) {
                const f1 = getIsoLoc(screen.x, screen.y, u, v, 0);
                const f2 = getIsoLoc(screen.x, screen.y, u + 0.25, v, 0);
                const f3 = getIsoLoc(screen.x, screen.y, u + 0.25, v + 0.25, 0);
                const f4 = getIsoLoc(screen.x, screen.y, u, v + 0.25, 0);

                this.ctx.beginPath();
                this.ctx.moveTo(f1.x, f1.y); this.ctx.lineTo(f2.x, f2.y); this.ctx.lineTo(f3.x, f3.y); this.ctx.lineTo(f4.x, f4.y);
                this.ctx.closePath();
                this.ctx.fillStyle = (Math.round(u * 4) + Math.round(v * 4)) % 2 === 0 ? '#334155' : '#475569';
                this.ctx.fill();
                this.ctx.strokeStyle = 'rgba(15,23,42,0.15)';
                this.ctx.stroke();
            }
        }

        // --- Furniture Layout ---
        // Mahogany Reception Counter desk
        this.drawIsoBox(screen.x, screen.y, 0.4, 0.7, 0.4, 0.52, 0, 0.35, {
            top: '#78350f', left: '#92400e', right: '#b45309', stroke: '#451a03'
        });

        // Cozy Red Lounge sofa
        this.drawIsoBox(screen.x, screen.y, 0.1, 0.25, 0.45, 0.85, 0, 0.18, {
            top: '#dc2626', left: '#b91c1c', right: '#991b1b'
        });
        this.drawIsoBox(screen.x, screen.y, 0.1, 0.15, 0.45, 0.85, 0.18, 0.38, {
            top: '#b91c1c', left: '#991b1b', right: '#7f1d1d'
        });

        // Decorative plant pots
        this.drawIsoBox(screen.x, screen.y, 0.82, 0.92, 0.12, 0.22, 0, 0.2, {
            top: '#d97706', left: '#b45309', right: '#92400e'
        });
        const plantLoc = getIsoLoc(screen.x, screen.y, 0.87, 0.17, 0.35);
        this.ctx.beginPath();
        this.ctx.arc(plantLoc.x, plantLoc.y, 5 * state.zoom, 0, Math.PI * 2);
        this.ctx.fillStyle = '#059669';
        this.ctx.fill();
    },

    drawGuestBlock(col, row, floor, cell, isHovered) {
        const screen = isoToScreen(col, row, floor, this.canvas.width, this.canvas.height);

        if (state.viewMode === 'exterior') {
            let colors = { top: '#cbd5e1', left: '#94a3b8', right: '#64748b' };
            if (cell.level === 2) colors = { top: '#93c5fd', left: '#60a5fa', right: '#2563eb' };
            if (cell.level === 3) colors = { top: '#fde047', left: '#facc15', right: '#ca8a04' };
            if (cell.level >= 4) colors = { top: '#c084fc', left: '#a855f7', right: '#7e22ce' };

            this.drawIsometricCube(screen.x, screen.y, TILE_WIDTH, FLOOR_HEIGHT, colors, '#475569', isHovered);
            this.drawWindows(screen, cell);
            this.drawRoomStatusIcons(screen, cell);
            return;
        }

        // Inside layout theme wallpapers
        let wallL = '#e2e8f0';
        let wallR = '#cbd5e1';
        let floorL = '#78350f';
        let floorR = '#5b21b6'; // defaults

        if (cell.level === 2) { // Deluxe Teal Carpet
            wallL = '#f0fdf4'; wallR = '#dcfce7'; floorL = '#0d9488'; floorR = '#0f766e';
        } else if (cell.level === 3) { // Royal Indigo Wall
            wallL = '#e0e7ff'; wallR = '#c7d2fe'; floorL = '#312e81'; floorR = '#1e1b4b';
        } else if (cell.level >= 4) { // Platinum Suite
            wallL = '#faf5ff'; wallR = '#f3e8ff'; floorL = '#581c87'; floorR = '#4c1d95';
        } else { // Standard Wood planks
            floorL = '#a16207'; floorR = '#854d0e';
        }

        // Draw Left Wall Frame
        const wl1 = getIsoLoc(screen.x, screen.y, 0, 0, 0);
        const wl2 = getIsoLoc(screen.x, screen.y, 1, 0, 0);
        const wl3 = getIsoLoc(screen.x, screen.y, 1, 0, 1);
        const wl4 = getIsoLoc(screen.x, screen.y, 0, 0, 1);
        this.ctx.beginPath();
        this.ctx.moveTo(wl1.x, wl1.y); this.ctx.lineTo(wl2.x, wl2.y); this.ctx.lineTo(wl3.x, wl3.y); this.ctx.lineTo(wl4.x, wl4.y);
        this.ctx.closePath();
        this.ctx.fillStyle = isHovered ? '#6366f1' : (cell.status === 'building' ? '#475569' : wallL);
        this.ctx.fill();
        this.ctx.strokeStyle = '#94a3b8';
        this.ctx.stroke();

        // Draw Right Wall Frame
        const wr1 = getIsoLoc(screen.x, screen.y, 0, 0, 0);
        const wr2 = getIsoLoc(screen.x, screen.y, 0, 1, 0);
        const wr3 = getIsoLoc(screen.x, screen.y, 0, 1, 1);
        const wr4 = getIsoLoc(screen.x, screen.y, 0, 0, 1);
        this.ctx.beginPath();
        this.ctx.moveTo(wr1.x, wr1.y); this.ctx.lineTo(wr2.x, wr2.y); this.ctx.lineTo(wr3.x, wr3.y); this.ctx.lineTo(wr4.x, wr4.y);
        this.ctx.closePath();
        this.ctx.fillStyle = isHovered ? '#4f46e5' : (cell.status === 'building' ? '#334155' : wallR);
        this.ctx.fill();
        this.ctx.strokeStyle = '#94a3b8';
        this.ctx.stroke();

        // Check if under active build progress
        if (cell.status === 'building') {
            this.drawBuildupStages(screen, cell);
        } else {
            // Standard Planks floor
            for (let u = 0; u < 1; u += 0.2) {
                const f1 = getIsoLoc(screen.x, screen.y, u, 0, 0);
                const f2 = getIsoLoc(screen.x, screen.y, u + 0.2, 0, 0);
                const f3 = getIsoLoc(screen.x, screen.y, u + 0.2, 1, 0);
                const f4 = getIsoLoc(screen.x, screen.y, u, 1, 0);

                this.ctx.beginPath();
                this.ctx.moveTo(f1.x, f1.y); this.ctx.lineTo(f2.x, f2.y); this.ctx.lineTo(f3.x, f3.y); this.ctx.lineTo(f4.x, f4.y);
                this.ctx.closePath();
                this.ctx.fillStyle = (Math.round(u * 5) % 2 === 0) ? floorL : floorR;
                this.ctx.fill();
                this.ctx.strokeStyle = 'rgba(15,23,42,0.1)';
                this.ctx.stroke();
            }

            // Draw Furniture depending on Luxury Suite level
            this.drawSuiteFurniture(screen, cell);
        }

        // Overlay status indicators
        this.drawRoomStatusIcons(screen, cell);
    },

    drawFacilityBlock(col, row, floor, cell, isHovered) {
        const screen = isoToScreen(col, row, floor, this.canvas.width, this.canvas.height);
        const isRest = cell.type === 'restaurant';

        if (state.viewMode === 'exterior') {
            const colors = isRest
                ? { top: '#fb923c', left: '#ea580c', right: '#9a3412' }
                : { top: '#64748b', left: '#475569', right: '#334155' };
            this.drawIsometricCube(screen.x, screen.y, TILE_WIDTH, FLOOR_HEIGHT, colors, '#1e293b', isHovered);
            if (isRest) {
                this.drawWindows(screen, { guestId: cell.status === 'ready' ? 1 : null });
            }
            this.drawRoomStatusIcons(screen, cell);
            return;
        }

        const wallL = isRest ? '#fff7ed' : '#e2e8f0';
        const wallR = isRest ? '#ffedd5' : '#cbd5e1';

        const wl1 = getIsoLoc(screen.x, screen.y, 0, 0, 0);
        const wl2 = getIsoLoc(screen.x, screen.y, 1, 0, 0);
        const wl3 = getIsoLoc(screen.x, screen.y, 1, 0, 1);
        const wl4 = getIsoLoc(screen.x, screen.y, 0, 0, 1);
        this.ctx.beginPath();
        this.ctx.moveTo(wl1.x, wl1.y); this.ctx.lineTo(wl2.x, wl2.y); this.ctx.lineTo(wl3.x, wl3.y); this.ctx.lineTo(wl4.x, wl4.y);
        this.ctx.closePath();
        this.ctx.fillStyle = isHovered ? '#6366f1' : (cell.status === 'building' ? '#475569' : wallL);
        this.ctx.fill();
        this.ctx.strokeStyle = '#94a3b8';
        this.ctx.stroke();

        const wr1 = getIsoLoc(screen.x, screen.y, 0, 0, 0);
        const wr2 = getIsoLoc(screen.x, screen.y, 0, 1, 0);
        const wr3 = getIsoLoc(screen.x, screen.y, 0, 1, 1);
        const wr4 = getIsoLoc(screen.x, screen.y, 0, 0, 1);
        this.ctx.beginPath();
        this.ctx.moveTo(wr1.x, wr1.y); this.ctx.lineTo(wr2.x, wr2.y); this.ctx.lineTo(wr3.x, wr3.y); this.ctx.lineTo(wr4.x, wr4.y);
        this.ctx.closePath();
        this.ctx.fillStyle = isHovered ? '#4f46e5' : (cell.status === 'building' ? '#334155' : wallR);
        this.ctx.fill();
        this.ctx.strokeStyle = '#94a3b8';
        this.ctx.stroke();

        if (cell.status === 'building') {
            this.drawBuildupStages(screen, cell);
        } else if (isRest) {
            const floorA = '#9a3412';
            const floorB = '#7c2d12';
            for (let u = 0; u < 1; u += 0.2) {
                const f1 = getIsoLoc(screen.x, screen.y, u, 0, 0);
                const f2 = getIsoLoc(screen.x, screen.y, u + 0.2, 0, 0);
                const f3 = getIsoLoc(screen.x, screen.y, u + 0.2, 1, 0);
                const f4 = getIsoLoc(screen.x, screen.y, u, 1, 0);
                this.ctx.beginPath();
                this.ctx.moveTo(f1.x, f1.y); this.ctx.lineTo(f2.x, f2.y); this.ctx.lineTo(f3.x, f3.y); this.ctx.lineTo(f4.x, f4.y);
                this.ctx.closePath();
                this.ctx.fillStyle = (Math.round(u * 5) % 2 === 0) ? floorA : floorB;
                this.ctx.fill();
            }
            this.drawIsoBox(screen.x, screen.y, 0.2, 0.55, 0.25, 0.55, 0, 0.22, { top: '#fef3c7', left: '#fde68a', right: '#fcd34d' });
            this.drawIsoBox(screen.x, screen.y, 0.55, 0.85, 0.35, 0.75, 0, 0.22, { top: '#fef3c7', left: '#fde68a', right: '#fcd34d' });
            this.drawIsoBox(screen.x, screen.y, 0.42, 0.58, 0.42, 0.58, 0.32, 0.38, { top: '#dc2626', left: '#b91c1c', right: '#991b1b' });
        } else {
            const asph1 = '#334155';
            const asph2 = '#1e293b';
            for (let u = 0; u < 1; u += 0.2) {
                const f1 = getIsoLoc(screen.x, screen.y, u, 0, 0);
                const f2 = getIsoLoc(screen.x, screen.y, u + 0.2, 0, 0);
                const f3 = getIsoLoc(screen.x, screen.y, u + 0.2, 1, 0);
                const f4 = getIsoLoc(screen.x, screen.y, u, 1, 0);
                this.ctx.beginPath();
                this.ctx.moveTo(f1.x, f1.y); this.ctx.lineTo(f2.x, f2.y); this.ctx.lineTo(f3.x, f3.y); this.ctx.lineTo(f4.x, f4.y);
                this.ctx.closePath();
                this.ctx.fillStyle = (Math.round(u * 5) % 2 === 0) ? asph1 : asph2;
                this.ctx.fill();
            }
            const yl = '#facc15';
            this.ctx.strokeStyle = yl;
            this.ctx.lineWidth = 2.2 * state.zoom;
            const p1 = getIsoLoc(screen.x, screen.y, 0.08, 0.15, 0.02);
            const p2 = getIsoLoc(screen.x, screen.y, 0.92, 0.85, 0.02);
            this.ctx.beginPath();
            this.ctx.moveTo(p1.x, p1.y);
            this.ctx.lineTo(p2.x, p2.y);
            this.ctx.stroke();
            this.drawIsoBox(screen.x, screen.y, 0.72, 0.92, 0.08, 0.22, 0, 0.2, { top: '#fbbf24', left: '#f59e0b', right: '#d97706' });
        }

        this.drawRoomStatusIcons(screen, cell);
    },

    // 4-Stage visual buildup loop
    drawBuildupStages(screen, cell) {
        const progress = cell.buildProgress;

        // Stage 1: Concrete base & Raw Steel Rebars [0% - 30%]
        if (progress <= 30) {
            // Concrete base slab
            const f1 = getIsoLoc(screen.x, screen.y, 0, 0, 0);
            const f2 = getIsoLoc(screen.x, screen.y, 1, 0, 0);
            const f3 = getIsoLoc(screen.x, screen.y, 1, 1, 0);
            const f4 = getIsoLoc(screen.x, screen.y, 0, 1, 0);
            this.ctx.beginPath();
            this.ctx.moveTo(f1.x, f1.y); this.ctx.lineTo(f2.x, f2.y); this.ctx.lineTo(f3.x, f3.y); this.ctx.lineTo(f4.x, f4.y);
            this.ctx.closePath();
            this.ctx.fillStyle = '#64748b';
            this.ctx.fill();
            this.ctx.strokeStyle = '#475569';
            this.ctx.stroke();

            // Raw structural steel pillars
            const colSize = 0.08;
            this.drawIsoBox(screen.x, screen.y, 0.05, 0.05 + colSize, 0.05, 0.05 + colSize, 0, 0.8, { top: '#cbd5e1', left: '#94a3b8', right: '#475569' });
            this.drawIsoBox(screen.x, screen.y, 0.85, 0.85 + colSize, 0.05, 0.05 + colSize, 0, 0.8, { top: '#cbd5e1', left: '#94a3b8', right: '#475569' });
            this.drawIsoBox(screen.x, screen.y, 0.05, 0.05 + colSize, 0.85, 0.85 + colSize, 0, 0.8, { top: '#cbd5e1', left: '#94a3b8', right: '#475569' });

            // Concrete aggregate bags on floor
            this.drawIsoBox(screen.x, screen.y, 0.4, 0.55, 0.4, 0.55, 0, 0.15, { top: '#cbd5e1', left: '#94a3b8', right: '#64748b' });
            this.drawIsoBox(screen.x, screen.y, 0.45, 0.6, 0.42, 0.57, 0.15, 0.28, { top: '#cbd5e1', left: '#94a3b8', right: '#64748b' });
        }
        // Stage 2: Wood framing studs [31% - 65%]
        else if (progress <= 65) {
            // Timber plywood floor
            const f1 = getIsoLoc(screen.x, screen.y, 0, 0, 0);
            const f2 = getIsoLoc(screen.x, screen.y, 1, 0, 0);
            const f3 = getIsoLoc(screen.x, screen.y, 1, 1, 0);
            const f4 = getIsoLoc(screen.x, screen.y, 0, 1, 0);
            this.ctx.beginPath();
            this.ctx.moveTo(f1.x, f1.y); this.ctx.lineTo(f2.x, f2.y); this.ctx.lineTo(f3.x, f3.y); this.ctx.lineTo(f4.x, f4.y);
            this.ctx.closePath();
            this.ctx.fillStyle = '#b45309';
            this.ctx.fill();

            // Timber wall frame studs
            for (let u = 0.1; u < 1.0; u += 0.2) {
                this.drawIsoBox(screen.x, screen.y, u, u + 0.04, 0.02, 0.06, 0, 0.95, { top: '#f59e0b', left: '#d97706', right: '#92400e' });
            }
            for (let v = 0; v < 1.0; v += 0.2) {
                this.drawIsoBox(screen.x, screen.y, 0.02, 0.06, v, v + 0.04, 0, 0.95, { top: '#f59e0b', left: '#d97706', right: '#92400e' });
            }
            // Horizontal top plate beam
            this.drawIsoBox(screen.x, screen.y, 0.02, 0.98, 0.02, 0.06, 0.92, 0.97, { top: '#f59e0b', left: '#d97706', right: '#92400e' });
        }
        // Stage 3: Drywalls & Electrical hanging bulbs [66% - 90%]
        else if (progress <= 90) {
            // Rough drywall boards
            const f1 = getIsoLoc(screen.x, screen.y, 0, 0, 0);
            const f2 = getIsoLoc(screen.x, screen.y, 1, 0, 0);
            const f3 = getIsoLoc(screen.x, screen.y, 1, 1, 0);
            const f4 = getIsoLoc(screen.x, screen.y, 0, 1, 0);
            this.ctx.beginPath();
            this.ctx.moveTo(f1.x, f1.y); this.ctx.lineTo(f2.x, f2.y); this.ctx.lineTo(f3.x, f3.y); this.ctx.lineTo(f4.x, f4.y);
            this.ctx.closePath();
            this.ctx.fillStyle = '#d1d5db';
            this.ctx.fill();

            // Dangling electric bulb
            const ceil = getIsoLoc(screen.x, screen.y, 0.5, 0.5, 1.0);
            const bulb = getIsoLoc(screen.x, screen.y, 0.5, 0.5, 0.6);
            this.ctx.beginPath();
            this.ctx.moveTo(ceil.x, ceil.y);
            this.ctx.lineTo(bulb.x, bulb.y);
            this.ctx.strokeStyle = '#1e293b';
            this.ctx.lineWidth = 1.5;
            this.ctx.stroke();

            this.ctx.beginPath();
            this.ctx.arc(bulb.x, bulb.y, 3.5 * state.zoom, 0, Math.PI*2);
            this.ctx.fillStyle = '#fef08a';
            this.ctx.fill();

            // Paint cans and wood crates
            this.drawIsoBox(screen.x, screen.y, 0.3, 0.42, 0.6, 0.72, 0, 0.22, { top: '#cbd5e1', left: '#94a3b8', right: '#475569' });
            this.drawIsoBox(screen.x, screen.y, 0.7, 0.8, 0.3, 0.4, 0, 0.2, { top: '#f43f5e', left: '#e11d48', right: '#be123c' });
        }
        // Stage 4: Wrapped furniture [91% - 99%]
        else {
            // Wood floor boards laid
            const f1 = getIsoLoc(screen.x, screen.y, 0, 0, 0);
            const f2 = getIsoLoc(screen.x, screen.y, 1, 0, 0);
            const f3 = getIsoLoc(screen.x, screen.y, 1, 1, 0);
            const f4 = getIsoLoc(screen.x, screen.y, 0, 1, 0);
            this.ctx.beginPath();
            this.ctx.moveTo(f1.x, f1.y); this.ctx.lineTo(f2.x, f2.y); this.ctx.lineTo(f3.x, f3.y); this.ctx.lineTo(f4.x, f4.y);
            this.ctx.closePath();
            this.ctx.fillStyle = '#a16207';
            this.ctx.fill();

            // Draw bed wrapped in white protective tarp sheet
            this.drawIsoBox(screen.x, screen.y, 0.1, 0.8, 0.1, 0.5, 0, 0.28, {
                top: '#f8fafc', left: '#f1f5f9', right: '#e2e8f0'
            });
            // Cardboard toolboxes
            this.drawIsoBox(screen.x, screen.y, 0.4, 0.6, 0.65, 0.85, 0, 0.25, {
                top: '#ea580c', left: '#c2410c', right: '#9a3412'
            });
        }
    },

    drawSuiteFurniture(screen, cell) {
        let blanket = '#2563eb';
        let pillow = '#ffffff';

        if (cell.status === 'dirty') {
            blanket = '#475569';
            pillow = '#94a3b8';
        } else if (cell.level === 2) {
            blanket = '#10b981';
        } else if (cell.level === 3) {
            blanket = '#d97706';
        } else if (cell.level >= 4) {
            blanket = '#a855f7';
        }

        // Bed Base frame
        this.drawIsoBox(screen.x, screen.y, 0.1, 0.8, 0.1, 0.5, 0, 0.18, {
            top: '#78350f', left: '#5b21b6', right: '#451a03'
        });
        // Comfortable Mattress
        this.drawIsoBox(screen.x, screen.y, 0.15, 0.75, 0.12, 0.48, 0.18, 0.26, {
            top: blanket, left: blanket, right: blanket
        });
        // Soft Pillow
        this.drawIsoBox(screen.x, screen.y, 0.15, 0.32, 0.18, 0.42, 0.26, 0.31, {
            top: pillow, left: pillow, right: pillow
        });

        // Bedside drawer (Lvl 2+)
        if (cell.level >= 2) {
            this.drawIsoBox(screen.x, screen.y, 0.1, 0.25, 0.7, 0.85, 0, 0.22, {
                top: '#92400e', left: '#78350f', right: '#451a03'
            });
            // Nightstand light lamp glowing
            this.drawIsoBox(screen.x, screen.y, 0.14, 0.21, 0.74, 0.81, 0.22, 0.35, {
                top: '#fef08a', left: '#facc15', right: '#ca8a04'
            });
        }

        // Deluxe Rug and High-Tech Work desk (Lvl 3+)
        if (cell.level >= 3) {
            // Elegant velvet rug
            this.drawIsoBox(screen.x, screen.y, 0.3, 0.75, 0.55, 0.9, 0, 0.01, {
                top: '#1e3a8a', left: '#1e40af', right: '#1d4ed8'
            });
            // Executive computer desk
            this.drawIsoBox(screen.x, screen.y, 0.55, 0.85, 0.75, 0.9, 0, 0.26, {
                top: '#1e293b', left: '#334155', right: '#0f172a'
            });
            // Monitor screen glow
            this.drawIsoBox(screen.x, screen.y, 0.65, 0.75, 0.78, 0.84, 0.26, 0.36, {
                top: '#38bdf8', left: '#0284c7', right: '#0369a1'
            });
        }

        // Luxury Canopy bed framing (Lvl 4+)
        if (cell.level >= 4) {
            const bp = 0.03;
            this.drawIsoBox(screen.x, screen.y, 0.1, 0.1+bp, 0.1, 0.1+bp, 0, 0.8, { top: '#ca8a04', left: '#eab308', right: '#854d0e' });
            this.drawIsoBox(screen.x, screen.y, 0.8-bp, 0.8, 0.1, 0.1+bp, 0, 0.8, { top: '#ca8a04', left: '#eab308', right: '#854d0e' });
            this.drawIsoBox(screen.x, screen.y, 0.1, 0.1+bp, 0.5-bp, 0.5, 0, 0.8, { top: '#ca8a04', left: '#eab308', right: '#854d0e' });
            this.drawIsoBox(screen.x, screen.y, 0.8-bp, 0.8, 0.5-bp, 0.5, 0, 0.8, { top: '#ca8a04', left: '#eab308', right: '#854d0e' });
        }
    },

    drawWindows(screen, cell) {
        const w = TILE_WIDTH * state.zoom;
        const h = TILE_HEIGHT * 2 * state.zoom;
        const d = FLOOR_HEIGHT * state.zoom;

        this.ctx.fillStyle = cell.guestId ? '#fef08a' : '#1e293b';
        this.ctx.strokeStyle = '#475569';
        this.ctx.lineWidth = 1;

        const winW = 8 * state.zoom;
        const winH = 15 * state.zoom;

        // Left Window
        this.ctx.beginPath();
        const lx1 = screen.x - w * 0.4;
        const ly1 = screen.y + h/2 * 0.35 - d/2;
        this.ctx.moveTo(lx1, ly1);
        this.ctx.lineTo(lx1 + winW, ly1 + winW/2);
        this.ctx.lineTo(lx1 + winW, ly1 + winW/2 + winH);
        this.ctx.lineTo(lx1, ly1 + winH);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.stroke();

        // Right Window
        this.ctx.beginPath();
        const rx1 = screen.x + w * 0.15;
        const ry1 = screen.y + h/2 * 0.9 - d/2;
        this.ctx.moveTo(rx1, ry1);
        this.ctx.lineTo(rx1 + winW, ry1 - winW/2);
        this.ctx.lineTo(rx1 + winW, ry1 - winW/2 + winH);
        this.ctx.lineTo(rx1, ry1 + winH);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.stroke();
    },

    /**
     * Render the ground-level restaurant to the LEFT of the hotel.
     * Centered at iso position (col=-2, row=0.5, floor=0).
     */
    drawGroundRestaurant() {
        const gf = state.groundFacilities?.restaurant;
        if (!gf) return;

        const screen = isoToScreen(-2, 0.5, 0, this.canvas.width, this.canvas.height);
        const cx = screen.x;
        const cy = screen.y;
        const z  = state.zoom;

        const tw = TILE_WIDTH  * 2 * z;   // 2-tile half-width
        const th = TILE_HEIGHT * 2 * z;   // 2-tile diamond height
        const d  = FLOOR_HEIGHT * z;      // same height as one hotel floor

        const isBuilding = gf.status === 'building';

        // ── Exterior shell ────────────────────────────────────────────────────

        // Top face — cream roof or raw concrete when building
        this.ctx.beginPath();
        this.ctx.moveTo(cx,      cy - d);
        this.ctx.lineTo(cx + tw, cy - d + th / 2);
        this.ctx.lineTo(cx,      cy - d + th);
        this.ctx.lineTo(cx - tw, cy - d + th / 2);
        this.ctx.closePath();
        this.ctx.fillStyle = isBuilding ? '#78350f' : '#fde8c8';
        this.ctx.fill();
        this.ctx.strokeStyle = '#9a3412';
        this.ctx.lineWidth = 1.5;
        this.ctx.stroke();

        // Left face — ivory wall
        this.ctx.beginPath();
        this.ctx.moveTo(cx - tw, cy - d + th / 2);
        this.ctx.lineTo(cx,      cy - d + th);
        this.ctx.lineTo(cx,      cy + th);
        this.ctx.lineTo(cx - tw, cy + th / 2);
        this.ctx.closePath();
        this.ctx.fillStyle = isBuilding ? '#92400e' : '#fff7ed';
        this.ctx.fill();
        this.ctx.strokeStyle = '#c2410c';
        this.ctx.lineWidth = 1.5;
        this.ctx.stroke();

        // Right face — slightly darker ivory
        this.ctx.beginPath();
        this.ctx.moveTo(cx,      cy - d + th);
        this.ctx.lineTo(cx + tw, cy - d + th / 2);
        this.ctx.lineTo(cx + tw, cy + th / 2);
        this.ctx.lineTo(cx,      cy + th);
        this.ctx.closePath();
        this.ctx.fillStyle = isBuilding ? '#78350f' : '#ffedd5';
        this.ctx.fill();
        this.ctx.strokeStyle = '#9a3412';
        this.ctx.lineWidth = 1.5;
        this.ctx.stroke();

        // ── Awning stripe on left face (visible only when ready) ─────────────
        if (!isBuilding) {
            // Awning sits at ~35%–55% down the left face height
            const aw1 = { x: cx - tw, y: cy - d + th / 2 + (th / 2 + d) * 0.30 };
            const aw2 = { x: cx,      y: cy - d + th      + d            * 0.30 };
            const aw3 = { x: cx,      y: cy - d + th      + d            * 0.52 };
            const aw4 = { x: cx - tw, y: cy - d + th / 2 + (th / 2 + d) * 0.52 };
            this.ctx.beginPath();
            this.ctx.moveTo(aw1.x, aw1.y);
            this.ctx.lineTo(aw2.x, aw2.y);
            this.ctx.lineTo(aw3.x, aw3.y);
            this.ctx.lineTo(aw4.x, aw4.y);
            this.ctx.closePath();
            this.ctx.fillStyle = '#ea580c';
            this.ctx.fill();

            // Window pane on left face (above awning)
            const wp1 = { x: cx - tw * 0.45, y: cy - d + th / 2 + (th / 2 + d) * 0.08 };
            const wp2 = { x: cx - tw * 0.15, y: cy - d + th / 2 + (th / 2 + d) * 0.00 };
            const wp3 = { x: cx - tw * 0.15, y: cy - d + th / 2 + (th / 2 + d) * 0.22 };
            const wp4 = { x: cx - tw * 0.45, y: cy - d + th / 2 + (th / 2 + d) * 0.30 };
            this.ctx.beginPath();
            this.ctx.moveTo(wp1.x, wp1.y);
            this.ctx.lineTo(wp2.x, wp2.y);
            this.ctx.lineTo(wp3.x, wp3.y);
            this.ctx.lineTo(wp4.x, wp4.y);
            this.ctx.closePath();
            this.ctx.fillStyle = state.walkers.some(w => w.state === 'seated') ? '#fef9c3' : '#dbeafe';
            this.ctx.fill();
            this.ctx.strokeStyle = '#9a3412';
            this.ctx.lineWidth = 0.8;
            this.ctx.stroke();
        }

        // ── Signage ───────────────────────────────────────────────────────────
        const signBoardY = cy - d - 10 * z;

        if (isBuilding) {
            // Progress bar only — no sign text while under construction
            const barW = tw * 0.75;
            const barH = 6 * z;
            const barX = cx - barW / 2;
            const barY = cy - d - 8 * z;
            this.ctx.fillStyle = '#1e293b';
            this.ctx.fillRect(barX, barY, barW, barH);
            this.ctx.fillStyle = '#f97316';
            this.ctx.fillRect(barX, barY, barW * (gf.buildProgress / 100), barH);
            this.ctx.font = `bold ${Math.max(8, 9 * z)}px Inter`;
            this.ctx.fillStyle = '#fed7aa';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(`Restaurant ${Math.floor(gf.buildProgress)}%`, cx, barY - 5 * z);
        } else {
            // Sign board
            const sw = 72 * z, sh = 18 * z;
            this.ctx.fillStyle = '#431407';
            this.ctx.strokeStyle = '#ea580c';
            this.ctx.lineWidth = 1.5 * z;
            this.ctx.beginPath();
            if (typeof this.ctx.roundRect === 'function') {
                this.ctx.roundRect(cx - sw / 2, signBoardY - sh, sw, sh, 3 * z);
            } else {
                this.ctx.rect(cx - sw / 2, signBoardY - sh, sw, sh);
            }
            this.ctx.fill();
            this.ctx.stroke();
            this.ctx.fillStyle = '#fb923c';
            this.ctx.font = `bold ${Math.max(8, 8 * z)}px Inter`;
            this.ctx.textAlign = 'center';
            this.ctx.fillText('RESTAURANT', cx, signBoardY - sh * 0.28);

            // Animated OPEN tag above sign board
            const bounce = Math.sin(Date.now() / 280) * 2 * z;
            this.ctx.fillStyle = '#10b981';
            this.ctx.font = `bold ${Math.max(7, 7 * z)}px Inter`;
            this.ctx.fillText('OPEN', cx, signBoardY - sh - 5 * z + bounce);
        }

        // ── Interior details on the top face (when ready) ─────────────────────
        if (!isBuilding) {
            const topCenter = { x: cx,      y: cy - d };
            const topRight  = { x: cx + tw, y: cy - d + th / 2 };
            const topBottom = { x: cx,      y: cy - d + th };
            const topLeft   = { x: cx - tw, y: cy - d + th / 2 };

            function lerpPt(a, b, t) { return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; }
            function topFacePt(u, v) { return lerpPt(lerpPt(topLeft, topCenter, u), lerpPt(topBottom, topRight, u), v); }

            const ctx = this.ctx;

            // Kitchen counter (steel)
            const kc = [topFacePt(0.56, 0.06), topFacePt(0.94, 0.06), topFacePt(0.94, 0.32), topFacePt(0.56, 0.32)];
            ctx.beginPath();
            kc.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
            ctx.closePath();
            ctx.fillStyle = '#94a3b8'; ctx.fill();
            ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1; ctx.stroke();

            // Stove
            const ks = [topFacePt(0.62, 0.08), topFacePt(0.76, 0.08), topFacePt(0.76, 0.28), topFacePt(0.62, 0.28)];
            ctx.beginPath();
            ks.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
            ctx.closePath();
            ctx.fillStyle = '#1e293b'; ctx.fill();

            // Burner dots + steam
            [topFacePt(0.66, 0.13), topFacePt(0.72, 0.22)].forEach(bp => {
                ctx.beginPath(); ctx.arc(bp.x, bp.y, 2 * z, 0, Math.PI * 2);
                ctx.fillStyle = '#f97316'; ctx.fill();
            });
            const sb = topFacePt(0.69, 0.1);
            ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1 * z;
            for (let si = 0; si < 2; si++) {
                const ox = (si - 0.5) * 4 * z;
                ctx.beginPath();
                ctx.moveTo(sb.x + ox, sb.y);
                ctx.quadraticCurveTo(sb.x + ox + 2 * z, sb.y - 4 * z, sb.x + ox, sb.y - 8 * z);
                ctx.stroke();
            }

            // Dining tables + chairs
            [{ u: 0.22, v: 0.28 }, { u: 0.22, v: 0.72 }].forEach(tbl => {
                const tp = topFacePt(tbl.u, tbl.v);
                ctx.beginPath(); ctx.ellipse(tp.x, tp.y, 7 * z, 4 * z, 0, 0, Math.PI * 2);
                ctx.fillStyle = '#92400e'; ctx.fill();
                ctx.strokeStyle = '#78350f'; ctx.lineWidth = 0.8; ctx.stroke();
                [{ du: -0.07, dv: 0 }, { du: 0.07, dv: 0 }].forEach(co => {
                    const cp = topFacePt(tbl.u + co.du, tbl.v + co.dv);
                    ctx.beginPath(); ctx.ellipse(cp.x, cp.y, 4 * z, 2.5 * z, 0, 0, Math.PI * 2);
                    ctx.fillStyle = '#78350f'; ctx.fill();
                });
            });

            // Entrance door on front-left edge
            const door = [topFacePt(0.02, 0.44), topFacePt(0.12, 0.44), topFacePt(0.12, 0.56), topFacePt(0.02, 0.56)];
            ctx.beginPath();
            door.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
            ctx.closePath();
            ctx.fillStyle = '#c2410c'; ctx.fill();
            ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 1; ctx.stroke();
            const handle = topFacePt(0.095, 0.505);
            ctx.beginPath(); ctx.arc(handle.x, handle.y, 1.5 * z, 0, Math.PI * 2);
            ctx.fillStyle = '#fcd34d'; ctx.fill();
        }
    },

    /**
     * Render the ground-level parking lot structure to the RIGHT of the hotel building.
     * Centered around isometric position (col=GRID_COLS+1, row=0.5, floor=0).
     * Size: TILE_WIDTH*2 wide, FLOOR_HEIGHT*1.4 tall.
     */
    drawGroundParking() {
        const gf = state.groundFacilities && state.groundFacilities.parking;
        if (!gf) return;

        // Use a virtual center tile at col=GRID_COLS+1, row=0.5, floor=0
        const screen = isoToScreen(GRID_COLS + 1, 0.5, 0, this.canvas.width, this.canvas.height);
        const cx = screen.x;
        const cy = screen.y;

        const tw = TILE_WIDTH * 2 * state.zoom;
        const th = TILE_HEIGHT * 2 * state.zoom;
        const d  = FLOOR_HEIGHT * 1.4 * state.zoom;

        // Top face
        this.ctx.beginPath();
        this.ctx.moveTo(cx,      cy - d);
        this.ctx.lineTo(cx + tw, cy - d + th / 2);
        this.ctx.lineTo(cx,      cy - d + th);
        this.ctx.lineTo(cx - tw, cy - d + th / 2);
        this.ctx.closePath();
        this.ctx.fillStyle = '#475569';
        this.ctx.fill();
        this.ctx.strokeStyle = '#1e293b';
        this.ctx.lineWidth = 1.5;
        this.ctx.stroke();

        // Left face
        this.ctx.beginPath();
        this.ctx.moveTo(cx - tw, cy - d + th / 2);
        this.ctx.lineTo(cx,      cy - d + th);
        this.ctx.lineTo(cx,      cy + th);
        this.ctx.lineTo(cx - tw, cy + th / 2);
        this.ctx.closePath();
        this.ctx.fillStyle = '#334155';
        this.ctx.fill();
        this.ctx.strokeStyle = '#1e293b';
        this.ctx.lineWidth = 1.5;
        this.ctx.stroke();

        // Right face
        this.ctx.beginPath();
        this.ctx.moveTo(cx,      cy - d + th);
        this.ctx.lineTo(cx + tw, cy - d + th / 2);
        this.ctx.lineTo(cx + tw, cy + th / 2);
        this.ctx.lineTo(cx,      cy + th);
        this.ctx.closePath();
        this.ctx.fillStyle = '#1e293b';
        this.ctx.fill();
        this.ctx.strokeStyle = '#0f172a';
        this.ctx.lineWidth = 1.5;
        this.ctx.stroke();

        // Parking space divider lines on top face (2 yellow lines) + car silhouettes
        if (gf.status === 'ready') {
            this.ctx.strokeStyle = '#facc15';
            this.ctx.lineWidth = 2 * state.zoom;

            // Line 1: left third of top face
            const l1a = { x: cx - tw * 0.35, y: cy - d + th * 0.325 };
            const l1b = { x: cx - tw * 0.35 + tw * 0.35, y: cy - d + th * 0.5 };
            this.ctx.beginPath();
            this.ctx.moveTo(l1a.x, l1a.y);
            this.ctx.lineTo(l1b.x, l1b.y);
            this.ctx.stroke();

            // Line 2: right third of top face
            const l2a = { x: cx + tw * 0.0, y: cy - d + th * 0.5 };
            const l2b = { x: cx + tw * 0.35, y: cy - d + th * 0.325 };
            this.ctx.beginPath();
            this.ctx.moveTo(l2a.x, l2a.y);
            this.ctx.lineTo(l2b.x, l2b.y);
            this.ctx.stroke();

            // ── Car silhouettes on top face ───────────────────────────────────
            // Interpolate points on the parking top-face diamond
            const pTopCenter = { x: cx,      y: cy - d };
            const pTopRight  = { x: cx + tw, y: cy - d + th / 2 };
            const pTopBottom = { x: cx,      y: cy - d + th };
            const pTopLeft   = { x: cx - tw, y: cy - d + th / 2 };

            function pLerp(a, b, t) {
                return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
            }
            function parkFacePt(u, v) {
                return pLerp(pLerp(pTopLeft, pTopCenter, u), pLerp(pTopBottom, pTopRight, u), v);
            }

            const carColors = ['#3b82f6', '#ef4444', '#10b981'];
            const carSpots = [
                { u: 0.22, v: 0.5 },
                { u: 0.50, v: 0.5 },
                { u: 0.78, v: 0.5 }
            ];
            const z = state.zoom;

            carSpots.forEach((spot, idx) => {
                const cp = parkFacePt(spot.u, spot.v);
                // Car body ellipse
                this.ctx.beginPath();
                this.ctx.ellipse(cp.x, cp.y, 10 * z, 5 * z, 0, 0, Math.PI * 2);
                this.ctx.fillStyle = carColors[idx];
                this.ctx.fill();
                this.ctx.strokeStyle = 'rgba(0,0,0,0.4)';
                this.ctx.lineWidth = 0.8;
                this.ctx.stroke();

                // Space number label
                this.ctx.font = `bold ${Math.max(7, 8 * z)}px Inter`;
                this.ctx.textAlign = 'center';
                this.ctx.fillStyle = '#facc15';
                this.ctx.fillText(String(idx + 1), cp.x, cp.y - 7 * z);
            });
        }

        // Signage
        const signY = cy - d - 10 * state.zoom;
        this.ctx.font = `bold ${Math.max(9, 10 * state.zoom)}px Inter`;
        this.ctx.textAlign = 'center';
        this.ctx.fillStyle = '#cbd5e1';
        this.ctx.fillText('🅿️ PARKING', cx, signY);

        if (gf.status === 'building') {
            const barW = tw * 0.8;
            const barH = 5 * state.zoom;
            const barX = cx - barW / 2;
            const barY = cy - d - 4 * state.zoom;
            this.ctx.fillStyle = '#1e293b';
            this.ctx.fillRect(barX, barY, barW, barH);
            this.ctx.fillStyle = '#fbbf24';
            this.ctx.fillRect(barX, barY, barW * (gf.buildProgress / 100), barH);
            this.ctx.font = `bold ${Math.max(7, 8 * state.zoom)}px Inter`;
            this.ctx.fillStyle = '#e2e8f0';
            this.ctx.fillText(`🔨 ${Math.floor(gf.buildProgress)}%`, cx, barY - 3 * state.zoom);
        } else if (gf.status === 'ready') {
            const bounceOffset = Math.sin(Date.now() / 250) * 3 * state.zoom;
            this.ctx.font = `bold ${Math.max(9, 11 * state.zoom)}px Inter`;
            this.ctx.fillStyle = '#94a3b8';
            this.ctx.fillText('🅿 OPEN', cx, signY - 14 * state.zoom + bounceOffset);
        }
    },

    /**
     * Garden decorations drawn after the hotel block loop (correct depth order for front items).
     * Includes hotel sign, trees in the grass zones, and lamp posts along the front plaza.
     */
    drawGardenDecorations() {
        // ── Hotel entrance sign ───────────────────────────────────────────────
        this._drawHotelSign();

        // ── Trees in grass areas ──────────────────────────────────────────────
        const treePositions = [
            // Left garden (restaurant side)
            { c: -5.0, r: -1.5 }, { c: -5.0, r:  0.5 }, { c: -5.0, r:  2.0 },
            { c: -5.5, r:  3.0 },
            // Right garden (parking side)
            { c: GRID_COLS + 4.0, r: -1.0 }, { c: GRID_COLS + 4.5, r:  0.5 },
            { c: GRID_COLS + 3.5, r:  2.0 },
            // Back garden
            { c:  0.5, r: -2.5 }, { c:  2.0, r: -2.5 }, { c:  1.5, r: -2.0 },
        ];
        treePositions.forEach(({ c, r }) => {
            const s = isoToScreen(c, r, 0, this.canvas.width, this.canvas.height);
            this._drawTree(s.x, s.y);
        });

        // ── Lamp posts along front plaza ──────────────────────────────────────
        const lampPositions = [
            { c: -0.5, r: GRID_ROWS + 0.5 },
            { c: GRID_COLS - 0.5, r: GRID_ROWS + 0.5 },
            { c: GRID_COLS / 2 - 0.5, r: GRID_ROWS + 1.5 },
        ];
        lampPositions.forEach(({ c, r }) => {
            const s = isoToScreen(c, r, 0, this.canvas.width, this.canvas.height);
            this._drawLampPost(s.x, s.y);
        });
    },

    _drawHotelSign() {
        // Position the sign in the front plaza center, r = GRID_ROWS + 1
        const signC = (GRID_COLS - 1) / 2;
        const screen = isoToScreen(signC, GRID_ROWS + 1.2, 0, this.canvas.width, this.canvas.height);
        const cx = screen.x;
        const cy = screen.y + TILE_HEIGHT * state.zoom; // land at tile center
        const z  = state.zoom;

        // Post
        const postH = 38 * z;
        this.ctx.strokeStyle = '#4b5563';
        this.ctx.lineWidth = 3 * z;
        this.ctx.beginPath();
        this.ctx.moveTo(cx, cy);
        this.ctx.lineTo(cx, cy - postH);
        this.ctx.stroke();

        // Sign board
        const sw = 62 * z, sh = 24 * z;
        const bx = cx - sw / 2, by = cy - postH - sh;
        this.ctx.fillStyle = '#1e3a8a';
        this.ctx.strokeStyle = '#fbbf24';
        this.ctx.lineWidth = 1.5 * z;
        this.ctx.beginPath();
        if (typeof this.ctx.roundRect === 'function') {
            this.ctx.roundRect(bx, by, sw, sh, 4 * z);
        } else {
            this.ctx.rect(bx, by, sw, sh);
        }
        this.ctx.fill();
        this.ctx.stroke();

        // Stars decoration
        this.ctx.fillStyle = '#fbbf24';
        this.ctx.font = `bold ${Math.max(7, 7 * z)}px Inter`;
        this.ctx.textAlign = 'center';
        this.ctx.fillText('★ ★ ★', cx, by + sh * 0.38);

        // Hotel name
        this.ctx.fillStyle = '#f8fafc';
        this.ctx.font = `bold ${Math.max(6, 6 * z)}px Inter`;
        this.ctx.fillText('GRAND HOTEL', cx, by + sh * 0.80);

        // Post base plate
        this.ctx.fillStyle = '#374151';
        this.ctx.fillRect(cx - 5 * z, cy - 2 * z, 10 * z, 4 * z);
    },

    _drawTree(cx, cy) {
        const z = state.zoom;
        // Trunk
        this.ctx.fillStyle = '#713f12';
        this.ctx.fillRect(cx - 2 * z, cy - 6 * z, 4 * z, 8 * z);
        // Canopy — three stacked circles, bottom to top
        const canopies = [
            { r: 11 * z, dy: -14 * z, color: '#166534' },
            { r:  8 * z, dy: -22 * z, color: '#15803d' },
            { r:  5 * z, dy: -28 * z, color: '#16a34a' },
        ];
        canopies.forEach(c => {
            this.ctx.beginPath();
            this.ctx.arc(cx, cy + c.dy, c.r, 0, Math.PI * 2);
            this.ctx.fillStyle = c.color;
            this.ctx.fill();
        });
    },

    _drawLampPost(cx, cy) {
        const z = state.zoom;
        const postH = 26 * z;
        // Post
        this.ctx.strokeStyle = '#64748b';
        this.ctx.lineWidth = 2 * z;
        this.ctx.beginPath();
        this.ctx.moveTo(cx, cy);
        this.ctx.lineTo(cx, cy - postH);
        this.ctx.stroke();
        // Arm
        this.ctx.beginPath();
        this.ctx.moveTo(cx, cy - postH);
        this.ctx.lineTo(cx + 5 * z, cy - postH - 4 * z);
        this.ctx.stroke();
        // Lamp globe
        this.ctx.beginPath();
        this.ctx.arc(cx + 5 * z, cy - postH - 4 * z, 3 * z, 0, Math.PI * 2);
        this.ctx.fillStyle = '#fef08a';
        this.ctx.fill();
        this.ctx.strokeStyle = '#ca8a04';
        this.ctx.lineWidth = 0.8;
        this.ctx.stroke();
        // Glow
        this.ctx.beginPath();
        this.ctx.arc(cx + 5 * z, cy - postH - 4 * z, 6 * z, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(254,240,138,0.18)';
        this.ctx.fill();
        // Base plate
        this.ctx.fillStyle = '#475569';
        this.ctx.fillRect(cx - 3 * z, cy - 2 * z, 6 * z, 3 * z);
    },

    drawRoomStatusIcons(screen, cell) {
        const fontSize = 10 * state.zoom;
        this.ctx.font = `bold ${fontSize}px Inter`;
        this.ctx.textAlign = 'center';

        const bounceOffset = Math.sin(Date.now() / 250) * 3 * state.zoom;
        const drawY = screen.y - (FLOOR_HEIGHT * 0.85 * state.zoom) + bounceOffset;

        if (cell.status === 'building') {
            const barW = 40 * state.zoom;
            const barH = 5 * state.zoom;

            this.ctx.fillStyle = '#334155';
            this.ctx.fillRect(screen.x - barW/2, drawY - 10, barW, barH);
            this.ctx.fillStyle = '#fbbf24';
            this.ctx.fillRect(screen.x - barW/2, drawY - 10, barW * (cell.buildProgress / 100), barH);

            this.ctx.fillStyle = '#e2e8f0';
            this.ctx.fillText("🔨 BUILD", screen.x, drawY - 15);
        } else if (cell.status === 'dirty' && cell.type === 'guest') {
            this.ctx.fillStyle = '#f87171';
            this.ctx.fillText("🧹 DIRTY", screen.x, drawY);
        } else if (cell.type === 'restaurant' && cell.status === 'ready') {
            this.ctx.fillStyle = '#fb923c';
            this.ctx.fillText("🍽 OPEN", screen.x, drawY);
        } else if (cell.type === 'parking' && cell.status === 'ready') {
            this.ctx.fillStyle = '#94a3b8';
            this.ctx.fillText("🅿️ OPEN", screen.x, drawY);
        } else if (cell.guestId) {
            // Find walker to verify if VIP
            const walker = state.walkers.find(w => w.id === cell.guestId);
            const prefix = (walker && walker.type === 'vip') ? "👑 VIP" : "👤 OCCUPIED";
            this.ctx.fillStyle = (walker && walker.type === 'vip') ? '#f59e0b' : '#34d399';
            const starStr = "★".repeat(cell.level);
            this.ctx.fillText(`${prefix} (${starStr})`, screen.x, drawY);
        } else {
            this.ctx.fillStyle = '#94a3b8';
            this.ctx.fillText("🛏️ VACANT", screen.x, drawY);
        }
    }

};

// Mix all block-drawing methods into CanvasRenderer
Object.assign(CanvasRenderer, _rendererBlocks);
