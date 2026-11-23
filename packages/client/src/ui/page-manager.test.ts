import { describe, it, expect, beforeEach, vi } from 'vitest';
import type { PageOptions } from '@merinaa/core';

function page(id: string): PageOptions {
    return { id, event: `${id}:open`, closeEvent: `${id}:close`, focus: true, disableMovement: true, disableCamera: true, closeOnEscape: false };
}

const ticks = new Set<number>();
let nextTick = 1;

beforeEach(() => {
    vi.resetModules();
    ticks.clear();
    nextTick = 1;
    vi.stubGlobal('setTick', () => {
        const id = nextTick++;
        ticks.add(id);
        return id;
    });
    vi.stubGlobal('clearTick', (id: number) => ticks.delete(id));
    vi.stubGlobal('SetNuiFocus', () => undefined);
    vi.stubGlobal('SendNUIMessage', () => undefined);
    vi.stubGlobal('DisableControlAction', () => undefined);
    vi.stubGlobal('RegisterNuiCallbackType', () => undefined);
    vi.stubGlobal('on', () => undefined);
});

describe('Seiten ohne Tick-Leck', () => {
    it('beendet die Steuerungssperre beim Schließen, auch nach vielen Runden', async () => {
        const { setPageOptions, showPage, hidePage } = await import('./page-manager.js');
        setPageOptions({ bank: page('bank') });
        const idle = ticks.size;

        for (let round = 0; round < 25; round++) {
            showPage('bank');
            hidePage();
        }

        expect(ticks.size).toBe(idle);
    });

    it('lässt beim Wechsel zwischen Seiten nur die Sperre der offenen Seite laufen', async () => {
        const { setPageOptions, showPage } = await import('./page-manager.js');
        setPageOptions({ bank: page('bank'), shop: page('shop') });
        const idle = ticks.size;

        for (let round = 0; round < 10; round++) showPage(round % 2 === 0 ? 'bank' : 'shop');

        expect(ticks.size).toBe(idle + 1);
    });
});
