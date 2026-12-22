// returns a string "type" of input object
export function toType (obj, bigNumber) {
  /* Check if the object is an instance of the custom BigNumber class passed in as a prop
   * If it matches, return 'bigNumber' type so it can be displayed appropriately
   */
  if (bigNumber && obj?.constructor === bigNumber) {
    return 'bigNumber'
  }
  let type = getType(obj)
  // some extra disambiguation for numbers
  if (type === 'number') {
    if (isNaN(obj)) {
      type = 'nan'
    } else if ((obj | 0) !== obj) {
      // bitwise OR produces integers
      type = 'float'
    } else {
      type = 'integer'
    }
  }
  return type
}

// source: http://stackoverflow.com/questions/7390426/better-way-to-get-type-of-a-javascript-variable/7390612#7390612
function getType (obj) {
  return {}.toString
    .call(obj)
    .match(/\s([a-zA-Z]+)/)[1]
    .toLowerCase()
}

export function escapeString (value) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t')
    .replace(/\r/g, '\\r')
    .replace(/\f/g, '\\f')
}

const JSON_PATH_IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/

const JSON_PATH_CONTROL_ESCAPES = {
  0x08: '\\b',
  0x09: '\\t',
  0x0a: '\\n',
  0x0c: '\\f',
  0x0d: '\\r'
}

function escapeJsonPathString (value) {
  let escaped = ''
  for (let i = 0; i < value.length; i++) {
    const char = value[i]
    const code = value.charCodeAt(i)
    if (char === '\\') {
      escaped += '\\\\'
    } else if (char === "'") {
      escaped += "\\'"
    } else if (code <= 0x1f) {
      escaped +=
        JSON_PATH_CONTROL_ESCAPES[code] ||
        `\\u${code.toString(16).padStart(4, '0')}`
    } else {
      escaped += char
    }
  }
  return escaped
}

export function appendJsonPath (basePath, key, isArrayItem = false) {
  const root = basePath || '$'
  if (isArrayItem) {
    return `${root}[${key}]`
  }
  const keyStr = String(key)
  if (JSON_PATH_IDENTIFIER.test(keyStr)) {
    return `${root}.${keyStr}`
  }
  const escaped = escapeJsonPathString(keyStr)
  return `${root}['${escaped}']`
}

export function getJsonPath (namespace) {
  if (!Array.isArray(namespace) || namespace.length <= 1) {
    return '$'
  }
  return namespace
    .slice(1)
    .reduce((path, key) => appendJsonPath(path, key, false), '$')
}

// validation for base-16 themes
export function isTheme (theme) {
  const themeKeys = [
    'base00',
    'base01',
    'base02',
    'base03',
    'base04',
    'base05',
    'base06',
    'base07',
    'base08',
    'base09',
    'base0A',
    'base0B',
    'base0C',
    'base0D',
    'base0E',
    'base0F'
  ]
  if (toType(theme) === 'object') {
    for (let i = 0; i < themeKeys.length; i++) {
      if (!(themeKeys[i] in theme)) {
        return false
      }
    }
    return true
  }
  return false
}
