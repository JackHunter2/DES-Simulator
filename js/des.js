import { IP, IP_INV, E, P } from './desTables.js';
import { SBOX } from './sbox.js';
import { generateKeys } from './keySchedule.js';
import { permute, xor } from './utils.js';

function sBoxSubstitution(bits48) {

    let result = '';
    const sboxDetails = [];

    for (let i = 0; i < 8; i++) {

        const block =
            bits48.slice(i * 6, (i + 1) * 6);

        const row =
            parseInt(
                block[0] + block[5],
                2
            );

        const col =
            parseInt(
                block.slice(1, 5),
                2
            );

        const value =
            SBOX[i][row][col];

        const output =
            value
            .toString(2)
            .padStart(4, '0');

        result += output;

        sboxDetails.push({
            sbox: i + 1,
            input: block,
            row,
            col,
            value,
            output
        });
    }

    return {
        output: result,
        details: sboxDetails
    };
}

function feistelFunction(right32, subkey48) {

    const expanded =
        permute(right32, E);

    const xorResult =
        xor(expanded, subkey48);

    const sbox =
        sBoxSubstitution(xorResult);

    const pOutput =
        permute(sbox.output, P);

    return {
        expanded,
        xorResult,
        sboxOutput: sbox.output,
        sboxDetails: sbox.details,
        pOutput
    };
}

function performRounds(left, right, keys) {

    const rounds = [];

    for (let i = 0; i < 16; i++) {

        const feistel =
            feistelFunction(
                right,
                keys[i].key
            );

        const newRight =
            xor(
                left,
                feistel.pOutput
            );

        const newLeft =
            right;

        rounds.push({
            round: i + 1,

            subkey:
                keys[i].key,

            leftBefore:
                left,

            rightBefore:
                right,

            expansion:
                feistel.expanded,

            xorResult:
                feistel.xorResult,

            sboxOutput:
                feistel.sboxOutput,

            sboxDetails:
                feistel.sboxDetails,

            pOutput:
                feistel.pOutput,

            leftAfter:
                newLeft,

            rightAfter:
                newRight
        });

        left = newLeft;
        right = newRight;
    }

    return {
        left,
        right,
        rounds
    };
}

export function encryptDES(
    plaintext64,
    key64
) {

    const keySchedule =
        generateKeys(key64);

    const ip =
        permute(
            plaintext64,
            IP
        );

    let left =
        ip.slice(0, 32);

    let right =
        ip.slice(32);

    const roundResult =
        performRounds(
            left,
            right,
            keySchedule.keys
        );

    const preOutput =
        roundResult.right +
        roundResult.left;

    const ciphertext =
        permute(
            preOutput,
            IP_INV
        );

    return {

        mode: 'encrypt',

        input:
            plaintext64,

        ip,

        rounds:
            roundResult.rounds,

        preOutput,

        ipInverseOutput:
            ciphertext,

        ciphertext,

        keySchedule
    };
}

export function decryptDES(
    ciphertext64,
    key64
) {

    const keySchedule =
        generateKeys(key64);

    const reversedKeys =
        [...keySchedule.keys]
        .reverse();

    const ip =
        permute(
            ciphertext64,
            IP
        );

    let left =
        ip.slice(0, 32);

    let right =
        ip.slice(32);

    const roundResult =
        performRounds(
            left,
            right,
            reversedKeys
        );

    const preOutput =
        roundResult.right +
        roundResult.left;

    const plaintext =
        permute(
            preOutput,
            IP_INV
        );

    return {

        mode: 'decrypt',

        input:
            ciphertext64,

        ip,

        rounds:
            roundResult.rounds,

        preOutput,

        ipInverseOutput:
            plaintext,

        plaintext,

        keySchedule
    };
}