/** 30 个常用正则预设（顺序即展示顺序） */
export const REGEX_PRESET_LIST = [
  // 基础
  { id: 'email', pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  { id: 'url', pattern: /^https?:\/\/[^\s/$.?#].[^\s]*$/i },
  { id: 'phone', pattern: /^1[3-9]\d{9}$/ },
  { id: 'idcard', pattern: /^[1-9]\d{5}(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/ },
  { id: 'ipv4', pattern: /^(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)$/ },
  { id: 'ipv6', pattern: /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|::([0-9a-fA-F]{1,4}:){0,6}[0-9a-fA-F]{1,4})$/ },
  { id: 'mac', pattern: /^([0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}$/ },
  { id: 'domain', pattern: /^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/ },
  // 日期
  { id: 'dateYmd', pattern: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/ },
  { id: 'dateSlash', pattern: /^\d{4}\/(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])$/ },
  { id: 'dateCompact', pattern: /^\d{4}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])$/ },
  // 时间
  { id: 'timeHms', pattern: /^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/ },
  { id: 'timeHm', pattern: /^([01]\d|2[0-3]):[0-5]\d$/ },
  { id: 'timeMs', pattern: /^([01]\d|2[0-3]):[0-5]\d:[0-5]\d\.\d{1,3}$/ },
  // 日期时间
  { id: 'datetimeSpace', pattern: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])\s([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/ },
  { id: 'datetimeIso', pattern: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?(Z|[+-]\d{2}:\d{2})?$/ },
  { id: 'logcat', pattern: /^\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}\.\d{3}$/ },
  { id: 'timestamp10', pattern: /^\d{10}$/ },
  { id: 'timestamp13', pattern: /^\d{13}$/ },
  // 开发常用
  { id: 'hexColor', pattern: /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/ },
  { id: 'uuid', pattern: /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/ },
  { id: 'semver', pattern: /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[\w.-]+)?(?:\+[\w.-]+)?$/ },
  { id: 'versionName', pattern: /^\d+\.\d+(\.\d+)?(-[\w.]+)?$/ },
  { id: 'integer', pattern: /^-?\d+$/ },
  { id: 'decimal', pattern: /^-?\d+(\.\d+)?$/ },
  { id: 'kotlinPackage', pattern: /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/ },
  { id: 'camelCase', pattern: /^[a-z][a-zA-Z0-9]*$/ },
  { id: 'snakeCase', pattern: /^[a-z][a-z0-9_]*$/ },
  { id: 'gradleDep', pattern: /^[\w.-]+:[\w.-]+:[\w.+-]+$/ },
  { id: 'plate', pattern: /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][A-HJ-NP-Z][A-HJ-NP-Z0-9]{4,5}[A-HJ-NP-Z0-9挂学警港澳]?$/ },
]
