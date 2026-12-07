(() => {
  const dataCodewords = [19, 34, 55, 80, 108];
  const errorCodewords = [7, 10, 15, 20, 26];
  const alignmentCenters = [[], [6, 18], [6, 22], [6, 26], [6, 30]];
  const pixelsPerModule = 16;

  function multiply(a, b) {
    let result = 0;
    for (let i = 7; i >= 0; i -= 1) {
      result = (result << 1) ^ ((result >>> 7) * 0x11d);
      result ^= ((b >>> i) & 1) * a;
    }
    return result;
  }

  function makeDivisor(degree) {
    const result = new Array(degree).fill(0);
    result[degree - 1] = 1;
    let root = 1;
    for (let i = 0; i < degree; i += 1) {
      for (let j = 0; j < degree; j += 1) {
        result[j] = multiply(result[j], root);
        if (j + 1 < degree) result[j] ^= result[j + 1];
      }
      root = multiply(root, 2);
    }
    return result;
  }

  function makeRemainder(data, degree) {
    const divisor = makeDivisor(degree);
    const result = new Array(degree).fill(0);
    for (const byte of data) {
      const factor = byte ^ result.shift();
      result.push(0);
      for (let i = 0; i < degree; i += 1) {
        result[i] ^= multiply(divisor[i], factor);
      }
    }
    return result;
  }

  function appendBits(bits, value, length) {
    for (let i = length - 1; i >= 0; i -= 1) bits.push((value >>> i) & 1);
  }

  function makeCodewords(bytes, version) {
    const capacity = dataCodewords[version - 1];
    const bits = [];
    appendBits(bits, 0b0100, 4);
    appendBits(bits, bytes.length, 8);
    bytes.forEach((byte) => appendBits(bits, byte, 8));

    const capacityBits = capacity * 8;
    for (let i = 0; i < Math.min(4, capacityBits - bits.length); i += 1) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      data.push(bits.slice(i, i + 8).reduce((value, bit) => (value << 1) | bit, 0));
    }
    for (let pad = 0; data.length < capacity; pad += 1) {
      data.push(pad % 2 === 0 ? 0xec : 0x11);
    }
    return data.concat(makeRemainder(data, errorCodewords[version - 1]));
  }

  function makeMatrix(version, codewords) {
    const size = version * 4 + 17;
    const modules = Array.from({ length: size }, () => new Array(size).fill(false));
    const reserved = Array.from({ length: size }, () => new Array(size).fill(false));

    function setFunction(x, y, dark) {
      modules[y][x] = dark;
      reserved[y][x] = true;
    }

    function drawFinder(centerX, centerY) {
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const x = centerX + dx;
          const y = centerY + dy;
          if (x < 0 || y < 0 || x >= size || y >= size) continue;
          const distance = Math.max(Math.abs(dx), Math.abs(dy));
          setFunction(x, y, distance !== 2 && distance <= 3);
        }
      }
    }

    function drawAlignment(centerX, centerY) {
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const x = centerX + dx;
          const y = centerY + dy;
          const distance = Math.max(Math.abs(dx), Math.abs(dy));
          setFunction(x, y, distance !== 1);
        }
      }
    }

    drawFinder(3, 3);
    drawFinder(size - 4, 3);
    drawFinder(3, size - 4);

    for (let i = 8; i < size - 8; i += 1) {
      if (!reserved[6][i]) setFunction(i, 6, i % 2 === 0);
      if (!reserved[i][6]) setFunction(6, i, i % 2 === 0);
    }

    for (const centerY of alignmentCenters[version - 1]) {
      for (const centerX of alignmentCenters[version - 1]) {
        if (!reserved[centerY][centerX]) drawAlignment(centerX, centerY);
      }
    }

    const formatData = (0b01 << 3);
    let remainder = formatData << 10;
    for (let bit = 14; bit >= 10; bit -= 1) {
      if (((remainder >>> bit) & 1) !== 0) remainder ^= 0x537 << (bit - 10);
    }
    const format = ((formatData << 10) | remainder) ^ 0x5412;
    for (let i = 0; i < 15; i += 1) {
      const dark = ((format >>> i) & 1) !== 0;
      if (i < 6) setFunction(8, i, dark);
      else if (i < 8) setFunction(8, i + 1, dark);
      else setFunction(8, size - 15 + i, dark);

      if (i < 8) setFunction(size - 1 - i, 8, dark);
      else if (i < 9) setFunction(15 - i, 8, dark);
      else setFunction(14 - i, 8, dark);
    }
    setFunction(8, size - 8, true);

    let bitIndex = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right -= 1;
      for (let vertical = 0; vertical < size; vertical += 1) {
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vertical : vertical;
        for (let offset = 0; offset < 2; offset += 1) {
          const x = right - offset;
          if (reserved[y][x]) continue;
          const bit = bitIndex < codewords.length * 8
            ? ((codewords[bitIndex >>> 3] >>> (7 - (bitIndex & 7))) & 1)
            : 0;
          bitIndex += 1;
          modules[y][x] = (bit ^ (((x + y) & 1) === 0 ? 1 : 0)) !== 0;
        }
      }
    }
    return modules;
  }

  window.drawQrCode = (canvas, text) => {
    const bytes = Array.from(new TextEncoder().encode(text));
    const version = dataCodewords.findIndex((capacity) => bytes.length <= Math.floor((capacity * 8 - 12) / 8)) + 1;
    if (version === 0) {
      throw new Error("Die URL ist zu lang für diesen QR-Code (maximal 106 UTF-8-Bytes).");
    }

    const matrix = makeMatrix(version, makeCodewords(bytes, version));
    const quietZone = 4;
    const size = matrix.length + quietZone * 2;
    const pixelSize = size * pixelsPerModule;
    const context = canvas.getContext("2d");
    canvas.width = pixelSize;
    canvas.height = pixelSize;
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, pixelSize, pixelSize);
    context.fillStyle = "#172321";
    matrix.forEach((row, y) => row.forEach((dark, x) => {
      if (dark) {
        context.fillRect((x + quietZone) * pixelsPerModule, (y + quietZone) * pixelsPerModule, pixelsPerModule, pixelsPerModule);
      }
    }));
  };
})();
