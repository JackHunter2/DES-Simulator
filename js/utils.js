export function hexToBin(hex) {
    return hex
        .split('')
        .map(c =>
            parseInt(c, 16)
            .toString(2)
            .padStart(4, '0')
        )
        .join('');
}

export function binToHex(bin) {
    let result = '';

    for (let i = 0; i < bin.length; i += 4) {
        result += parseInt(
            bin.substr(i, 4),
            2
        )
        .toString(16)
        .toUpperCase();
    }

    return result;
}

export function permute(bits, table) {
    return table
        .map(index => bits[index - 1])
        .join('');
}

export function xor(a, b) {
    let result = '';

    for (let i = 0; i < a.length; i++) {
        result +=
            a[i] === b[i]
            ? '0'
            : '1';
    }

    return result;
}

export function leftShift(bits, count) {
    return bits.slice(count)
        + bits.slice(0, count);
}