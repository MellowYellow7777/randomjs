var BIT7         = 0x80;
var BIT8         = 0x100;
var BIT11        = 0x800;
var BIT16        = 0x10000;
var BIT21        = 0x200000;
var BIT24        = 0x1000000;
var BIT32        = 0x100000000;
var BIT63n       = 0x8000000000000000n;
var BIT127n      = 0x80000000000000000000000000000000n;

var BIGINTS = [
  0n,1n,2n,3n,4n,5n,6n,7n,8n,
  9n,10n,11n,12n,13n,14n,15n,16n,
  17n,18n,19n,20n,21n,22n,23n,24n,
  25n,26n,27n,28n,29n,30n,31n,32n,
];

var S_EXT8       = 24;
var S_EXT16      = 16;

var F16_S_MASK   = 0x8000;
var F16_E_MASK   = 0x7C00;
var F16_T_MASK   = 0x03FF;
var F16_ST_MASK  = 0x83FF;
var F16_MASK     = 0xFFFF;

var F32_S_MASK   = 0x80000000;
var F32_E_MASK   = 0x7F800000;
var F32_T_MASK   = 0x007FFFFF;
var F32_ST_MASK  = 0x807FFFFF;

var F64_S_HMASK  = 0x80000000;
var F64_E_HMASK  = 0x7FF00000;
var F64_T_HMASK  = 0x000FFFFF;
var F64_ST_HMASK = 0x800FFFFF;

var F64_INT_HMASK = 0x001FFFFF;

var _view = new DataView(new ArrayBuffer(8));

function randBool() {
  return Math.random() < 0.5;
}

function randSign() {
  return Math.random() < 0.5 ? 1 : -1;
}

var ascii = Array(BIT7).fill().map((_,i) => String.fromCharCode(i)).join('');

function randAscii() {
  return ascii[Math.floor(Math.random() * BIT7)];
}

function randUint(bits) {
  return Math.floor(Math.random() * (1 << bits >>> 0));
}

function randInt(bits) {
  return Math.floor(Math.random() * (1 << bits >> 0));
}

function randBigUint(bits) {
  var res = 0n;
  for (; bits > 0; bits -= 32) {
    if (bits >= 32) {
      res = res << 32n | BigInt(Math.floor(Math.random() * BIT32));
    } else {
      res = res << BIGINTS[bits] | BigInt(Math.floor(Math.random() * (1 << bits)));
    }
  }
  return res;
}

function randBigInt(bits) {
  var res = 0n;
  var h = (1n << BigInt(bits - 1));
  for (; bits > 0; bits -= 32) {
    if (bits >= 32) {
      res = res << 32n | BigInt(Math.floor(Math.random() * BIT32));
    } else {
      res = res << BIGINTS[bits] | BigInt(Math.floor(Math.random() * (1 << bits)));
    }
  }
  return res - h;
}

function randUint8() {
  return Math.floor(Math.random() * BIT8);
}

function randInt8() {
  return Math.floor(Math.random() * BIT8) << S_EXT8 >> S_EXT8;
}

function randUint16() {
  return Math.floor(Math.random() * BIT16);
}

function randInt16() {
  return Math.floor(Math.random() * BIT16) << S_EXT16 >> S_EXT16;
}

function randUint32() {
  return Math.floor(Math.random() * BIT32)
}

function randInt32() {
  return Math.floor(Math.random() * BIT32) >> 0
}

function randBigUint64() {
  return BigInt(Math.floor(Math.random() * BIT32)) << 32n
       | BigInt(Math.floor(Math.random() * BIT32));
}

function randBigInt64() {
  return (BigInt(Math.floor(Math.random() * BIT32)) << 32n
        | BigInt(Math.floor(Math.random() * BIT32))) - BIT63n;
}

function randBigUint128() {
  return BigInt(Math.floor(Math.random() * BIT32)) << 96n
       | BigInt(Math.floor(Math.random() * BIT32)) << 64n
       | BigInt(Math.floor(Math.random() * BIT32)) << 32n
       | BigInt(Math.floor(Math.random() * BIT32));
}

function randBigInt128() {
  return (BigInt(Math.floor(Math.random() * BIT32)) << 96n
       | BigInt(Math.floor(Math.random() * BIT32)) << 64n
       | BigInt(Math.floor(Math.random() * BIT32)) << 32n
       | BigInt(Math.floor(Math.random() * BIT32))) - BIT127n;
}

if (!_view.getFloat16) {
  _view.getFloat16 = (() => {
    var F16_E_OFF   = 10; // bit offset of float16 exponent
    var F32_E_OFF   = 23; // bit offset of float32 exponent
    var S_OFF       = 16; // offset difference between float16/32 sign bit
    var T_OFF_NORM  = 13; // normal trailing offset difference
    var T_OFF_SUB   = 14; // subnormal trailing offset difference
    var E_DELTA     = 112; // exponent bias delta
    var clz16 = (new Uint8Array(BIT16)).map((_,n) => {
      for (var i = 15; i >= 0; i--) {
        if (n >>> i & 1) break;
      }
      return 15 - i;
    })
    var __view = new DataView(new ArrayBuffer(4));
    return function(index) {
      var a = this.getUint16(index);
      var r = (a & F16_S_MASK) << S_OFF;
      var e = a & F16_E_MASK;
      var t = a & F16_T_MASK;
      if (e === F16_E_MASK) {
        if (t) r |= F32_E_MASK | t << T_OFF_NORM;
        else r |= F32_E_MASK;
      } else if (e === 0) {
        if (t !== 0) {
          var lz = clz16[t];
          t <<= lz;
          r |= E_DELTA - lz << F32_E_OFF | (t & F16_T_MASK) << T_OFF_SUB;
        }
      } else {
        r |= (e >> F16_E_OFF) + E_DELTA << F32_E_OFF | t << T_OFF_NORM;
      }
      __view.setUint32(0,r);
      return __view.getFloat32(0);
    };
  })();
}

function randFloat16Zero() {
  return Math.random() < 0.5 ? 0 : -0;
}

function randFloat16Inf() {
  return Math.random() < 0.5 ? Infinity : -Infinity;
}

function randFloat16NaN() {
  var lo;
  do lo = Math.floor(Math.random() * BIT16);
  while((lo & F16_T_MASK) === 0);
  _view.setInt16(0,lo | F16_E_MASK,false);
  return _view.getFloat16(0,false);
}

function randFloat16Subnormal() {
  var lo;
  do lo = Math.floor(Math.random() * BIT16);
  while((lo & F16_T_MASK) === 0);
  _view.setInt16(0,lo & F16_ST_MASK,false);
  return _view.getFloat16(0,false);
}

function randFloat16Normal() {
  var lo, e;
  do {
    lo = Math.floor(Math.random() * BIT16);
    e = lo & F16_E_MASK;
  } while(e === 0 || e === F16_E_MASK);
  _view.setInt16(0,lo,false);
  return _view.getFloat16(0,false);
}

function randFloat16SafeInt() {
  return (Math.random() < 0.5 ? 1 : -1) * Math.floor(Math.random() * BIT11)
}

function randFloat16SafeUInt() {
  return Math.floor(Math.random() * BIT11);
}

function randFloat32() {
  _view.setUint32(0,Math.floor(Math.random() * BIT32));
  return _view.getFloat32(0);
}

function randFloat32Zero() {
  return Math.random() < 0.5 ? 0 : -0;
}

function randFloat32Inf() {
  return Math.random() < 0.5 ? Infinity : -Infinity;
}

function randFloat32NaN() {
  var lo;
  do lo = Math.floor(Math.random() * BIT32);
  while((lo & F32_T_MASK) === 0);
  _view.setInt32(0,lo | F32_E_MASK,false);
  return _view.getFloat32(0,false);
}

function randFloat32Subnormal() {
  var lo;
  do lo = Math.floor(Math.random() * BIT32);
  while((lo & F32_T_MASK) === 0);
  _view.setInt32(0,lo & F32_ST_MASK,false);
  return _view.getFloat32(0,false);
}

function randFloat32Normal() {
  var lo, e;
  do {
    lo = Math.floor(Math.random() * BIT32);
    e = lo & F32_E_MASK;
  } while(e === 0 || e === F32_E_MASK);
  _view.setInt32(0,lo,false);
  return _view.getFloat32(0,false);
}

function randFloat32SafeInt() {
  return (Math.random() < 0.5 ? 1 : -1) * Math.floor(Math.random() * BIT24)
}

function randFloat32SafeUInt() {
  return Math.floor(Math.random() * BIT24);
}

function randFloat64() {
  _view.setUint32(0,Math.floor(Math.random() * BIT32));
  _view.setUint32(4,Math.floor(Math.random() * BIT32));
  return _view.getFloat64(0);
}

function randFloat64Zero() {
  return Math.random() < 0.5 ? 0 : -0;
}

function randFloat64Inf() {
  return Math.random() < 0.5 ? Infinity : -Infinity;
}

function randFloat64NaN() {
  var lo, hi;
  do {
    lo = Math.floor(Math.random() * BIT32);
    hi = Math.floor(Math.random() * BIT32);
  } while(lo === 0 && (hi & F64_T_HMASK) === 0);
  _view.setInt32(0,hi | F64_E_HMASK,false);
  _view.setUint32(4,lo,false);
  return _view.getFloat64(0,false);
}

function randFloat64Subnormal() {
  var lo, hi;
  do {
    lo = Math.floor(Math.random() * BIT32);
    hi = Math.floor(Math.random() * BIT32);
  } while(lo === 0 && (hi & F64_T_HMASK) === 0);
  _view.setInt32(0,hi & F64_ST_HMASK,false);
  _view.setUint32(4,lo,false);
  return _view.getFloat64(0,false);
}

function randFloat64Normal() {
  _view.setUint32(4,Math.floor(Math.random() * BIT32),false);
  var hi, e;
  do {
    hi = Math.floor(Math.random() * BIT32);
    e = hi & F64_E_HMASK;
  } while(e === 0 || e === F64_E_HMASK);
  _view.setInt32(0,hi,false);
  return _view.getFloat64(0,false);
}

function randFloat64SafeInt() { // Number.MIN_SAFE_INTEGER - Number.MAX_SAFE_INTEGER
  return ((Math.random() < 0.5 ? 1 : -1)
        * (Number((BigInt(Math.floor(Math.random() * BIT21)) << 32n)
                 + BigInt(Math.floor(Math.random() * BIT32)))));
}

function randFloat64SafeUInt() { // 0 - Number.MAX_SAFE_INTEGER
  return Number((BigInt(Math.floor(Math.random() * BIT21)) << 32n)
               + BigInt(Math.floor(Math.random() * BIT32)));
}