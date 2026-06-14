import {
PC1,
PC2,
SHIFT_SCHEDULE
} from './desTables.js';

import {
permute,
leftShift
} from './utils.js';

export function generateKeys(key64) {

    const pc1Result =
        permute(key64, PC1);

    let C =
        pc1Result.slice(0, 28);

    let D =
        pc1Result.slice(28);

    const c0 = C;
    const d0 = D;

    const keys = [];

    for (let i = 0; i < 16; i++) {

        C = leftShift(
            C,
            SHIFT_SCHEDULE[i]
        );

        D = leftShift(
            D,
            SHIFT_SCHEDULE[i]
        );

        const combined =
            C + D;

        const subkey =
            permute(
                combined,
                PC2
            );

        keys.push({
            round: i + 1,
            shift: SHIFT_SCHEDULE[i],
            C,
            D,
            key: subkey
        });
    }

    return {
        pc1Result,
        c0,
        d0,
        keys
    };
}