export interface SecretInspectionResult {
  blocked: boolean;
  reason: string | null;
  matchType: string | null;
}

export type FieldSecretInspectionResult<T extends string> =
  | { blocked: false; field: null; reason: null; matchType: null }
  | { blocked: true; field: T; reason: string; matchType: string | null };

interface SecretRule {
  matchType: string;
  pattern: RegExp;
  reason: string;
}

const SECRET_RULES: SecretRule[] = [
  {
    matchType: "private_key_block",
    pattern: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/,
    reason:
      "Private key blocks cannot be saved in ShipYard. Keep keys in your password manager or environment vault.",
  },
  {
    matchType: "connection_string",
    pattern:
      /\b(?:postgres(?:ql)?|mysql|mariadb|mongodb(?:\+srv)?|redis|rediss|amqp|https?):\/\/[^\s:/?#]*:[^\s/@#]+@[^\s/]+/i,
    reason:
      "Connection strings or URLs with embedded credentials cannot be saved. Log the host or provider name instead.",
  },
  {
    matchType: "url_secret_param",
    pattern:
      /https?:\/\/[^\s]*[?&](?:api_?key|access_?token|auth_?token|secret|password|token)=([^\s&]{8,})/i,
    reason:
      "A URL containing an API key or secret query parameter cannot be saved.",
  },
  {
    matchType: "jwt_token",
    pattern: /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/,
    reason:
      "Signed JWT tokens are blocked. Never store bearer or session tokens in project notes.",
  },
  {
    matchType: "known_api_key_prefix",
    pattern:
      /\b(?:sy_pat_[A-Za-z0-9_-]{16,}|sk_live_[A-Za-z0-9]+|sk_test_[A-Za-z0-9]+|pk_live_[A-Za-z0-9]+|pk_test_[A-Za-z0-9]+|rk_live_[A-Za-z0-9]+|rk_test_[A-Za-z0-9]+|whsec_[A-Za-z0-9]+|sk-proj-[A-Za-z0-9_-]{16,}|sk-ant-[A-Za-z0-9_-]{16,}|sk-or-v1-[A-Za-z0-9]{16,}|sk-or-[A-Za-z0-9_-]{16,}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{16,}|gho_[A-Za-z0-9]{16,}|github_pat_[A-Za-z0-9_]{20,}|glpat-[A-Za-z0-9_-]{16,}|AIza[0-9A-Za-z_-]{20,}|re_[A-Za-z0-9_]{16,}|npg_[A-Za-z0-9]{12,}|sbp_[A-Za-z0-9]{16,}|sntrys_[A-Za-z0-9_=+/]{16,}|sntryu_[A-Za-z0-9]{16,}|vcp_[A-Za-z0-9]{16,}|npm_[A-Za-z0-9]{16,}|pypi-[A-Za-z0-9_-]{16,}|xoxb-[0-9A-Za-z-]{16,}|xoxp-[0-9A-Za-z-]{16,}|AKIA[0-9A-Z]{16}|FLWSECK-[A-Za-z0-9-]+|FLWSECK_TEST-[A-Za-z0-9-]+|FLWPUBK_TEST-[A-Za-z0-9-]+)\b/,
    reason:
      "This looks like an API key or webhook secret. ShipYard logs service names and tiers, never credentials.",
  },
  {
    matchType: "bearer_header",
    pattern: /\bBearer\s+[A-Za-z0-9._~+/-]{20,}=*\b/i,
    reason:
      "Authorization Bearer tokens cannot be stored in ShipYard.",
  },
];

const ENV_ASSIGNMENT_REGEX =
  /(?:^|[\n\r;])\s*(?:export\s+)?[A-Z][A-Z0-9_]*(?:API_?KEY|SECRET|TOKEN|PASSWORD|PASSWD|PRIVATE_KEY|ACCESS_KEY|DATABASE_URL)\s*=\s*["']?([^\s"'#]{12,})["']?/gm;

const PLACEHOLDER_VALUE_REGEX =
  /(?:example|placeholder|replace[-_]?with|change[-_]?me|your[-_]|dummy|sample|<|>|\.\.\.)/i;

const HIGH_ENTROPY_TOKEN_REGEX =
  /(?:^|[\s=:'"`])([A-Za-z0-9+/_-]{32,}=*)(?=$|[\s'"`,;])/g;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const KEBAB_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+){3,}$/;
const SNAKE_IDENT_REGEX = /^[a-z0-9]+(?:_[a-z0-9]+){3,}$/;
const HEX_SECRET_REGEX = /^[0-9a-f]{40,}$/i;

function shannonEntropy(value: string): number {
  const counts = new Map<string, number>();
  for (const ch of value) {
    counts.set(ch, (counts.get(ch) ?? 0) + 1);
  }
  let entropy = 0;
  for (const count of counts.values()) {
    const p = count / value.length;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

function looksLikeHighEntropySecret(token: string): boolean {
  if (token.startsWith("http://") || token.startsWith("https://")) {
    return false;
  }
  if (UUID_REGEX.test(token)) {
    return false;
  }
  if (KEBAB_SLUG_REGEX.test(token) || SNAKE_IDENT_REGEX.test(token)) {
    return false;
  }
  if (token.includes("/") && token.split("/").length > 3) {
    return false;
  }

  const uniqueChars = new Set(token).size;
  if (uniqueChars < 12) {
    return false;
  }

  const entropy = shannonEntropy(token);

  if (HEX_SECRET_REGEX.test(token)) {
    return entropy >= 3.45;
  }

  const hasLower = /[a-z]/.test(token);
  const hasUpper = /[A-Z]/.test(token);
  const hasDigit = /\d/.test(token);
  const classes = Number(hasLower) + Number(hasUpper) + Number(hasDigit);

  if (classes < 2) {
    return false;
  }

  return entropy >= 3.65;
}

/**
 * Inspect free-text fields before persistence to enforce ShipYard's zero-credentials rule.
 */
export function inspectForSecrets(text: string): SecretInspectionResult {
  const input = text.trim();
  if (!input) {
    return { blocked: false, reason: null, matchType: null };
  }

  for (const rule of SECRET_RULES) {
    if (rule.pattern.test(input)) {
      return {
        blocked: true,
        reason: rule.reason,
        matchType: rule.matchType,
      };
    }
  }

  for (const match of input.matchAll(ENV_ASSIGNMENT_REGEX)) {
    const assigned = match[1];
    if (assigned && !PLACEHOLDER_VALUE_REGEX.test(assigned)) {
      return {
        blocked: true,
        reason:
          "Environment variable secret assignments cannot be stored in ShipYard.",
        matchType: "env_secret_assignment",
      };
    }
  }

  // Strip safe URLs after URL credential/query-param rules ran so normal docs URLs pass.
  const withoutUrls = input.replace(/https?:\/\/[^\s]+/gi, " ");
  for (const match of withoutUrls.matchAll(HIGH_ENTROPY_TOKEN_REGEX)) {
    const candidate = match[1];
    if (candidate && looksLikeHighEntropySecret(candidate)) {
      return {
        blocked: true,
        reason:
          "A long random token or secret string was detected. Remove the token before saving.",
        matchType: "high_entropy_token",
      };
    }
  }

  return { blocked: false, reason: null, matchType: null };
}

/**
 * Inspect a map of named form fields and return the first offending field, if any.
 */
export function inspectFieldsForSecrets<T extends string>(
  fields: Record<T, string>,
): FieldSecretInspectionResult<T> {
  for (const [field, rawValue] of Object.entries(fields) as Array<[T, string]>) {
    if (!rawValue?.trim()) continue;
    const result = inspectForSecrets(rawValue);
    if (result.blocked) {
      return {
        blocked: true,
        field,
        reason:
          result.reason ??
          "Potential secret detected. Remove credentials before saving.",
        matchType: result.matchType,
      };
    }
  }

  return {
    blocked: false,
    field: null,
    reason: null,
    matchType: null,
  };
}
